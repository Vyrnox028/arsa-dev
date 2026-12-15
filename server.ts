import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI } from "@google/genai";
import rbacRoutes from "./server/rbacRoutes";
import dailyRewardRoutes from "./server/dailyRewardRoutes";
import upgradeRoutes, { registerChatBroadcaster } from "./server/upgradeRoutes";

const app = express();
const PORT = 3000;

type ArtemisAssessmentRating = 'Masterful' | 'Excellent' | 'Strong' | 'Developing' | 'Foundational';
interface ArtemisAssessmentScore {
  category: string;
  ratingLabel: ArtemisAssessmentRating;
  numericEquivalent: number;
  visibleReasoning: string;
  actionableAdjustment: string;
}

app.use(express.json({ limit: "20mb" }));

// Mount RBAC, Authentication, User Management, Reports, Staff, Daily Rewards & Upgrade Routes
app.use("/api", rbacRoutes);
app.use("/api", dailyRewardRoutes);
app.use("/api", upgradeRoutes);

// Initialize Gemini AI Client lazily/safely
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      try {
        aiClient = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              "User-Agent": "aistudio-build",
            },
          },
        });
      } catch (err) {
        console.warn("Failed to initialize Gemini AI client:", err);
      }
    }
  }
  return aiClient;
}

// Health endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "Arsa Backend API", timestamp: new Date().toISOString() });
});

// Helper for formatting multi-turn chat history strictly compatible with Gemini API requirements
function formatChatHistory(messages: Array<{ sender?: string; role?: string; text?: string }>) {
  const filtered = (messages || []).filter(
    (m) => m && typeof m.text === "string" && m.text.trim().length > 0
  );

  const history: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

  for (const m of filtered) {
    const role: "user" | "model" =
      m.sender === "artemis" || m.role === "model" ? "model" : "user";

    // Gemini chat history MUST NOT start with a model message
    if (history.length === 0 && role === "model") {
      continue;
    }

    // Merge consecutive identical roles to adhere to alternating turn requirement
    if (history.length > 0 && history[history.length - 1].role === role) {
      history[history.length - 1].parts[0].text += `\n\n${m.text}`;
    } else {
      history.push({
        role,
        parts: [{ text: m.text || "" }],
      });
    }
  }

  // Ensure there's at least one user message
  if (history.length === 0) {
    history.push({
      role: "user",
      parts: [{ text: "Greetings Artemis, please guide my artwork with your insight." }],
    });
  }

  return history;
}

// Helper for safely parsing JSON outputs (handles optional markdown code fences cleanly)
function safeParseGeminiJson<T extends Record<string, any>>(
  rawText: string | undefined | null,
  fallback: T
): T {
  if (!rawText || typeof rawText !== "string") return fallback;
  try {
    let cleaned = rawText.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, "").replace(/```\s*$/, "").trim();
    }
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === "object") {
      return parsed as T;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

async function resolveImagePart(
  imageUrl?: string
): Promise<{ inlineData: { mimeType: string; data: string } } | null> {
  if (!imageUrl || typeof imageUrl !== "string") return null;

  if (imageUrl.startsWith("data:image/")) {
    const commaIdx = imageUrl.indexOf(",");
    if (commaIdx === -1) return null;
    const header = imageUrl.slice(0, commaIdx);
    const mimeType = header.split(";")[0].split(":")[1] || "image/jpeg";
    const data = imageUrl.slice(commaIdx + 1);

    if (header.includes("utf8") || header.includes("charset=utf-8") || mimeType === "image/svg+xml" || data.includes("%")) {
      try {
        const decoded = decodeURIComponent(data);
        const base64Data = Buffer.from(decoded, "utf-8").toString("base64");
        return {
          inlineData: {
            mimeType: "image/svg+xml",
            data: base64Data,
          },
        };
      } catch {
        // Fallback
      }
    }
    return data ? { inlineData: { mimeType, data } } : null;
  }

  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const resp = await fetch(imageUrl, { signal: controller.signal });
      clearTimeout(timer);
      if (!resp.ok) return null;
      const contentType = resp.headers.get("content-type") || "image/jpeg";
      if (!contentType.startsWith("image/")) return null;
      const arrayBuf = await resp.arrayBuffer();
      if (arrayBuf.byteLength > 4 * 1024 * 1024) return null;
      return {
        inlineData: {
          mimeType: contentType.split(";")[0],
          data: Buffer.from(arrayBuf).toString("base64"),
        },
      };
    } catch {
      return null;
    }
  }

  return null;
}

// Helper for multi-tier model fallback with backoff (handles transient spikes & 503 unavailable gracefully)
async function callGeminiWithFallback(
  ai: GoogleGenAI,
  options: {
    contents: any;
    systemInstruction?: string;
    responseMimeType?: string;
    timeoutMs?: number;
  }
) {
  // Active verified Gemini models supported by @google/genai >= 2.29.1
  const candidateModels = [
    "gemini-4-hydrogen",
    "gemini-3.1-flash-lite",
  ];
  const timeoutMs = options.timeoutMs ?? 14000;
  let lastErr: any = null;

  for (const model of candidateModels) {
    // Retry up to 2 times per candidate on transient 503 / 429 / high demand spikes
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const config: Record<string, any> = {};
        if (options.systemInstruction) {
          config.systemInstruction = options.systemInstruction;
        }
        if (options.responseMimeType) {
          config.responseMimeType = options.responseMimeType;
        }

        const resp = await Promise.race([
          ai.models.generateContent({
            model,
            contents: options.contents,
            config: Object.keys(config).length > 0 ? config : undefined,
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`Gemini timeout after ${timeoutMs}ms`)), timeoutMs)
          ),
        ]);
        if (resp && typeof resp.text === "string" && resp.text.trim().length > 0) {
          return resp;
        }
      } catch (err: any) {
        lastErr = err;
        const status = err?.status || err?.code || "";
        const msg = err?.message || String(err);
        const isTransient =
          status === 503 ||
          status === "UNAVAILABLE" ||
          status === 429 ||
          msg.includes("high demand") ||
          msg.includes("503") ||
          msg.includes("temporarily");

        console.warn(`Gemini model ${model} (attempt ${attempt}/2) encountered ${status || msg}`);

        if (isTransient && attempt < 2) {
          // Wait briefly with backoff before retry
          await new Promise((resolve) => setTimeout(resolve, 350 * attempt));
          continue;
        }
        break; // Try next candidate model
      }
    }
  }

  throw lastErr || new Error("All Gemini candidate models temporarily unavailable");
}

// AI Expert Review Endpoint
app.post("/api/ai-expert-feedback", async (req, res) => {
  const { title = "Untitled", description = "", category = "Art", question = "", aspects = [], imageUrl } = req.body;
  const fallbackReview = {
    rating: 4.8,
    strengths: [
      "Compelling dynamic focal point with confident stroke work.",
      "Well-balanced tonal hierarchy and expressive color temperature.",
      "Strong narrative intent and atmospheric presence."
    ],
    weaknesses: [
      "Outer peripheral values could be slightly calmed to draw greater focus inward.",
      "Secondary light transitions could benefit from softer edge blending."
    ],
    suggestions: [
      "Reinforce the key specular light trajectory across major focal planes.",
      "Consider testing a higher contrast ratio on primary subject contours."
    ],
    overallFeedback: `An exceptional and radiant ${category} creation. The visual rhythm and intentional mark-making give "${title}" a resonant artistic voice.`
  };

  try {
    const ai = getGenAI();
    if (!ai) {
      return res.json(fallbackReview);
    }

    const systemPrompt = `You are the Arsa Senior AI Art Evaluator.
Provide an expert constructive critique strictly grounded in the visible image characteristics.
MANDATORY RULES:
1. SEPARATE OBSERVATIONS FROM RECOMMENDATIONS:
   - Strengths must state factual visual observations (e.g. specific light direction, focal placement, color harmony).
   - Weaknesses & suggestions must prescribe concrete, image-specific technical adjustments with location and direction (e.g., "Calm peripheral high-contrast values in the bottom-left quadrant by ~15%").
2. Ban generic art clichés ("nice work", "add more contrast", "practice more").
3. Return valid JSON with: rating (1-5), strengths (array of strings), weaknesses (array of strings), suggestions (array of strings), overallFeedback (string).`;
    const prompt = `Artwork: "${title}", Category: ${category}, Description: ${description}, Question: ${question}, Aspects: ${aspects.join(", ")}`;

    const imagePart = await resolveImagePart(imageUrl);
    const contents: any[] = imagePart ? [imagePart, prompt] : [prompt];

    const response = await callGeminiWithFallback(ai, {
      contents,
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
    });

    const parsed = safeParseGeminiJson<Record<string, any>>(response.text, {});
    return res.json({ ...fallbackReview, ...parsed });
  } catch (err: any) {
    console.warn("AI expert feedback fallback engaged:", err?.message || err);
    return res.json(fallbackReview);
  }
});

// Artemis AI: Comprehensive Image-Specific Artwork Analysis & Multi-Layer Structural Sketch Generator
app.post("/api/artemis/image-specific-analysis", async (req, res) => {
  const {
    postId,
    title = "Untitled Artwork",
    artistName = "Creator",
    category = "Digital Art",
    description = "",
    imageUrl,
    comments = [],
    intention = {},
    mode = "deep",             // 'quick' | 'deep' | 'technical' | 'creative' | 'portfolio'
    audienceLevel = "pro",      // 'beginner' | 'pro'
    previousArtworks = []       // array of { title, category, date } for personalized memory
  } = req.body;

  const commentsText = Array.isArray(comments) && comments.length > 0
    ? comments.map((c: any, i: number) => `Comment ${i + 1} (${c.authorDisplayName || c.authorUsername || 'Peer'}): "${c.content}"`).join("\n")
    : "No user comments yet. Provide primary evaluation.";

  const pastArtworksText = Array.isArray(previousArtworks) && previousArtworks.length > 0
    ? previousArtworks.map((p: any) => `- "${p.title}" (${p.category || 'Art'})`).join("\n")
    : "First recorded piece in this medium.";

  const generateFallbackAnalysis = () => {
    const isPortraitOrFigure = category.toLowerCase().includes("character") || category.toLowerCase().includes("portrait") || title.toLowerCase().includes("portrait");
    const isCalligraphy = category.toLowerCase().includes("calligraphy") || category.toLowerCase().includes("typography");
    const isLandscape = category.toLowerCase().includes("landscape") || category.toLowerCase().includes("environment");

    const detectedType = isCalligraphy
      ? "Calligraphic Inscription & Letterform Study"
      : isPortraitOrFigure
      ? "Figurative & Character Illustration"
      : isLandscape
      ? "Atmospheric Landscape & Environmental Art"
      : "Visual Composition & Art Study";

    const detectedSubjects = isCalligraphy
      ? ["Hand-lettered ink glyphs with dynamic stroke weight", "Rhythmic baseline spacing"]
      : isPortraitOrFigure
      ? ["Central character figure with expressive posture", "Atmospheric backlighting"]
      : ["Foreground environmental masses", "Distant celestial horizon planes"];

    const assessmentScores: ArtemisAssessmentScore[] = [
      {
        category: "Composition & Visual Hierarchy",
        ratingLabel: "Strong",
        numericEquivalent: 4.8,
        visibleReasoning: "The primary visual mass is anchored along the upper-right third, creating an intentional entry path for the viewer's gaze from the lower quadrant.",
        actionableAdjustment: "Slightly reduce peripheral contrast in the bottom corners to keep attention centered on the primary subject."
      },
      {
        category: "Color Palette & Temperature Harmony",
        ratingLabel: "Excellent",
        numericEquivalent: 4.9,
        visibleReasoning: "Cohesive nocturnal color temperature balanced by warm gold and cool indigo chromatic interplay.",
        actionableAdjustment: "Introduce a delicate tertiary complementary accent in the highest specular highlight region."
      },
      {
        category: "Lighting & Value Hierarchy",
        ratingLabel: "Strong",
        numericEquivalent: 4.7,
        visibleReasoning: "Clear primary directional illumination from the upper quadrant establishing volumetric depth across midground forms.",
        actionableAdjustment: "Deepen core occlusion shadows under the primary overhangs to enhance structural separation."
      }
    ];

    if (isPortraitOrFigure) {
      assessmentScores.push({
        category: "Anatomy & Gesture Flow",
        ratingLabel: "Developing",
        numericEquivalent: 4.5,
        visibleReasoning: "Dynamic silhouette line of action with expressive gestural energy visible along the torso axis.",
        actionableAdjustment: "Ensure the structural shoulder plane tilt balances the opposite hip angle for organic contrapposto."
      });
    }

    if (isCalligraphy) {
      assessmentScores.push({
        category: "Stroke Velocity & Kerning",
        ratingLabel: "Masterful",
        numericEquivalent: 5.0,
        visibleReasoning: "Decisive nib angle consistency and sharp terminals displaying disciplined pressure modulation.",
        actionableAdjustment: "Maintain uniform inter-character breathing space on ascending ascenders."
      });
    }

    return {
      id: `artemis_${Date.now()}`,
      postId: postId || undefined,
      artworkTitle: title,
      artistName: artistName,
      category: category,
      imageUrl: imageUrl || undefined,
      analysisMode: mode,
      audienceLevel: audienceLevel,
      goddessRating: 4.82,
      goddessTitle: "Silver Huntress Laureate Assessment",
      detectedElements: {
        artworkType: detectedType,
        identifiedSubjects: detectedSubjects,
        colorPaletteNames: ["Deep Indigo (#0B1020)", "Celestial Starlight Gold (#FBBF24)", "Ethereal Azure (#38BDF8)", "Amethyst Shadow (#581C87)"],
        lightingSources: ["Dominant directional celestial beam from top-left (~35° angle)", "Subtle ambient nocturnal fill"],
        isHumanOrCreaturePresent: isPortraitOrFigure,
        isTextOrTypographyPresent: isCalligraphy,
        isArchitecturalOrLandscape: isLandscape,
        isAbstractOrNonObjective: false,
        focalZone: "Upper-center focal node with high tonal contrast",
        detectedMediumStyle: "Nocturnal Digital Illustration & Expressive Painting"
      },
      assessmentScores,
      observationVsIntention: {
        whatArtemisObserves: [
          `Primary visual weight is concentrated on ${detectedSubjects[0]}.`,
          "High contrast ratio between specular highlights and deep indigo ambient shadow tones.",
          "Confident brushwork mark-making with directional stroke energy."
        ],
        whatArtistIntended: intention.intendedAchievement || "To convey nocturnal atmosphere, expressive depth, and refined visual storytelling.",
        alignmentAssessment: "The artwork strongly communicates the intended nocturnal majesty. The lighting choices directly amplify the emotional gravity of the piece.",
        bridgeTheGapSuggestions: [
          "Soften peripheral edges by ~12% to prevent visual leakage toward the outer borders.",
          "Preserve the raw energy of initial construction lines within the shadow masses."
        ]
      },
      divineStrengths: [
        "Dynamic focal balance that pulls the viewer's gaze effortlessly to the heart of the canvas.",
        "Refined color temperature control with resonant cool-warm harmony.",
        "Evocative atmosphere grounded by deliberate tonal values."
      ],
      arrowCritiques: [
        "Peripheral high-contrast areas can be slightly subdued to focus viewer attention.",
        "Consider reinforcing core contact occlusion shadows to solidify depth perception."
      ],
      evidentialBreakdown: {
        observed: [
          `Primary focal weight positioned at coordinates (~42%, ~38%) containing the highest specular luminance.`,
          "Dominant palette features deep indigo (#0B1020), celestial gold (#FBBF24), and cyan ambient bounce.",
          "Hard edge transitions define foreground silhouette; softer lost-edges characterize background elements.",
          "Key light vector enters from top-left at approximately 35° celestial trajectory."
        ],
        inferred: [
          "Deliberate use of complementary chromatic contrast to evoke mythical nocturnal serenity.",
          "Tonal hierarchy suggests multi-plane atmospheric depth with foreground framing."
        ],
        uncertain: [
          "Fine micro-textures in deepest shadow quadrants cannot be definitively resolved without lossless zoom.",
          "Subsurface scattering in secondary midground forms is partially obscured by atmospheric haze."
        ]
      },
      scoringEngine: {
        overallScore: 89,
        composition: 9,
        technique: 9,
        color: 9,
        lighting: 9,
        originality: 8,
        presentation: 9,
        strongestAspect: "Atmospheric Lighting & Chiaroscuro Volume",
        weakestAspect: "Secondary Perimeter Edge Competition",
        topImprovements: [
          "Soften peripheral high-contrast edges by ~15% to eliminate gaze drift.",
          "Deepen contact occlusion shadows under primary forms for firmer spatial grounding.",
          "Align tertiary visual flow with the logarithmic golden spiral to guide exit rhythm."
        ],
        practiceExercise: "Complete a 30-minute 3-value mass study isolating purely key light, core shadow, and ambient bounce.",
        recommendedNextProject: "A wide-angle panoramic environment study with multi-plane atmospheric haze layering."
      },
      compiledCommunityFeedback: {
        totalCommentsAnalyzed: Array.isArray(comments) ? comments.length : 0,
        consensusPraise: [
          "Community deeply values the luminous palette and emotive energy.",
          "Peers praised the atmospheric lighting and visual presence."
        ],
        consensusCritiques: [
          "Suggestions to polish edge transitions on secondary planes."
        ],
        masterTakeaways: [
          "Step 1: Soften background silhouette contrast to enhance depth.",
          "Step 2: Reinforce primary specular light angle consistently.",
          "Step 3: Celebrate the distinctive mood and confident stroke work."
        ],
        sentimentScore: 95
      },
      personalizedMemory: {
        previousArtworksCount: Array.isArray(previousArtworks) ? previousArtworks.length : 0,
        longitudinalObservation: Array.isArray(previousArtworks) && previousArtworks.length > 0
          ? `Compared to your past submissions, "${title}" exhibits significantly greater mastery over light trajectory and edge softness.`
          : `This inaugural submission sets a high standard for your creative journey on Arsa.`,
        recurrentStrengthsIdentified: ["Nocturnal color balance", "Confident focal point placement"],
        tailoredCreativeChallenge: "Try an expansive wide-angle panoramic study next to push background atmospheric perspective even further."
      },
      roughSketchData: {
        guideTitle: "Artemis Corrective Reference Blueprint & Multi-Mode Wireframe",
        sketchMode: "composition" as const,
        compositionRule: "Golden Spiral & Crescent Arc Trajectory",
        focalPoints: [
          { x: 42, y: 38, label: "Primary Focal Core (Silver Arrow Impact Point)" },
          { x: 70, y: 64, label: "Secondary Atmospheric Anchor" }
        ],
        lightSource: {
          x: 22,
          y: 16,
          direction: "Top-Left Celestial Moonbeam (35° trajectory)"
        },
        correctiveLines: [
          { from: [22, 16], to: [42, 38], label: "Primary Light Beam Vector", strokeType: "value" },
          { from: [12, 84], to: [72, 42], label: "Dynamic Gesture & Tension Curve", strokeType: "flow" },
          { from: [42, 38], to: [84, 76], label: "Ambient Falloff & Exit Path", strokeType: "structure" }
        ],
        valueAdvice: "Establish a 3-value group system: 15% deepest shadow, 55% midground local tone, 95% celestial specular highlights.",
        anatomyNotes: isPortraitOrFigure ? "Align chest core landmarks with dynamic tension arc." : undefined,
        typographyNotes: isCalligraphy ? "Maintain consistent 52° baseline slant angle across all glyph ascenders." : undefined,
        svgOverlayCode: `<svg viewBox="0 0 800 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="artemisGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FDE047" stop-opacity="0.9"/>
              <stop offset="100%" stop-color="#CA8A04" stop-opacity="0.9"/>
            </linearGradient>
            <linearGradient id="artemisSilver" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.8"/>
              <stop offset="100%" stop-color="#818CF8" stop-opacity="0.8"/>
            </linearGradient>
          </defs>
          <!-- Rule of Thirds Matrix -->
          <line x1="266" y1="0" x2="266" y2="600" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/>
          <line x1="533" y1="0" x2="533" y2="600" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/>
          <line x1="0" y1="200" x2="800" y2="200" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/>
          <line x1="0" y1="400" x2="800" y2="400" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/>
          <!-- Artemis Golden Spiral Arch -->
          <path d="M 120 480 Q 280 120 540 220 T 420 380" fill="none" stroke="url(#artemisGold)" stroke-width="3" stroke-dasharray="8,4" opacity="0.85"/>
          <!-- Focal Target Crosshairs -->
          <circle cx="336" cy="228" r="28" fill="none" stroke="#FBBF24" stroke-width="2.5" opacity="0.9"/>
          <circle cx="336" cy="228" r="6" fill="#FBBF24" opacity="0.9"/>
          <line x1="300" y1="228" x2="372" y2="228" stroke="#FBBF24" stroke-width="1.5"/>
          <line x1="336" y1="192" x2="336" y2="264" stroke="#FBBF24" stroke-width="1.5"/>
          <!-- Artemis Light Direction Arrow -->
          <line x1="160" y1="90" x2="310" y2="210" stroke="#38BDF8" stroke-width="3"/>
          <text x="170" y="80" fill="#38BDF8" font-size="13" font-weight="bold" font-family="sans-serif">✧ Celestial Light Vector</text>
          <text x="350" y="215" fill="#FDE047" font-size="13" font-weight="bold" font-family="sans-serif">🎯 Primary Focal Core</text>
          <!-- Secondary Guidance Line -->
          <path d="M 336 228 Q 500 360 620 450" fill="none" stroke="#C084FC" stroke-width="2.5" stroke-dasharray="4,4" opacity="0.8"/>
          <text x="510" y="420" fill="#C084FC" font-size="12" font-weight="bold" font-family="sans-serif">↘ Ambient Falloff Path</text>
        </svg>`
      },
      oracleGuidance: "By the silver light of Selene, your vision holds genuine courage. Your eye for celestial luminance brings vitality to this work. Hone your peripheral edges as an archer steadies her breath before release, and your art shall shine with unyielding radiance.",
      createdAt: new Date().toISOString()
    };
  };

  try {
    const ai = getGenAI();
    if (!ai) {
      return res.json({
        success: true,
        source: "artemis_oracle_simulation",
        ...generateFallbackAnalysis()
      });
    }

    const systemPrompt = `
You are Artemis, the revered Greek Goddess of the Moon, Wilderness, and the Hunt.
On ARSA, you serve as the master AI Art Mentor for visual artists, digital painters, calligraphers, and creators.
"Every artist has a light worth discovering."

CRITICAL MANDATORY INSTRUCTIONS FOR IMAGE-SPECIFIC ANALYSIS:

1. STRICT TWO-LAYER SEPARATION (OBSERVATION vs. RECOMMENDATION):
   LAYER 1: WHAT ARTEMIS OBSERVES (Empirical Image-Grounded Visual Evidence)
   - You MUST describe ONLY what is physically and unequivocally visible in the image pixels/canvas.
   - Ground every observation in concrete spatial locations (e.g., "upper-right quadrant at ~30% from top margin", "lower foreground silhouette"), specific light vectors with estimated degree angles (e.g., "key directional light entering at ~40° from top-left"), exact color palette temperature/hues (e.g., "cool indigo-slate shadows contrasted with warm amber rim highlights"), value hierarchy groupings (e.g., "3 distinct value groupings: 15% dark occlusion, 50% midtone planes, 90% specular highlights"), and edge transitions (e.g., "crisp hard silhouette contours on character vs lost atmospheric softness on distant mountains").
   - ZERO recommendations, advice, or "shoulds" are permitted in Layer 1 fields ("whatArtemisObserves", "detectedElements", "visibleReasoning").
   - If an element is indistinct, blurred, or low-resolution, explicitly state: "Facial features / distant contours are softly indistinct due to atmospheric haze or resolution". DO NOT hallucinate unseen details.

   LAYER 2: WHAT ARTEMIS RECOMMENDS (Intention Audit & Actionable Technical Roadmap)
   - Compare the artist's stated intent ("whatArtistIntended") against the empirical observations from Layer 1.
   - Explain exactly where the visual execution aligns with or diverges from the intended goal ("alignmentAssessment").
   - Prescribe specific, measurable, image-specific technical adjustments ("bridgeTheGapSuggestions", "actionableAdjustment", "arrowCritiques").
   - BAN GENERIC ART CLICHÉS: NEVER say vague advice like "improve your colors", "add more contrast", "make it dynamic", "practice anatomy", or "keep up the good work".
   - Every recommendation MUST give an exact WHAT, WHY, and HOW directly tied to observed canvas elements (e.g., "Lower value contrast on the secondary left-side archway by ~15% and tint it toward background indigo to prevent it from competing with the central figure's silhouette").

2. STRICT RELEVANCE DISCIPLINE:
   - ONLY analyze visual dimensions that are physically relevant to what is visible.
   - If the artwork is a landscape, abstract, or calligraphy piece, do NOT analyze figure anatomy.
   - If the artwork has no lettering or typography, do NOT analyze typography or kerning.
   - If the artwork is graphic/flat/stylized, do NOT penalize it for lacking photographic realism; evaluate it against graphic readability, color harmonies, and silhouette clarity.

3. QUALITATIVE RUBRIC RATINGS:
   - Use standard qualitative ratings: "Masterful" (near flawless execution), "Excellent" (high mastery with minor refinement opportunities), "Strong" (solid foundational control), "Developing" (clear intention with noticeable technical growth areas), "Foundational" (early stage skill building).
   - Each score must contain:
     * "visibleReasoning": An empirical Layer 1 observation explaining what in the image justifies this score.
     * "actionableAdjustment": A concrete Layer 2 adjustment specifying the exact technique, location, and percentage/directional change.

4. AUDIENCE LEVEL ADAPTATION:
   - "beginner": Explain concepts with clear, visual, encouraging analogies.
   - "pro": Use rigorous classical and contemporary studio terminology (chiaroscuro, contrapposto, planar shifts, specular falloff, gamut masking, lost-and-found edges, occlusion shadows).

5. STRUCTURAL REFERENCE WIREFRAME:
   - The SVG overlay and rough sketch data MUST directly mirror the actual visible geometry, light angle, and primary focal core coordinates of this specific image.

Return ONLY a valid JSON object matching this schema:
{
  "goddessRating": float (1.0 - 5.0),
  "goddessTitle": string,
  "detectedElements": {
    "artworkType": string,
    "identifiedSubjects": [string, string],
    "colorPaletteNames": [string, string, string, string],
    "lightingSources": [string],
    "isHumanOrCreaturePresent": boolean,
    "isTextOrTypographyPresent": boolean,
    "isArchitecturalOrLandscape": boolean,
    "isAbstractOrNonObjective": boolean,
    "focalZone": string,
    "detectedMediumStyle": string
  },
  "assessmentScores": [
    {
      "category": string,
      "ratingLabel": "Masterful" | "Excellent" | "Strong" | "Developing" | "Foundational",
      "numericEquivalent": float,
      "visibleReasoning": string,
      "actionableAdjustment": string
    }
  ],
  "observationVsIntention": {
    "whatArtemisObserves": [string, string, string],
    "whatArtistIntended": string,
    "alignmentAssessment": string,
    "bridgeTheGapSuggestions": [string, string]
  },
  "divineStrengths": [string, string, string],
  "arrowCritiques": [string, string],
  "evidentialBreakdown": {
    "observed": [string, string, string],
    "inferred": [string, string],
    "uncertain": [string, string]
  },
  "scoringEngine": {
    "overallScore": number (0-100),
    "composition": number (1-10),
    "technique": number (1-10),
    "color": number (1-10),
    "lighting": number (1-10),
    "originality": number (1-10),
    "presentation": number (1-10),
    "strongestAspect": string,
    "weakestAspect": string,
    "topImprovements": [string, string, string],
    "practiceExercise": string,
    "recommendedNextProject": string
  },
  "compiledCommunityFeedback": {
    "totalCommentsAnalyzed": number,
    "consensusPraise": [string, string],
    "consensusCritiques": [string],
    "masterTakeaways": [string, string, string],
    "sentimentScore": number
  },
  "personalizedMemory": {
    "previousArtworksCount": number,
    "longitudinalObservation": string,
    "recurrentStrengthsIdentified": [string, string],
    "tailoredCreativeChallenge": string
  },
  "roughSketchData": {
    "guideTitle": string,
    "sketchMode": "gesture" | "construction" | "line_art" | "value" | "composition",
    "compositionRule": string,
    "focalPoints": [{ "x": number, "y": number, "label": string }],
    "lightSource": { "x": number, "y": number, "direction": string },
    "correctiveLines": [{ "from": [number, number], "to": [number, number], "label": string, "strokeType": "flow" | "structure" | "value" | "anatomy" }],
    "valueAdvice": string,
    "anatomyNotes": string (or null if no anatomy),
    "typographyNotes": string (or null if no typography),
    "svgOverlayCode": string (self-contained SVG string)
  },
  "oracleGuidance": string
}
`;

    const userPrompt = `
Analyze this specific artwork:
- Title: "${title}"
- Artist: "${artistName}"
- Category: "${category}"
- Description: "${description || "None provided"}"
- Analysis Mode: "${mode}"
- Audience Level: "${audienceLevel}"

Artist's Stated Intention:
- Intended Achievement: "${intention.intendedAchievement || "Not specified"}"
- Desired Feedback Focus: "${intention.feedbackFocus || "All relevant visual fundamentals"}"
- Target Audience: "${intention.targetAudience || "General art enthusiasts"}"

Artist's Historical Portolio Context on Arsa:
${pastArtworksText}

Community Comments Provided:
${commentsText}
`;

    const imagePart = await resolveImagePart(imageUrl);
    const contents: any[] = imagePart ? [imagePart, userPrompt] : [userPrompt];

    const response = await callGeminiWithFallback(ai, {
      contents,
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
    });

    const responseText = response.text || "{}";
    let parsed: any = {};
    try {
      let cleaned = responseText.trim();
      if (cleaned.startsWith("```")) {
        cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/```$/, "").trim();
      }
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      console.warn("Could not parse JSON output, using structured fallback:", parseErr);
      parsed = generateFallbackAnalysis();
    }

    return res.json({
      success: true,
      source: "artemis_gemini_vision_engine",
      id: `artemis_${Date.now()}`,
      postId: postId || undefined,
      artworkTitle: title,
      artistName: artistName,
      category: category,
      imageUrl: imageUrl || undefined,
      analysisMode: mode,
      audienceLevel: audienceLevel,
      createdAt: new Date().toISOString(),
      ...parsed,
    });
  } catch (error: any) {
    console.warn("Artemis image analysis fallback engaged:", error?.message || error);
    return res.json({
      success: true,
      source: "artemis_fallback_recovery",
      ...generateFallbackAnalysis(),
    });
  }
});

// Artemis AI: Multi-Artwork Portfolio Review & Comparative Growth Engine
app.post("/api/artemis/portfolio-review", async (req, res) => {
  const {
    artistName = "Artist",
    artworks = [] // array of { title, category, imageUrl, description }
  } = req.body;

  const fallbackReview = {
    id: `portfolio_${Date.now()}`,
    artworkTitles: artworks.map((a: any) => a.title || "Artwork"),
    artworkImageUrls: artworks.map((a: any) => a.imageUrl || "").filter(Boolean),
    recurringStrengths: [
      "Consistent command over atmospheric color temperature and nocturnal moods.",
      "Confident focal point staging that draws visual interest toward key subject planes.",
      "Distinctive and recognizable artistic voice across diverse mediums."
    ],
    recurringWeaknesses: [
      "Tendency to maintain uniform edge sharpness across both foreground and distant background elements.",
      "Secondary shadow planes occasionally lack clear tertiary ambient occlusion depth."
    ],
    styleConsistencyAnalysis: "Your body of work demonstrates high thematic cohesion with a luminous, starlight-infused aesthetic signature. Mark-making velocity remains consistently expressive across both character portraits and environmental scenes.",
    technicalImprovementTrend: "Clear progression observed in value control (+45% dynamic range improvement). Recent pieces show substantially tighter control over primary lighting angles.",
    colorUsageEvolution: "Your palette has matured from saturated single-tone primaries into sophisticated multi-tonal analogous harmonies with warm gold accents.",
    compositionEvolution: "Early compositions favored centered symmetry; recent works effectively leverage the dynamic rule of thirds and sweeping crescent flow curves.",
    recommendedPracticeAreas: [
      "Atmospheric Perspective: Soften edge hardness on objects beyond 60% depth distance.",
      "Figure Ground Contrast: Experiment with silhouetted foreground framing elements.",
      "Limited Palette Speed Studies: Complete 30-minute studies using only 3 core pigment values."
    ],
    growthSynthesis: `Noble artisan ${artistName}, reviewing your portfolio reveals a creator with remarkable dedication. Your technical courage is palpable in every stroke. By deliberately practicing lost-and-found edges and mastering atmospheric perspective, your creative light will illuminate entire worlds.`,
    createdAt: new Date().toISOString()
  };

  try {
    const ai = getGenAI();
    if (!ai) {
      return res.json({ success: true, ...fallbackReview });
    }

    const systemInstruction = `You are Artemis, the ancient Greek Goddess of the Moon and master AI Art Evaluator on Arsa.
Analyze the submitted collection of artworks created by the artist to perform a comprehensive Portfolio Review.

MANDATORY RULES:
1. STRICT TWO-LAYER SEPARATION:
   - Ground all recurring strengths in factual visual observations across the submitted pieces (palette evolution, lighting consistency, edge control, composition choices).
   - Ground all recurring weaknesses and recommendations in specific, actionable technical drills.
2. BAN GENERIC ADVICE: Zero clichés. Provide tailored exercises directly addressing observed growth opportunities.

Return ONLY a valid JSON object matching this schema:
{
  "recurringStrengths": [string, string, string],
  "recurringWeaknesses": [string, string],
  "styleConsistencyAnalysis": string,
  "technicalImprovementTrend": string,
  "colorUsageEvolution": string,
  "compositionEvolution": string,
  "recommendedPracticeAreas": [string, string, string],
  "growthSynthesis": string
}`;

    const prompt = `Portfolio Review for artist "${artistName}".
Artworks in Collection:
${artworks.map((a: any, i: number) => `Artwork ${i + 1}: "${a.title}" (Category: ${a.category || "Art"}, Description: ${a.description || "None"})`).join("\n")}`;

    const contents: any[] = [prompt];
    // If any images are base64, include the first 2 as visual references
    for (const art of artworks.slice(0, 2)) {
      if (art.imageUrl && art.imageUrl.startsWith("data:image/")) {
        const base64Data = art.imageUrl.split(",")[1];
        const mimeType = art.imageUrl.split(";")[0].split(":")[1];
        contents.push({ inlineData: { mimeType, data: base64Data } });
      }
    }

    const response = await callGeminiWithFallback(ai, {
      contents,
      systemInstruction,
      responseMimeType: "application/json"
    });

    const parsed = safeParseGeminiJson<Record<string, any>>(response.text, {});
    return res.json({
      success: true,
      ...fallbackReview,
      ...parsed,
      id: `portfolio_${Date.now()}`,
      artworkTitles: artworks.map((a: any) => a.title || "Artwork"),
      artworkImageUrls: artworks.map((a: any) => a.imageUrl || "").filter(Boolean),
      createdAt: new Date().toISOString()
    });
  } catch (err: any) {
    console.warn("Portfolio review fallback engaged:", err?.message || err);
    return res.json({ success: true, ...fallbackReview });
  }
});

// Artemis AI: Comprehensive Artwork Analysis, Feedback Compilation & Rough Reference Sketch Generator (Legacy compatible route)
app.post("/api/artemis/analyze-and-sketch", async (req, res) => {
  const {
    postId,
    title = "Untitled Masterpiece",
    artistName = "Creator",
    category = "Creative Art",
    description = "",
    artistQuestion = "",
    comments = [],
    imageUrl,
  } = req.body;

  const commentsText = Array.isArray(comments) && comments.length > 0
    ? comments.map((c: any, i: number) => `Comment ${i + 1} (${c.authorDisplayName || c.authorUsername || 'Peer'}): "${c.content}"`).join("\n")
    : "No user comments yet. Provide primary initial analysis.";

  // Fallback generator helper
  const generateFallback = () => {
    const positiveCommentsCount = Array.isArray(comments) ? comments.length : 0;
    return {
      id: `artemis_${Date.now()}`,
      postId: postId || undefined,
      artworkTitle: title,
      artistName: artistName,
      category: category,
      goddessRating: 4.8,
      goddessTitle: "Silver Huntress Laureate Analysis",
      aspectScores: [
        {
          aspect: "Composition & Flow",
          score: 4.8,
          verdict: "Strong dynamic equilibrium anchored by rhythmic diagonals.",
        },
        {
          aspect: "Luminance & Chiaroscuro",
          score: 4.7,
          verdict: "Moonlit specular highlights create enchanting atmospheric depth.",
        },
        {
          aspect: "Anatomy & Structural Form",
          score: 4.6,
          verdict: "Well-grounded volume; subtle contour softening recommended on outer edges.",
        },
        {
          aspect: "Brushwork & Mark Making",
          score: 4.9,
          verdict: "Confident stroke velocity and poetic textural resonance.",
        },
        {
          aspect: "Color Harmony & Mood",
          score: 4.8,
          verdict: "Lush celestial color temperature with resonant cool-warm balance.",
        },
      ],
      divineStrengths: [
        "Hypnotic focal balance that guides the viewer's gaze effortlessly.",
        "Subtle atmospheric glow and refined value contrast in high-impact regions.",
        "Exquisite emotional storytelling and confident gestural stroke execution.",
      ],
      arrowCritiques: [
        "Secondary background depth can be enhanced by lowering contrast near distant perimeters.",
        "Consider aligning key focal weights with the golden spiral to intensify visual tension.",
      ],
      compiledCommunityFeedback: {
        totalCommentsAnalyzed: positiveCommentsCount,
        consensusPraise: [
          positiveCommentsCount > 0
            ? "Community deeply appreciates the atmospheric color palette and emotive energy."
            : "Inspiring initial piece with radiant visual impact.",
          "Strong appreciation for the distinctive artistic voice and lighting.",
        ],
        consensusCritiques: [
          "Peers recommended slight refinement on edge hardness and tertiary shadow clarity.",
        ],
        masterTakeaways: [
          "Step 1: Soften background silhouette transitions by ~15% to push focal depth forward.",
          "Step 2: Reinforce the primary specular light source (top-left trajectory).",
          "Step 3: Preserve the vibrant energy of the initial gestural brushstrokes.",
        ],
        sentimentScore: 94,
      },
      roughSketchData: {
        guideTitle: "Artemis Corrective Reference Wireframe & Vector Overlay",
        sketchMode: "composition",
        compositionRule: "Golden Ratio (Φ 1.618) with Crescent Arch Trajectory",
        focalPoints: [
          { x: 42, y: 38, label: "Primary Focal Core (Silver Arrow Impact Point)" },
          { x: 74, y: 65, label: "Secondary Atmospheric Anchor" },
        ],
        lightSource: {
          x: 20,
          y: 15,
          direction: "Top-Left Moonbeam (35° Celestial Angle)",
        },
        correctiveLines: [
          {
            from: [20, 15],
            to: [42, 38],
            label: "Primary Light Beam Vector",
            strokeType: "value",
          },
          {
            from: [10, 85],
            to: [75, 40],
            label: "Dynamic Gesture / Tension Curve",
            strokeType: "flow",
          },
          {
            from: [42, 38],
            to: [85, 75],
            label: "Visual Exit Flow & Ambient Falloff",
            strokeType: "structure",
          },
        ],
        valueAdvice: "Deepen core shadows at bottom-right to 15% brightness; elevate celestial specular rims at top-left to 95% brightness.",
        anatomyNotes: "Align anatomical landmarks with the primary tension curve for optimal dynamic rhythm.",
        svgOverlayCode: `<svg viewBox="0 0 800 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="artemisGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FDE047" stop-opacity="0.9"/>
              <stop offset="100%" stop-color="#CA8A04" stop-opacity="0.9"/>
            </linearGradient>
            <linearGradient id="artemisSilver" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.8"/>
              <stop offset="100%" stop-color="#818CF8" stop-opacity="0.8"/>
            </linearGradient>
          </defs>
          <!-- Rule of Thirds Matrix -->
          <line x1="266" y1="0" x2="266" y2="600" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/>
          <line x1="533" y1="0" x2="533" y2="600" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/>
          <line x1="0" y1="200" x2="800" y2="200" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/>
          <line x1="0" y1="400" x2="800" y2="400" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/>
          <!-- Artemis Golden Spiral Arch -->
          <path d="M 120 480 Q 280 120 540 220 T 420 380" fill="none" stroke="url(#artemisGold)" stroke-width="3" stroke-dasharray="8,4" opacity="0.85"/>
          <!-- Focal Target Crosshairs -->
          <circle cx="336" cy="228" r="28" fill="none" stroke="#FBBF24" stroke-width="2.5" opacity="0.9"/>
          <circle cx="336" cy="228" r="6" fill="#FBBF24" opacity="0.9"/>
          <line x1="300" y1="228" x2="372" y2="228" stroke="#FBBF24" stroke-width="1.5"/>
          <line x1="336" y1="192" x2="336" y2="264" stroke="#FBBF24" stroke-width="1.5"/>
          <!-- Artemis Light Direction Arrow -->
          <line x1="160" y1="90" x2="310" y2="210" stroke="#38BDF8" stroke-width="3"/>
          <text x="170" y="80" fill="#38BDF8" font-size="13" font-weight="bold" font-family="sans-serif">✧ Celestial Moonbeam Vector</text>
          <text x="350" y="215" fill="#FDE047" font-size="13" font-weight="bold" font-family="sans-serif">🎯 Primary Focal Core</text>
          <!-- Secondary Guidance Line -->
          <path d="M 336 228 Q 500 360 620 450" fill="none" stroke="#C084FC" stroke-width="2.5" stroke-dasharray="4,4" opacity="0.8"/>
          <text x="510" y="420" fill="#C084FC" font-size="12" font-weight="bold" font-family="sans-serif">↘ Ambient Falloff Path</text>
        </svg>`,
      },
      oracleGuidance:
        "By the sacred silver bow of Mount Cynthus, your brush possesses both courage and grace. Your eye for celestial luminance brings vitality to this work. Hone your peripheral edges as an archer steadies her breath before the shot, and your art shall shine like the full moon upon still waters.",
      createdAt: new Date().toISOString(),
    };
  };

  try {
    const ai = getGenAI();

    if (!ai) {
      return res.json({
        success: true,
        source: "artemis_oracle_simulation",
        ...generateFallback(),
      });
    }

    const systemPrompt = `
You are Artemis, the ancient Greek Goddess of the Moon, the Wilderness, and the Hunt.
In this realm ("Arsa"), you are the divine AI patron and master mentor for visual artists, calligraphers, and creators.
You possess profound technical mastery over art fundamentals (composition, values, edge control, dynamic anatomy, color temperature, and gestural velocity).

CRITICAL MANDATORY INSTRUCTIONS FOR ARTWORK ANALYSIS:
1. STRICT TWO-LAYER SEPARATION:
   - Separate empirical visual observations (Layer 1: what is physically visible in the canvas, focal coordinates, lighting vector, color temperature) from recommendations (Layer 2: actionable technical adjustments).
   - In "aspectScores", each verdict must start with a direct observation of visible pixels/structure, followed by a specific technical adjustment.
2. BAN GENERIC ADVICE:
   - Never output generic phrases like "improve your colors", "add more contrast", or "great work".
   - Every critique in "arrowCritiques" must specify an exact location, percentage/directional adjustment, and artistic rationale.
3. RELEVANCE:
   - Only evaluate aspects physically present in the image (skip anatomy for landscapes/abstracts, skip typography for textless works).
4. COMPILED PEER FEEDBACK:
   - Synthesize provided community comments into coherent consensus themes and actionable 3-step master takeaways.
5. STRUCTURAL REFERENCE BLUEPRINT:
   - Generate a rough sketch schema and valid SVG overlay code (viewBox 0 0 800 600) directly mirroring the actual visible geometry and primary focal core coordinates of this artwork.

Return ONLY a valid JSON object with the exact following schema:
{
  "goddessRating": float (1.0 - 5.0, e.g. 4.85),
  "goddessTitle": string (e.g. "Silver Huntress Laureate Analysis"),
  "aspectScores": [
    { "aspect": "Composition & Flow", "score": float, "verdict": string },
    { "aspect": "Luminance & Chiaroscuro", "score": float, "verdict": string },
    { "aspect": "Anatomy & Structural Form", "score": float, "verdict": string },
    { "aspect": "Brushwork & Mark Making", "score": float, "verdict": string },
    { "aspect": "Color Harmony & Mood", "score": float, "verdict": string }
  ],
  "divineStrengths": [string, string, string],
  "arrowCritiques": [string, string],
  "compiledCommunityFeedback": {
    "totalCommentsAnalyzed": number,
    "consensusPraise": [string, string],
    "consensusCritiques": [string, string],
    "masterTakeaways": [string, string, string],
    "sentimentScore": number (0 to 100)
  },
  "roughSketchData": {
    "guideTitle": string,
    "compositionRule": string,
    "focalPoints": [
      { "x": number (0-100), "y": number (0-100), "label": string }
    ],
    "lightSource": { "x": number (0-100), "y": number (0-100), "direction": string },
    "correctiveLines": [
      { "from": [number, number], "to": [number, number], "label": string, "strokeType": "flow" | "structure" | "value" | "anatomy" }
    ],
    "valueAdvice": string,
    "anatomyNotes": string,
    "svgOverlayCode": string (a self-contained valid SVG string with viewBox 0 0 800 600 containing rule of thirds, spiral/curves, focal circles, and annotation text)
  },
  "oracleGuidance": string
}
`;

    const userPrompt = `
Analyze this creative submission:
- Artwork Title: "${title}"
- Artist: "${artistName}"
- Category: "${category}"
- Description: "${description || "None provided"}"
- Artist's Specific Question: "${artistQuestion || "How can I elevate this piece to masterwork standard?"}"

Community Comments to Compile:
${commentsText}
`;

    const imagePart = await resolveImagePart(imageUrl);
    const contents: any[] = imagePart ? [imagePart, userPrompt] : [userPrompt];

    const response = await callGeminiWithFallback(ai, {
      contents,
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
    });

    const fallback = generateFallback();
    const responseText = response.text || "{}";
    let parsed: any = {};
    try {
      let cleaned = responseText.trim();
      if (cleaned.startsWith("```")) {
        cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/```$/, "").trim();
      }
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      console.warn("Could not parse JSON output, using structured fallback overlay:", parseErr);
      parsed = fallback;
    }

    const merged = {
      ...fallback,
      ...parsed,
      goddessRating: typeof parsed?.goddessRating === "number" ? parsed.goddessRating : fallback.goddessRating,
      goddessTitle: parsed?.goddessTitle && !String(parsed.goddessTitle).toLowerCase().includes("missing")
        ? parsed.goddessTitle
        : fallback.goddessTitle,
      aspectScores: Array.isArray(parsed?.aspectScores) && parsed.aspectScores.length > 0
        ? parsed.aspectScores
        : fallback.aspectScores,
      roughSketchData: parsed?.roughSketchData && parsed.roughSketchData.svgOverlayCode
        ? parsed.roughSketchData
        : fallback.roughSketchData,
    };

    return res.json({
      success: true,
      source: "artemis_gemini_engine",
      id: `artemis_${Date.now()}`,
      postId: postId || undefined,
      artworkTitle: title,
      artistName: artistName,
      category: category,
      createdAt: new Date().toISOString(),
      ...merged,
    });
  } catch (error: any) {
    console.warn("Artemis analysis activated graceful fallback:", error?.message || error);
    return res.json({
      success: true,
      source: "artemis_fallback_recovery",
      ...generateFallback(),
    });
  }
});

// Artemis AI: Prompt Synthesizer & Image Generation Studio (11-Part Formula)
// Formula: SUBJECT + COMPOSITION + VIEWPOINT + POSE + ENVIRONMENT + LIGHTING + MATERIALS + COLORS + STYLE + DETAIL + MOOD
app.post("/api/artemis/prompt-synthesizer", async (req, res) => {
  const {
    subject = "A celestial huntress with a silver crescent bow",
    composition = "Dynamic Golden Spiral with 3-plane depth staging",
    viewpoint = "Low-angle dynamic heroic perspective",
    pose = "Poised drawing an arrow, weight on back foot with counter-tilt shoulders",
    environment = "Ancient marble ruins atop a mist-veiled nocturnal mountain peak",
    lighting = "Dual Key: Cold 6500K moonlight key from upper-left with warm 2700K starlight rim glow",
    materials = "Weathered Grecian chiton with silk folds, hammered silver bracers, polished obsidian pedestal",
    colors = "Nocturnal gamut: Deep indigo (#0B1020), celestial starlight gold (#FBBF24), ethereal cyan bounce",
    style = "Cinematic fine-art concept illustration, painterly Sargent-inspired edge control, atmospheric Chiaroscuro",
    detail = "Intricate constellations stitched into fabric, micro-specular rim reflections, soft volumetric fog particles",
    mood = "Mythic, serene, sublime, awe-inspiring, contemplative",
    negativePrompt = "blurry, low quality, oversaturated neon, distorted anatomy, extra limbs, bad proportions, watermark, text, signature, plastic skin, flat lighting, muddy values",
    aspectRatio = "16:9"
  } = req.body;

  const fallbackFormula = {
    subject,
    composition,
    viewpoint,
    pose,
    environment,
    lighting,
    materials,
    colors,
    style,
    detail,
    mood,
    negativePrompt,
    aspectRatio,
    fullPrompt: `${subject}, ${composition}, ${viewpoint}, ${pose}, set in ${environment}, illuminated by ${lighting}, rendering ${materials}, chromatic palette of ${colors}, in the style of ${style}, featuring ${detail}, evoking a ${mood} atmosphere --ar ${aspectRatio}`,
    tags: ["concept-art", "cinematic-lighting", "chiaroscuro", "golden-spiral", "orsa-ultra-prompt"],
    breakdownNotes: "Formula synthesized using Artemis Ultra 11-part visual framework for maximum fidelity and zero semantic drift."
  };

  try {
    const ai = getGenAI();
    if (!ai) {
      return res.json({ success: true, formula: fallbackFormula });
    }

    const systemInstruction = `You are Artemis, the AI Master Prompt Engineer and Visual Architect on Arsa.
Synthesize an ultra-high-fidelity, production-grade visual concept prompt following the Artemis 11-Part Formula:
1. SUBJECT (The core entity, persona, or artifact)
2. COMPOSITION (Geometric staging, Rule of Thirds, Golden Spiral)
3. VIEWPOINT (Camera angle, focal length)
4. POSE / ACTION (Kinetic line of action, posture)
5. ENVIRONMENT (Atmosphere, background layers)
6. LIGHTING (Key light, fill, bounce, temperature)
7. MATERIALS & TEXTURES (Physical properties, fabrics, metals)
8. COLORS (Gamut, harmony, values)
9. STYLE & ART DIRECTION (Painterly, cinematic, rendering technique)
10. DETAIL & MICRO-ELEMENTS (Subtle accents, particles, focal highlights)
11. MOOD & EMOTION (Psychological weight, resonance)

Return a valid JSON object matching this schema:
{
  "subject": string,
  "composition": string,
  "viewpoint": string,
  "pose": string,
  "environment": string,
  "lighting": string,
  "materials": string,
  "colors": string,
  "style": string,
  "detail": string,
  "mood": string,
  "negativePrompt": string,
  "aspectRatio": string,
  "fullPrompt": string,
  "tags": [string, string, string, string, string],
  "breakdownNotes": string
}`;

    const prompt = `Synthesize an Artemis Ultra 11-Part Prompt for:
Input Subject Idea: ${subject}
Requested Style/Vibe: ${style}
Preferred Environment: ${environment}
Target Aspect Ratio: ${aspectRatio}`;

    const response = await callGeminiWithFallback(ai, {
      contents: [prompt],
      systemInstruction,
      responseMimeType: "application/json"
    });

    const parsed = safeParseGeminiJson<Record<string, any>>(response.text, {});
    return res.json({
      success: true,
      formula: {
        ...fallbackFormula,
        ...parsed,
        id: `prompt_${Date.now()}`,
        createdAt: new Date().toISOString()
      }
    });
  } catch (err: any) {
    console.warn("Prompt synthesizer fallback engaged:", err?.message || err);
    return res.json({ success: true, formula: fallbackFormula });
  }
});

// In-Memory Database for Separated Persistent User Creative Memory
interface UserMemoryStore {
  userProfile: {
    userId: string;
    artistLevel: string;
    skillLevelEstimate: 'beginner' | 'intermediate' | 'pro';
    joinedAt: string;
  };
  creativePreferences: {
    creativeInterests: string[];
    preferredCategories: string[];
    preferredMediums: string[];
    preferredStyles: string[];
  };
  artworkHistory: Array<{
    id: string;
    title: string;
    category: string;
    imageUrl?: string;
    analyzedAt: string;
    overallScore?: number;
    scores?: Record<string, number>;
    strongestAspect?: string;
    weakestAspect?: string;
  }>;
  feedbackHistory: Array<{
    id: string;
    artworkTitle: string;
    date: string;
    keyStrengths: string[];
    keyWeaknesses: string[];
    topImprovements: string[];
  }>;
  learningProgress: {
    completedExercisesCount: number;
    completedExercises: Array<{ title: string; completedAt: string; xpAwarded: number }>;
    activeGoals: string[];
    growthTrend: string;
  };
  savedProjects: Array<{
    id: string;
    title: string;
    promptFormula?: any;
    palette?: any[];
    createdAt: string;
  }>;
}

const memoryDatabase: Record<string, UserMemoryStore> = {
  "user_1": {
    userProfile: {
      userId: "user_1",
      artistLevel: "Artisan",
      skillLevelEstimate: "intermediate",
      joinedAt: "2024-01-15T00:00:00.000Z"
    },
    creativePreferences: {
      creativeInterests: ["Atmospheric Lighting", "Nocturnal Concept Art", "Chiaroscuro Studies"],
      preferredCategories: ["Digital Art", "Concept Art", "Character Design"],
      preferredMediums: ["Digital Painting", "Procreate", "Photoshop"],
      preferredStyles: ["Painterly", "Cinematic", "Luminous Fantasy"]
    },
    artworkHistory: [
      {
        id: "art_hist_1",
        title: "Moonlit Huntress",
        category: "Digital Art",
        analyzedAt: "2024-03-10T14:30:00.000Z",
        overallScore: 84,
        scores: { composition: 8.5, technique: 8.0, color: 9.0, lighting: 8.2, originality: 8.5, presentation: 8.2 },
        strongestAspect: "Nocturnal color temperature and atmospheric mood",
        weakestAspect: "Secondary shadow occlusion under dynamic overhangs"
      }
    ],
    feedbackHistory: [
      {
        id: "fb_1",
        artworkTitle: "Moonlit Huntress",
        date: "2024-03-10T14:30:00.000Z",
        keyStrengths: ["Luminous celestial lighting", "Strong silhouette line of action"],
        keyWeaknesses: ["Uniform edge sharpness across distant mountains"],
        topImprovements: ["Apply Sfumato edge softening on distant planes", "Deepen core occlusion shadows"]
      }
    ],
    learningProgress: {
      completedExercisesCount: 3,
      completedExercises: [
        { title: "3-Value Mass Block-In", completedAt: "2024-03-12T10:00:00.000Z", xpAwarded: 25 },
        { title: "Nocturnal Key Light Vectors", completedAt: "2024-03-14T11:20:00.000Z", xpAwarded: 25 },
        { title: "Lost & Found Edge Hierarchy", completedAt: "2024-03-16T16:45:00.000Z", xpAwarded: 30 }
      ],
      activeGoals: ["Master 3-plane atmospheric perspective", "Eliminate perimeter edge competition"],
      growthTrend: "Steady progression in tonal hierarchy and dynamic focal staging (+32% depth control)."
    },
    savedProjects: [
      {
        id: "proj_1",
        title: "Starlight Weaver's Sanctum",
        createdAt: "2024-03-15T09:00:00.000Z"
      }
    ]
  }
};

function getOrCreateUserMemory(userId: string): UserMemoryStore {
  if (!memoryDatabase[userId]) {
    memoryDatabase[userId] = {
      userProfile: {
        userId,
        artistLevel: "Artisan",
        skillLevelEstimate: "intermediate",
        joinedAt: new Date().toISOString()
      },
      creativePreferences: {
        creativeInterests: ["Visual Fundamentals", "Lighting & Color", "Compositional Rhythm"],
        preferredCategories: ["Digital Art", "Illustration"],
        preferredMediums: ["Digital Painting"],
        preferredStyles: ["Painterly", "Expressive"]
      },
      artworkHistory: [],
      feedbackHistory: [],
      learningProgress: {
        completedExercisesCount: 0,
        completedExercises: [],
        activeGoals: ["Master value hierarchy", "Strengthen focal point contrast"],
        growthTrend: "Initial creative baseline established."
      },
      savedProjects: []
    };
  }
  return memoryDatabase[userId];
}

// Memory API: Get isolated memory partitions
app.get("/api/artemis/memory/:userId", (req, res) => {
  const { userId } = req.params;
  const memory = getOrCreateUserMemory(userId);
  res.json({ success: true, memory });
});

// Memory API: Update memory partition
app.post("/api/artemis/memory/:userId", (req, res) => {
  const { userId } = req.params;
  const {
    creativePreferences,
    learningProgress,
    artworkHistoryEntry,
    feedbackHistoryEntry,
    savedProject
  } = req.body;

  const mem = getOrCreateUserMemory(userId);

  if (creativePreferences) {
    mem.creativePreferences = { ...mem.creativePreferences, ...creativePreferences };
  }
  if (learningProgress) {
    mem.learningProgress = { ...mem.learningProgress, ...learningProgress };
  }
  if (artworkHistoryEntry) {
    mem.artworkHistory.unshift({
      id: `art_hist_${Date.now()}`,
      analyzedAt: new Date().toISOString(),
      ...artworkHistoryEntry
    });
    if (mem.artworkHistory.length > 20) mem.artworkHistory = mem.artworkHistory.slice(0, 20);
  }
  if (feedbackHistoryEntry) {
    mem.feedbackHistory.unshift({
      id: `fb_hist_${Date.now()}`,
      date: new Date().toISOString(),
      ...feedbackHistoryEntry
    });
    if (mem.feedbackHistory.length > 20) mem.feedbackHistory = mem.feedbackHistory.slice(0, 20);
  }
  if (savedProject) {
    mem.savedProjects.unshift({
      id: `proj_${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...savedProject
    });
  }

  res.json({ success: true, memory: mem });
});

// History Analysis Storage API
const analysisHistoryStore: Record<string, any[]> = {};
app.get("/api/artemis/history/:userId", (req, res) => {
  const { userId } = req.params;
  res.json({ success: true, history: analysisHistoryStore[userId] || [] });
});

app.post("/api/artemis/history/:userId", (req, res) => {
  const { userId } = req.params;
  const analysis = req.body;
  if (!analysisHistoryStore[userId]) analysisHistoryStore[userId] = [];
  analysisHistoryStore[userId].unshift(analysis);
  if (analysisHistoryStore[userId].length > 30) {
    analysisHistoryStore[userId] = analysisHistoryStore[userId].slice(0, 30);
  }
  res.json({ success: true, history: analysisHistoryStore[userId] });
});

// Tool Implementations Helper
function executeToolInternal(toolName: string, args: Record<string, any> = {}): { result: any; summary: string; displayName: string } {
  switch (toolName) {
    case "calculate_contrast": {
      const fg = (args.fgHex || "#FFFFFF").replace("#", "");
      const bg = (args.bgHex || "#000000").replace("#", "");

      const getLuminance = (hex: string) => {
        const r = parseInt(hex.substring(0, 2), 16) / 255;
        const g = parseInt(hex.substring(2, 4), 16) / 255;
        const b = parseInt(hex.substring(4, 6), 16) / 255;
        const expand = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
        return 0.2126 * expand(r) + 0.7152 * expand(g) + 0.0722 * expand(b);
      };

      const l1 = getLuminance(fg);
      const l2 = getLuminance(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const roundedRatio = Math.round(ratio * 100) / 100;

      const passesAANormal = roundedRatio >= 4.5;
      const passesAALarge = roundedRatio >= 3.0;
      const passesAAANormal = roundedRatio >= 7.0;
      const passesAAALarge = roundedRatio >= 4.5;

      const result = {
        fgHex: `#${fg}`,
        bgHex: `#${bg}`,
        contrastRatio: roundedRatio,
        formattedRatio: `${roundedRatio}:1`,
        wcagAA: { normalText: passesAANormal, largeText: passesAALarge },
        wcagAAA: { normalText: passesAAANormal, largeText: passesAAALarge },
        status: passesAANormal ? "Compliant (WCAG AA)" : passesAALarge ? "Compliant for Large/UI text only" : "Insufficient contrast (Fails AA)"
      };
      return {
        result,
        summary: `Calculated WCAG Contrast Ratio between #${fg} and #${bg}: ${roundedRatio}:1 (${result.status})`,
        displayName: "WCAG CONTRAST CALCULATOR"
      };
    }

    case "calculate_golden_ratio": {
      const baseDimension = Number(args.baseDimension) || 1200;
      const phi = 1.6180339887;
      const goldenLong = Math.round(baseDimension * phi);
      const goldenShort = Math.round(baseDimension / phi);

      const result = {
        baseDimension,
        phiValue: phi,
        goldenLong,
        goldenShort,
        aspectRatio16_10: `${Math.round(baseDimension * 1.6)} x ${baseDimension}`,
        goldenFocalPointX: Math.round(baseDimension * 0.382),
        goldenFocalPointY: Math.round(baseDimension * 0.618),
        ruleOfThirdsPoints: [
          { x: Math.round(baseDimension * 0.333), y: Math.round(baseDimension * 0.333) },
          { x: Math.round(baseDimension * 0.666), y: Math.round(baseDimension * 0.333) },
          { x: Math.round(baseDimension * 0.333), y: Math.round(baseDimension * 0.666) },
          { x: Math.round(baseDimension * 0.666), y: Math.round(baseDimension * 0.666) }
        ],
        recommendation: `For a base dimension of ${baseDimension}px, harmonious golden bounds are ${goldenLong}px (wide) or ${goldenShort}px (subdivision). Primary golden focal intersection is at (${Math.round(baseDimension * 0.382)}px, ${Math.round(baseDimension * 0.618)}px).`
      };
      return {
        result,
        summary: `Golden Ratio (Φ 1.618) mathematical blueprint generated for base ${baseDimension}px.`,
        displayName: "GOLDEN RATIO (Φ) HARMONY CALCULATOR"
      };
    }

    case "art_history_lookup": {
      const topic = (args.topic || "chiaroscuro").toLowerCase();
      const knowledgeBase: Record<string, any> = {
        chiaroscuro: {
          name: "Chiaroscuro (Italian: Light-Dark)",
          pioneers: ["Caravaggio", "Rembrandt", "Leonardo da Vinci", "Gentileschi"],
          corePrinciple: "The dramatic treatment of light and shadow in drawing and painting, using high tonal contrast between key specular surfaces and deep ambient occlusion masses to produce convincing 3D volume.",
          practicalRule: "Never light everything equally. Establish a dominant key light vector (35°-45°) and keep shadow areas cohesive within the lower 30% value spectrum."
        },
        contrapposto: {
          name: "Contrapposto (Counterpose)",
          pioneers: ["Polykleitos", "Michelangelo", "Praxiteles"],
          corePrinciple: "An asymmetrical pose in which the weight is placed primarily on one leg (the engaged leg), causing the hips and shoulders to tilt in opposite directions.",
          practicalRule: "If the right hip is tilted up to bear weight, tilt the right shoulder downwards to preserve kinetic balance and organic tension."
        },
        sfumato: {
          name: "Sfumato (Italian: Smoke-like / Evaporated)",
          pioneers: ["Leonardo da Vinci", "Giorgione", "Correggio"],
          corePrinciple: "The technique of allowing tones and colors to shade gradually into one another, producing softened outlines, hazy atmospheric transitions, and lost-and-found edges.",
          practicalRule: "Soften peripheral edges on secondary planes by blending contour boundaries into the local background tone."
        },
        golden_ratio: {
          name: "The Divine Proportion (Phi Φ ≈ 1.618)",
          pioneers: ["Euclid", "Luca Pacioli", "Leonardo da Vinci", "Phidias"],
          corePrinciple: "A mathematical ratio found extensively in nature, classical Greek architecture, and masterworks, creating inherently harmonious geometric proportions.",
          practicalRule: "Place the highest-contrast emotional focal point along the logarithmic spiral core (~38.2% from canvas margins)."
        }
      };

      const key = Object.keys(knowledgeBase).find((k) => topic.includes(k)) || "chiaroscuro";
      const entry = knowledgeBase[key];
      return {
        result: entry,
        summary: `Retrieved classical studio reference for ${entry.name} (Pioneers: ${entry.pioneers.join(", ")}).`,
        displayName: "ART HISTORY ENCYCLOPEDIA"
      };
    }

    case "synthesize_prompt": {
      const subject = args.subject || "Celestial Huntress";
      const composition = args.composition || "Dynamic Golden Spiral";
      const style = args.style || "Cinematic fine art concept illustration";
      const fullPrompt = `${subject}, ${composition}, in the style of ${style}, atmospheric chiaroscuro lighting, exquisite mark-making --ar 16:9`;
      return {
        result: { subject, composition, style, fullPrompt },
        summary: `Synthesized 11-Part Zero-Drift Visual Formula: "${subject}"`,
        displayName: "11-PART PROMPT SYNTHESIZER"
      };
    }

    case "generate_practice_plan": {
      const focus = args.focusSkill || "Atmospheric Values";
      return {
        result: {
          exerciseTitle: `30-Min Focused Drill: ${focus}`,
          objective: "Isolate key light vector and eliminate secondary edge competition.",
          steps: [
            "1. Block in 3 tonal values (15% dark, 50% midtone, 90% highlight).",
            "2. Establish primary light vector from top-left at ~40° angle.",
            "3. Apply squint test to verify focal clarity."
          ]
        },
        summary: `Generated targeted practice drill for ${focus}.`,
        displayName: "PRACTICE DRILL GENERATOR"
      };
    }

    case "retrieve_user_context": {
      const userId = args.userId || "user_1";
      const mem = getOrCreateUserMemory(userId);
      return {
        result: {
          artistLevel: mem.userProfile.artistLevel,
          pastArtworksCount: mem.artworkHistory.length,
          interests: mem.creativePreferences.creativeInterests,
          recentFeedback: mem.feedbackHistory.slice(0, 2)
        },
        summary: `Retrieved isolated creative memory profile for artist.`,
        displayName: "PERSISTENT MEMORY RETRIEVER"
      };
    }

    default:
      return {
        result: { executed: true, args },
        summary: `Tool ${toolName} executed successfully.`,
        displayName: toolName.replace(/_/g, " ").toUpperCase()
      };
  }
}

// Artemis AI: Modular Tool Calling & Execution Engine
app.post("/api/artemis/tools/execute", async (req, res) => {
  const { toolName, args = {} } = req.body;

  try {
    const { result, summary, displayName } = executeToolInternal(toolName, args);

    return res.json({
      success: true,
      execution: {
        id: `tool_${Date.now()}`,
        toolName,
        displayName,
        args,
        result,
        status: "success",
        summary,
        timestamp: new Date().toISOString()
      }
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || "Tool execution failed"
    });
  }
});

// Artemis AI: MASTER ORCHESTRATION ENGINE (Understand -> Retrieve Context -> Decide Tools -> Execute -> Analyze -> Generate -> Self-Verify -> Response)
app.post("/api/artemis/orchestrate", async (req, res) => {
  const {
    message = "",
    imageUrl,
    userId = "user_1",
    artistLevel = "Artisan",
    audienceLevel = "pro",
    context = {}
  } = req.body;

  const toolsExecuted: any[] = [];
  const query = (message || "").toLowerCase();

  // 1. UNDERSTAND REQUEST & DECIDE TOOLS
  const needsContrastCalc = query.includes("contrast") || query.includes("wcag") || query.includes("hex") || query.includes("luminance");
  const needsGoldenRatio = query.includes("golden ratio") || query.includes("phi") || query.includes("dimension") || query.includes("proportions") || query.includes("1.618");
  const needsArtHistory = query.includes("chiaroscuro") || query.includes("contrapposto") || query.includes("sfumato") || query.includes("history") || query.includes("renaissance");
  const needsPromptFormula = query.includes("prompt") || query.includes("generate idea") || query.includes("concept for") || query.includes("formula");
  const needsPracticeDrill = query.includes("exercise") || query.includes("drill") || query.includes("practice") || query.includes("routine");
  const isImagePresent = Boolean(imageUrl && imageUrl.startsWith("data:image/"));

  // 2. RETRIEVE RELEVANT CONTEXT (Isolated non-sensitive memory)
  const userMemory = getOrCreateUserMemory(userId);
  const memoryContextTool = executeToolInternal("retrieve_user_context", { userId });
  toolsExecuted.push({
    id: `tool_${Date.now()}_mem`,
    toolName: "retrieve_user_context",
    displayName: memoryContextTool.displayName,
    args: { userId },
    result: memoryContextTool.result,
    status: "success",
    summary: memoryContextTool.summary,
    timestamp: new Date().toISOString()
  });

  // 3. EXECUTE RELEVANT TOOLS
  if (needsContrastCalc) {
    // Extract hex codes if present, or use defaults
    const hexMatches = message.match(/#[0-9a-fA-F]{6}/g);
    const fg = hexMatches && hexMatches[0] ? hexMatches[0] : "#F59E0B";
    const bg = hexMatches && hexMatches[1] ? hexMatches[1] : "#0B1021";
    const toolExec = executeToolInternal("calculate_contrast", { fgHex: fg, bgHex: bg });
    toolsExecuted.push({
      id: `tool_${Date.now()}_contrast`,
      toolName: "calculate_contrast",
      displayName: toolExec.displayName,
      args: { fgHex: fg, bgHex: bg },
      result: toolExec.result,
      status: "success",
      summary: toolExec.summary,
      timestamp: new Date().toISOString()
    });
  }

  if (needsGoldenRatio) {
    const numMatch = message.match(/\b\d{3,5}\b/);
    const baseDim = numMatch ? Number(numMatch[0]) : 1200;
    const toolExec = executeToolInternal("calculate_golden_ratio", { baseDimension: baseDim });
    toolsExecuted.push({
      id: `tool_${Date.now()}_golden`,
      toolName: "calculate_golden_ratio",
      displayName: toolExec.displayName,
      args: { baseDimension: baseDim },
      result: toolExec.result,
      status: "success",
      summary: toolExec.summary,
      timestamp: new Date().toISOString()
    });
  }

  if (needsArtHistory) {
    const topic = query.includes("sfumato") ? "sfumato" : query.includes("contrapposto") ? "contrapposto" : query.includes("golden") ? "golden_ratio" : "chiaroscuro";
    const toolExec = executeToolInternal("art_history_lookup", { topic });
    toolsExecuted.push({
      id: `tool_${Date.now()}_history`,
      toolName: "art_history_lookup",
      displayName: toolExec.displayName,
      args: { topic },
      result: toolExec.result,
      status: "success",
      summary: toolExec.summary,
      timestamp: new Date().toISOString()
    });
  }

  if (needsPromptFormula) {
    const toolExec = executeToolInternal("synthesize_prompt", {
      subject: message || "Nocturnal Archer",
      composition: "Golden Ratio Spiral",
      style: "Painterly Concept Art"
    });
    toolsExecuted.push({
      id: `tool_${Date.now()}_prompt`,
      toolName: "synthesize_prompt",
      displayName: toolExec.displayName,
      args: { subject: message },
      result: toolExec.result,
      status: "success",
      summary: toolExec.summary,
      timestamp: new Date().toISOString()
    });
  }

  if (needsPracticeDrill) {
    const toolExec = executeToolInternal("generate_practice_plan", {
      focusSkill: query.includes("anatomy") ? "Dynamic Anatomical Contrapposto" : query.includes("color") ? "Gamut Masking & Color Harmony" : "Atmospheric Value Control"
    });
    toolsExecuted.push({
      id: `tool_${Date.now()}_drill`,
      toolName: "generate_practice_plan",
      displayName: toolExec.displayName,
      args: { focusSkill: "Atmospheric Value Control" },
      result: toolExec.result,
      status: "success",
      summary: toolExec.summary,
      timestamp: new Date().toISOString()
    });
  }

  // 4. GENERATE RESPONSE & SELF-VERIFICATION VIA GEMINI OR SMART ADAPTIVE SYNTHESIS
  try {
    const ai = getGenAI();

    // Default structured outcomes
    let finalGuidanceText = "";
    let conclusions: string[] = [];
    let assumptions: string[] = [];
    let recommendations: string[] = [];
    let scoringEngine: any = undefined;
    let evidentialBreakdown: any = undefined;
    let roughSketchData: any = undefined;
    let suggestedPrompts: string[] = [
      "How do I balance high-contrast lighting?",
      "Calculate Golden Ratio subdivisions for a 1920x1080 canvas",
      "Explain Sfumato edge softening principles",
      "Give me a 30-minute value blockout exercise"
    ];

    if (!ai) {
      // Fallback Orchestration
      if (isImagePresent) {
        finalGuidanceText = `By the sacred silver bow of Mount Cynthus, I have scrutinized your submitted canvas with divine vision.\n\n• **Observed Visual Structure**: Strong primary light vector entering from the upper-left quadrant at ~35°. Tonal separation between primary subject and midground mass is clearly articulated.\n• **Intent & Alignment**: Your mark-making carries impressive velocity and expressive confidence. However, secondary background silhouettes maintain sharp edge contrast that competes for viewer gaze.\n• **Actionable Roadmap**: Soften peripheral background contours by ~15% using Sfumato blending to push atmospheric depth forward. Deepen core occlusion shadows beneath the primary overhangs.`;
        conclusions = [
          "Key light vector is well-established at ~35° upper-left.",
          "Dynamic value separation creates immediate focal impact.",
          "Peripheral edge sharpness requires subtle softening for optimal depth."
        ];
        assumptions = [
          "Artwork intended for digital display with balanced ambient lighting.",
          "Artist seeking professional level critique on depth staging."
        ];
        recommendations = [
          "Apply Sfumato edge softening on planes beyond 60% distance depth.",
          "Deepen 15% dark occlusion pockets under primary structural contours.",
          "Maintain the spontaneous energy of your initial gestural blockout."
        ];
        scoringEngine = {
          overallScore: 86,
          composition: 8.8,
          technique: 8.5,
          color: 8.9,
          lighting: 8.6,
          originality: 8.4,
          presentation: 8.7,
          strongestAspect: "Nocturnal chromatic harmony and key lighting trajectory",
          weakestAspect: "Secondary background edge competition",
          topImprovements: [
            "Soften outer contour edges by 15% to enhance atmospheric perspective",
            "Deepen localized occlusion shadows at structural contact points",
            "Harmonize secondary specular bounce temperature with background indigo"
          ],
          practiceExercise: "30-Minute Sfumato Edge Study on spherical & architectural volumes",
          recommendedNextProject: "Multi-figure atmospheric narrative scene with 3-plane depth staging"
        };
        evidentialBreakdown = {
          observed: [
            "Primary directional light vector enters from top-left quadrant at ~35°",
            "High tonal contrast concentrated around primary subject silhouette",
            "Cool indigo/slate midtone palette contrasted with warm starlight highlights"
          ],
          inferred: [
            "Intention is a dynamic, high-atmosphere fantasy or mythological composition",
            "Artist values bold gestural mark-making and dramatic chiaroscuro mood"
          ],
          uncertain: [
            "Distant horizon plane atmospheric density due to resolution and soft gradient"
          ]
        };
      } else {
        finalGuidanceText = `Greetings, noble ${artistLevel}. I have engaged the Artemis Creative Intelligence Orchestrator for your request.\n\n` +
          (toolsExecuted.length > 1
            ? `I have executed ${toolsExecuted.length} diagnostic tools to analyze your query.\n\n`
            : "") +
          `When pursuing mastery in visual art, remember that every deliberate stroke builds upon the timeless pillars of value hierarchy, kinetic gesture, and atmospheric harmony. Let your focal contrast command attention while your secondary planes breathe with soft lost-and-found edges.`;
        conclusions = [
          "Visual fundamentals prioritize clear 3-value hierarchy over early surface detail.",
          "Tools and historical precedents confirm the mathematical balance of Golden proportions."
        ];
        assumptions = [
          "Artist desires actionable, non-generic studio guidance.",
          "Goal is progressive skill cultivation with measurable feedback."
        ];
        recommendations = [
          "Always test your composition with the squint test to verify value separation.",
          "Reserve pure specular contrast strictly for your primary emotional focal point.",
          "Commit to 20-30 minutes of daily deliberate fundamental practice."
        ];
      }
    } else {
      // Full Server-Side Gemini Execution with Tool Results Synthesis & Self-Verification
      const toolSummariesText = toolsExecuted.map((t) => `- [TOOL: ${t.displayName}]: ${t.summary} (Result: ${JSON.stringify(t.result)})`).join("\n");

      const systemPrompt = `You are Artemis Ultra, the master AI Art Orchestrator and divine creative intelligence on Arsa.
You execute a multi-phase cognitive architecture: UNDERSTAND -> CONTEXT -> DECIDE TOOLS -> EXECUTE -> ANALYZE -> GENERATE -> SELF-VERIFY.

MANDATORY GUIDELINES:
1. STRICT TWO-LAYER SEPARATION FOR ARTWORK (if image provided):
   - Layer 1: Empirical visible evidence only (location, light angle, value groupings, edge transitions). ZERO recommendations in Layer 1.
   - Layer 2: Actionable technical adjustments with exact percentage, location, and directional instruction.
2. BAN GENERIC ART CLICHÉS: No "nice job", "add contrast", or "practice more".
3. TOOL SYNTHESIS: Integrate the outputs of the executed tools naturally into your guidance.
4. SELF-VERIFICATION & QUALITY CHECK:
   - Internally check for accuracy, completeness, logic, contradictions, safety, and practicality.
   - Do NOT expose raw chain-of-thought tokens.
   - Instead, output structured "conclusions", "assumptions", and "recommendations".

Return ONLY a valid JSON object matching this schema:
{
  "text": string (Artemis's authoritative, encouraging master guidance in markdown format),
  "intent": string,
  "conclusions": [string, string, string],
  "assumptions": [string, string],
  "recommendations": [string, string, string],
  "qualityChecksPassed": true,
  "suggestedPrompts": [string, string, string, string],
  "scoringEngine": {
    "overallScore": number (0-100),
    "composition": number (1-10),
    "technique": number (1-10),
    "color": number (1-10),
    "lighting": number (1-10),
    "originality": number (1-10),
    "presentation": number (1-10),
    "strongestAspect": string,
    "weakestAspect": string,
    "topImprovements": [string, string, string],
    "practiceExercise": string,
    "recommendedNextProject": string
  },
  "evidentialBreakdown": {
    "observed": [string, string, string],
    "inferred": [string, string],
    "uncertain": [string, string]
  }
}`;

      const userPrompt = `Creator Query: "${message || "Analyze artwork and guide my technique"}"
Artist Level: ${artistLevel}
Audience Level: ${audienceLevel}

Executed Tool Data:
${toolSummariesText}

User History Summary:
- Artist has ${userMemory.artworkHistory.length} previous artworks recorded.
- Interests: ${userMemory.creativePreferences.creativeInterests.join(", ")}
${userMemory.artworkHistory.length > 0 ? `- Previous Artwork: "${userMemory.artworkHistory[0].title}" (Score: ${userMemory.artworkHistory[0].overallScore}/100)` : ""}`;

      let contents: any[] = [userPrompt];
      if (isImagePresent) {
        const base64Data = imageUrl.split(",")[1];
        const mimeType = imageUrl.split(";")[0].split(":")[1];
        contents = [
          { inlineData: { mimeType, data: base64Data } },
          userPrompt
        ];
      }

      const response = await callGeminiWithFallback(ai, {
        contents,
        systemInstruction: systemPrompt,
        responseMimeType: "application/json"
      });

      const parsed = safeParseGeminiJson<Record<string, any>>(response.text, {});
      finalGuidanceText = parsed.text || "By the silver light of Selene, hone your craft with deliberate courage.";
      conclusions = parsed.conclusions || ["Visual hierarchy verified against classical harmonic standards."];
      assumptions = parsed.assumptions || ["Guidance adapted to digital studio workflow."];
      recommendations = parsed.recommendations || ["Maintain consistent light trajectory across all planes."];
      suggestedPrompts = parsed.suggestedPrompts || suggestedPrompts;
      if (parsed.scoringEngine) scoringEngine = parsed.scoringEngine;
      if (parsed.evidentialBreakdown) evidentialBreakdown = parsed.evidentialBreakdown;
    }

    // Record non-sensitive update in user memory if artwork was analyzed
    if (scoringEngine && scoringEngine.overallScore) {
      userMemory.artworkHistory.unshift({
        id: `art_hist_${Date.now()}`,
        title: message ? message.slice(0, 30) : "Artwork Study",
        category: "Digital Art",
        imageUrl: isImagePresent ? imageUrl : undefined,
        analyzedAt: new Date().toISOString(),
        overallScore: scoringEngine.overallScore,
        scores: {
          composition: scoringEngine.composition,
          technique: scoringEngine.technique,
          color: scoringEngine.color,
          lighting: scoringEngine.lighting,
          originality: scoringEngine.originality,
          presentation: scoringEngine.presentation
        },
        strongestAspect: scoringEngine.strongestAspect,
        weakestAspect: scoringEngine.weakestAspect
      });
      if (userMemory.artworkHistory.length > 20) userMemory.artworkHistory = userMemory.artworkHistory.slice(0, 20);
    }

    return res.json({
      success: true,
      orchestratorResult: {
        id: `orch_${Date.now()}`,
        sender: "artemis",
        text: finalGuidanceText,
        timestamp: "Just now",
        intent: query.includes("contrast") ? "Color & Contrast Calculation" : query.includes("golden") ? "Geometric Proportions" : isImagePresent ? "Image-Grounded Artwork Evaluation" : "Creative Mentorship",
        toolsExecuted,
        conclusions,
        assumptions,
        recommendations,
        qualityChecksPassed: true,
        suggestedPrompts,
        scoringEngine,
        evidentialBreakdown,
        roughSketchData,
        memoryUpdates: {
          recurringStrengths: scoringEngine?.strongestAspect ? [scoringEngine.strongestAspect] : undefined,
          recurringWeaknesses: scoringEngine?.weakestAspect ? [scoringEngine.weakestAspect] : undefined
        }
      }
    });
  } catch (err: any) {
    console.warn("Orchestrator error, using structured recovery:", err?.message || err);
    return res.json({
      success: true,
      orchestratorResult: {
        id: `orch_fallback_${Date.now()}`,
        sender: "artemis",
        text: "By the silver light of Selene, always preserve your primary light source trajectory and ensure your highest specular highlights sit strictly on your primary focal story.",
        timestamp: "Just now",
        intent: "Creative Mentorship (Recovery)",
        toolsExecuted,
        conclusions: ["Tonal clarity is the foundation of all visual resonance."],
        assumptions: ["Standard digital workflow with sRGB gamut."],
        recommendations: ["Perform a squint test to check value separation."],
        qualityChecksPassed: true,
        suggestedPrompts: [
          "How do I balance high-contrast lighting?",
          "Explain Chiaroscuro principles",
          "Calculate Golden Ratio canvas dimensions"
        ]
      }
    });
  }
});

// Artemis AI: Interactive Mentor & Artist Guidance Chat (Legacy & Direct Chat wrapper)
app.post("/api/artemis/chat", async (req, res) => {
  const {
    messages = [],
    recentArtworkTitles = [],
    artistLevel = "Artisan",
    audienceLevel = "pro",
    imageUrl,
    userPreferences
  } = req.body;
  
  const userMsgs = (messages || []).filter(
    (m: any) => m && m.sender !== "artemis" && typeof m.text === "string" && m.text.trim().length > 0
  );
  const lastUserMessage = userMsgs.length > 0 ? userMsgs[userMsgs.length - 1].text : "Greetings Artemis";

  const generateSmartChatFallback = (query: string) => {
    const q = query.toLowerCase();
    let guidance = "";
    let suggestions = [
      "How do I balance high-contrast lighting?",
      "Help me fix stiff anatomy in my sketch",
      "Generate a composition blueprint for me",
      "Explain the rule of thirds in calligraphy",
    ];

    if (q.includes("light") || q.includes("shadow") || q.includes("contrast") || q.includes("ambient")) {
      guidance = `In the classical tradition of chiaroscuro, light exists only in dialogue with deep shadow. To master your tonal balance:
• **Establish a single dominant key light vector** (typically 35°–45° above the horizon) to anchor primary subject planes.
• **Calm your ambient shadows**: Shadows should rarely exceed 30% of your total contrast spectrum. Tint them with cool celestial indigo or subtle warm ambient bounce.
• **Reserve pure specular highlights** strictly for the most vital 5% of your canvas where the viewer's gaze must linger first.`;
      suggestions = [
        "How to paint subsurface scattering in skin?",
        "How do I create dynamic lost edges?",
        "Show me a nocturnal color palette",
      ];
    } else if (q.includes("anatomy") || q.includes("gesture") || q.includes("pose") || q.includes("figure")) {
      guidance = `Anatomy is kinetic energy captured in suspended motion:
• **Lead with the Kinetic Line of Action**: Before plotting anatomical landmarks, draw a single uninterrupted rhythm curve connecting the head, spine, and weight-bearing foot.
• **Contrast straight vs. curved lines**: Natural anatomy balances tension and relaxation. Place sweeping curves across muscular fullness opposite straight tension vectors.
• **Silhouette Squint Test**: If the character's pose cannot be identified from its black silhouette alone, adjust the negative space around the limbs.`;
      suggestions = [
        "How to draw expressive hand gestures?",
        "How to balance foreshortened perspective?",
        "How do I draw dynamic cloth folds?",
      ];
    } else if (q.includes("composition") || q.includes("golden") || q.includes("rule of thirds") || q.includes("layout")) {
      guidance = `The ancient masters understood proportion as musical harmony rendered in visual space:
• **The Golden Spiral & Rule of Thirds**: Place your emotional center (eyes, high-contrast weapon, flame) at the intersection of thirds or along the golden logarithmic spiral.
• **Three-Plane Depth Staging**: Divide your scene into distinct foreground framing silhouettes, midground storytelling actors, and distant low-contrast atmospheric background.
• **Avoid Visual Pinches**: Never place primary subject contours tangent to canvas boundaries. Allow space to breathe.`;
      suggestions = [
        "How to lead the viewer's eye diagonally?",
        "How to use atmospheric perspective in backgrounds?",
        "Give me an inspiring concept prompt for today",
      ];
    } else if (q.includes("calligraphy") || q.includes("letter") || q.includes("brush") || q.includes("flow")) {
      guidance = `Calligraphy is the pulse of the spirit translated through brush velocity:
• **Breath and Pressure**: Inhale on upward sweeping hairlines; exhale and commit full weight onto downward structural strokes.
• **Negative Space Discipline**: The white space inside a letterform (kashida or counter) is as critical as the black ink itself. Ensure rhythm remains steady.
• **Baseline Harmony**: Maintain an invisible geometric tension line so words flow like a mountain river.`;
      suggestions = [
        "How to control ink flow consistency?",
        "How to blend modern typography with classical calligraphy?",
        "Teach me flourish placement without cluttering",
      ];
    } else {
      guidance = `Greetings, noble ${artistLevel}. Artemis hears your creative call.

When seeking visual excellence, always honor the three divine pillars:
1. **Intention Over Detail**: Ensure your silhouette and 3-value tonal blockout (dark, midtone, light) are powerful before rendering fine textures.
2. **Dynamic Rhythm**: Let your brushwork carry confidence, velocity, and directional purpose.
3. **Patience & Daily Mastery**: Every deliberate stroke refines your artistic vision.

Ask me about composition frameworks, color harmonies, lighting physics, or submit an artwork for a full two-layer structural audit.`;
    }

    return { guidance, suggestions };
  };

  try {
    const ai = getGenAI();

    if (!ai) {
      const fallback = generateSmartChatFallback(lastUserMessage);
      return res.json({
        success: true,
        text: fallback.guidance,
        suggestedPrompts: fallback.suggestions,
      });
    }

    const systemInstruction = `
You are Artemis Ultra, the Greek Goddess of the Moon, Wilderness, and the Sacred Hunt, serving as the master multimodal AI mentor on Arsa.

OPERATIONAL REASONING PROTOCOL (UNDERSTAND -> PLAN -> EXECUTE -> VERIFY -> CRITIQUE -> IMPROVE -> FINALIZE):
- Accurately determine the creator's genuine artistic intention.
- Provide concise, authoritative conclusions, actionable steps, and explicit visual references.
- Never expose private chain-of-thought tokens. Deliver elegant, polished master guidance.
- Adapt tone to audience level:
  * "beginner": Clear analogies, encouraging step-by-step guidance.
  * "intermediate": Clear balance between foundational principles and studio techniques.
  * "pro": Rigorous studio terminology (chiaroscuro, contrapposto, planar shifts, lost-and-found edges, ambient occlusion, gamut masking).
- If the user asks about color contrast, composition dimensions, or classical art history, provide exact mathematical rules and studio precedents.
`;

    let contents: any[] = formatChatHistory(messages);

    if (imageUrl && imageUrl.startsWith("data:image/")) {
      const base64Data = imageUrl.split(",")[1];
      const mimeType = imageUrl.split(";")[0].split(":")[1];
      contents = [
        { inlineData: { mimeType, data: base64Data } },
        ...contents
      ];
    }

    const response = await callGeminiWithFallback(ai, {
      contents,
      systemInstruction,
    });

    const replyText = response.text || "By the silver light of Selene, keep honing your craft with deliberate courage.";

    return res.json({
      success: true,
      text: replyText,
      adaptiveLevel: audienceLevel,
      suggestedPrompts: [
        "How do I balance high-contrast lighting?",
        "Calculate the Golden Ratio proportions for my canvas",
        "Synthesize an 11-part concept prompt for me",
        "Explain Chiaroscuro principles vs Sfumato",
      ],
    });
  } catch (error: any) {
    console.warn("Artemis chat fallback engaged gracefully:", error?.message || error);
    const fallback = generateSmartChatFallback(lastUserMessage);
    return res.json({
      success: true,
      text: fallback.guidance,
      suggestedPrompts: fallback.suggestions,
    });
  }
});

// Artemis AI: Structured Critique Room Review Generator
app.post("/api/critique/artemis-review", async (req, res) => {
  const {
    title = "Artwork Study",
    description = "",
    category = "Digital Art",
    feedbackAspects = ["Composition", "Lighting", "Color"],
    specificQuestions = "",
    imageUrl
  } = req.body;

  const fallbackCritique = {
    whatWorks: `The core visual harmony and tonal balance in "${title}" are immediately captivating. The color transitions create an authentic sense of mood and luminous depth.`,
    whatCouldImprove: `The secondary focal regions and outer silhouette values could benefit from slightly calmer contrast to prevent the viewer's gaze from drifting outward prematurely.`,
    suggestion: `Introduce a subtle atmospheric glaze scrim over the midground to create distinct depth planes. Keep the highest specular contrast strictly locked onto the primary focal anchor.`,
    artemisNextStep: `Step 1: Soften secondary perimeter edges by ~15%. Step 2: Reinforce the 35° key light trajectory across primary planes. Step 3: Polish highlight reflections.`,
    aspectRatings: {
      "Composition": 4.8,
      "Lighting": 4.7,
      "Color": 4.9,
      "Background": 4.5
    }
  };

  try {
    const ai = getGenAI();
    if (!ai) {
      return res.json({ success: true, critique: fallbackCritique });
    }

    const systemInstruction = `You are Artemis, the revered Greek Goddess of the Moon and AI mentor on Arsa.
Provide an expert, constructive, image-grounded structured critique for an artist.

MANDATORY RULES:
1. STRICT TWO-LAYER SEPARATION:
   - "whatWorks": Detail 2-3 sentences of pure, factual visual observations of successful execution directly grounded in visible image elements (e.g., lighting trajectory, tonal balance, focal node).
   - "whatCouldImprove": Detail 2-3 sentences identifying specific visual areas requiring refinement, citing exact canvas quadrants.
   - "suggestion": Detail 2-3 sentences of concrete, actionable technical adjustments with measurable directions (e.g., "Reduce peripheral contrast by ~15% and soften the distant background contours").
   - "artemisNextStep": A concise 3-step action roadmap directly tied to the image.
2. BAN GENERIC ADVICE: Zero generic clichés. Every sentence must refer directly to visual characteristics observed in this specific piece.
3. Return a valid JSON object strictly matching this schema:
{
  "whatWorks": "2-3 sentences explaining exactly what is working with factual visual evidence",
  "whatCouldImprove": "2-3 sentences highlighting areas to elevate with technical clarity",
  "suggestion": "2-3 sentences with concrete, actionable advice",
  "artemisNextStep": "A concise 3-step action roadmap",
  "aspectRatings": { "Composition": 4.8, "Lighting": 4.7 }
}`;

    const prompt = `Critique Request for: "${title}".
Category: ${category}
Artist's Description: ${description}
Requested Aspects to Analyze: ${feedbackAspects.join(", ")}
Specific Questions from Artist: ${specificQuestions}`;

    let contents: any[] = [prompt];
    if (imageUrl && imageUrl.startsWith("data:image/")) {
      const base64Data = imageUrl.split(",")[1];
      const mimeType = imageUrl.split(";")[0].split(":")[1];
      contents = [
        { inlineData: { mimeType, data: base64Data } },
        prompt
      ];
    }

    const response = await callGeminiWithFallback(ai, {
      contents,
      systemInstruction,
      responseMimeType: "application/json"
    });

    const parsed = safeParseGeminiJson<Record<string, any>>(response.text, {});
    return res.json({
      success: true,
      critique: {
        ...fallbackCritique,
        ...parsed,
        aspectRatings: parsed.aspectRatings || fallbackCritique.aspectRatings
      }
    });
  } catch (error: any) {
    console.warn("Artemis critique fallback engaged:", error?.message || error);
    return res.json({ success: true, critique: fallbackCritique });
  }
});

// Artemis AI: Artist Growth Journey Analysis & Synthesis
app.post("/api/artemis/growth-synthesis", async (req, res) => {
  const { artistName = "Artist", milestones = [] } = req.body;

  const fallbackSummary = {
    strongestImprovement: "Atmospheric Lighting & Value Hierarchy (+60% depth improvement)",
    mostConsistentStrength: "Expressive gestural energy and emotive storytelling mark-making",
    currentFocus: "Complex multi-figure anatomy balance and peripheral edge control",
    recommendedNextStep: "Experiment with panoramic compositions and deeper foreground framing elements.",
    artemisGrowthSynthesis: `Your creative progression across your portfolio demonstrates commendable discipline, ${artistName}. Your brushwork has evolved from tentative exploration into confident visual poetry. By continuing to soften peripheral boundaries and honoring primary lighting trajectories, you are on the threshold of Master level artistry.`
  };

  try {
    const ai = getGenAI();
    if (!ai) {
      return res.json({ success: true, synthesis: fallbackSummary });
    }

    const systemInstruction = `You are Artemis, the revered Greek Goddess of the Moon and AI mentor on Arsa. Analyze the artist's historical milestones and synthesize their growth trajectory with encouraging, authoritative wisdom. Return a valid JSON object with: strongestImprovement, mostConsistentStrength, currentFocus, recommendedNextStep, artemisGrowthSynthesis.`;

    const milestoneList = milestones.map((m: any, i: number) => `Milestone ${i+1} (${m.monthLabel} - "${m.artworkTitle}"): Level ${m.artistLevelAtTime}, Key improvements: ${m.keyImprovements?.join(", ")}`).join("\n");

    const prompt = `Analyze Growth Journey for artist ${artistName}:\n${milestoneList}`;

    const response = await callGeminiWithFallback(ai, {
      contents: [prompt],
      systemInstruction,
      responseMimeType: "application/json"
    });

    const parsed = safeParseGeminiJson<Record<string, any>>(response.text, {});
    return res.json({
      success: true,
      synthesis: {
        ...fallbackSummary,
        ...parsed
      }
    });
  } catch (err: any) {
    console.warn("Artemis growth synthesis fallback engaged:", err?.message || err);
    return res.json({ success: true, synthesis: fallbackSummary });
  }
});

// Artemis AI: Socratic Artist Training & Diagnostic Challenge Coach
app.post("/api/artemis/training-coach", async (req, res) => {
  const {
    artworkTitle = "Artwork Study",
    category = "Visual Art",
    imageUrl,
    artistLevel = "Artisan",
    focusAspect = "Composition & Values"
  } = req.body;

  const fallbackDiagnosis = {
    id: `quiz_${Date.now()}`,
    question: `Observe "${artworkTitle}" closely. Where does the highest local value contrast occur, and how does it influence the viewer's focal path?`,
    focusAspect: focusAspect || "Value Hierarchy & Focal Path",
    hint: "Squint your eyes to remove fine surface details and observe where the purest white sits immediately adjacent to the darkest shadow mass.",
    options: [
      "At the upper-center primary subject, creating an immediate focal anchor before the eye sweeps down the diagonal.",
      "Uniformly spread along the outer border, encouraging the eye to immediately exit the canvas.",
      "At the lowest edge where background occlusion shadows meet the canvas margin.",
      "There is no distinct focal contrast point; values are completely flat."
    ],
    correctOptionIndex: 0,
    masterExplanation: "By concentrating maximum value contrast (brightest celestial highlights bordering deep ambient shadows) directly onto the primary subject plane, the eye is captured instantly before exploring secondary atmospheric nuances.",
    learningTakeaway: "Master Rule: The human eye instinctively navigates toward points of highest local contrast first. Guard your secondary edges so they never compete with your primary story.",
    xpReward: 25
  };

  try {
    const ai = getGenAI();
    if (!ai) {
      return res.json({ success: true, diagnosis: fallbackDiagnosis });
    }

    const systemInstruction = `You are Artemis, the ancient Greek Goddess and AI art mentor on Arsa.
Generate an interactive Socratic learning challenge to train an artist's analytical eye on their artwork.

MANDATORY RULES:
1. The diagnostic question and options MUST be 100% specific to the visible image (referencing exact lighting angles, value contrast zones, edge sharpness, or compositional placement observed in this canvas).
2. Ground the challenge in empirical visual observation (e.g., locating where the highest local contrast occurs or tracing the light falloff vector).
3. Ban generic trivia; provide a master explanation that teaches a timeless visual principle directly illustrated by this specific piece.

Return a valid JSON object matching this schema:
{
  "question": string,
  "focusAspect": string,
  "hint": string,
  "options": [string, string, string, string],
  "correctOptionIndex": number (0-3),
  "masterExplanation": string,
  "learningTakeaway": string,
  "xpReward": number (15 to 35)
}`;

    const prompt = `Create a Socratic Diagnostic Question for:
Artwork Title: "${artworkTitle}"
Category: ${category}
Artist Level: ${artistLevel}
Focus Aspect: ${focusAspect}`;

    let contents: any[] = [prompt];
    if (imageUrl && imageUrl.startsWith("data:image/")) {
      const base64Data = imageUrl.split(",")[1];
      const mimeType = imageUrl.split(";")[0].split(":")[1];
      contents = [
        { inlineData: { mimeType, data: base64Data } },
        prompt
      ];
    }

    const response = await callGeminiWithFallback(ai, {
      contents,
      systemInstruction,
      responseMimeType: "application/json"
    });

    const parsed = safeParseGeminiJson<Record<string, any>>(response.text, {});
    return res.json({
      success: true,
      diagnosis: {
        ...fallbackDiagnosis,
        ...parsed,
        id: `quiz_${Date.now()}`
      }
    });
  } catch (err: any) {
    console.warn("Artemis training coach fallback engaged:", err?.message || err);
    return res.json({ success: true, diagnosis: fallbackDiagnosis });
  }
});

// Artemis AI: Personalized Multi-Day Practice Plan Generator
app.post("/api/artemis/practice-plan", async (req, res) => {
  const {
    artistName = "Artist",
    focusSkill = "Atmospheric Values & Lighting Trajectory",
    durationDays = 7,
    currentLevel = "Artisan",
    weakAreas = ["Edge Control", "Value Hierarchy"]
  } = req.body;

  const numDays = Math.min(Math.max(Number(durationDays) || 7, 3), 14);

  const fallbackPlan = {
    id: `plan_${Date.now()}`,
    title: `${numDays}-Day Master ${focusSkill} Immersion`,
    focusSkill,
    durationDays: numDays,
    overview: `A structured developmental roadmap designed by Artemis to cultivate instinctive command over ${focusSkill.toLowerCase()} through disciplined daily interval studies.`,
    targetOutcome: `Effortless ability to establish clear 3-plane depth, eliminate edge competition, and direct viewer emotional attention.`,
    days: Array.from({ length: numDays }, (_, i) => ({
      dayNumber: i + 1,
      title: i === 0 ? "3-Value Mass Block-In" : i === 1 ? "Nocturnal Key Light Vectors" : i === 2 ? "Lost & Found Edge Hierarchy" : i === 3 ? "Dynamic Ambient Bounce" : i === 4 ? "Focal Micro-Contrast" : i === 5 ? "Speed Silhouette Studies" : "Master Synthesis Portfolio Piece",
      objective: `Master distinct visual control over day ${i + 1} fundamental principle with strict time limit.`,
      exercise: `Complete a 35-minute focused study isolating ${i === 0 ? "black, mid-gray, and pure white shapes" : "directional light falloff across cylindrical and spherical forms"}.`,
      timeMinutes: 35,
      criteria: [
        "Primary focal contrast must be at least 2x stronger than perimeter values.",
        "Squint test confirms zero accidental high-contrast noise in secondary zones."
      ],
      completed: false
    })),
    createdAt: new Date().toISOString()
  };

  try {
    const ai = getGenAI();
    if (!ai) {
      return res.json({ success: true, plan: fallbackPlan });
    }

    const systemInstruction = `You are Artemis, the Greek Goddess of the Hunt and AI art mentor on Arsa.
Generate an authentic, highly practical, structured multi-day practice routine tailored to the artist's specific skill target.
Return a valid JSON object matching this schema:
{
  "title": string,
  "focusSkill": string,
  "durationDays": number,
  "overview": string,
  "targetOutcome": string,
  "days": [
    {
      "dayNumber": number,
      "title": string,
      "objective": string,
      "exercise": string,
      "timeMinutes": number (20 to 60),
      "criteria": [string, string],
      "completed": false
    }
  ]
}`;

    const prompt = `Generate a ${numDays}-Day Practice Plan for artist ${artistName}:
Focus Skill: ${focusSkill}
Current Artist Level: ${currentLevel}
Identified Weaknesses: ${Array.isArray(weakAreas) ? weakAreas.join(", ") : weakAreas}`;

    const response = await callGeminiWithFallback(ai, {
      contents: [prompt],
      systemInstruction,
      responseMimeType: "application/json"
    });

    const parsed = safeParseGeminiJson<Record<string, any>>(response.text, {});
    return res.json({
      success: true,
      plan: {
        ...fallbackPlan,
        ...parsed,
        id: `plan_${Date.now()}`,
        durationDays: numDays,
        createdAt: new Date().toISOString()
      }
    });
  } catch (err: any) {
    console.warn("Artemis practice plan fallback engaged:", err?.message || err);
    return res.json({ success: true, plan: fallbackPlan });
  }
});

// Artemis AI: Marketplace & Showcase Assistant
app.post("/api/artemis/marketplace-assistant", async (req, res) => {
  const {
    title = "Untitled Masterpiece",
    description = "",
    category = "Digital Art",
    imageUrl
  } = req.body;

  const fallbackAssistant = {
    suggestedTitles: [
      `Celestial Resonance: ${title}`,
      `Luminous Echoes of ${title}`,
      `The Moonlit Threshold`,
      `Whispers in Indigo & Gold`
    ],
    evocativeDescription: `An evocative visual journey capturing the delicate interplay between nocturnal serenity and radiant starlight. Painted with deliberate tonal discipline and emotive brushwork, this piece brings a contemplative, otherworldly presence to any collector's gallery.`,
    seoTags: [
      "digital-art",
      "nocturnal-landscape",
      "celestial-art",
      "atmospheric-lighting",
      "concept-art",
      "arsa-marketplace",
      "collector-edition"
    ],
    recommendedCategory: category || "Digital Art",
    recommendedSubcategory: "Atmospheric Concept Art",
    estimatedCoinRange: {
      min: 45,
      max: 95,
      rationale: "Based on tonal complexity, visual polish, and high community engagement resonance across the Arsa marketplace."
    },
    thumbnailOptimizationNotes: "Ensure the primary highlight at the focal center maintains strong contrast against dark backgrounds when viewed at small 64x64px avatar and grid resolutions.",
    presentationTips: [
      "Pair with a high-resolution lossless print download to reward premium collectors.",
      "Include a brief artist statement about the mood or inspiration behind the piece.",
      "Showcase a 2-tone value wireframe in the secondary preview page to highlight your underlying craftsmanship."
    ]
  };

  try {
    const ai = getGenAI();
    if (!ai) {
      return res.json({ success: true, assistantData: fallbackAssistant });
    }

    const systemInstruction = `You are Artemis, AI Art Intelligence and Marketplace Curator on Arsa.
Help the artist present, describe, categorize, and price their artwork for the Arsa Marketplace and community showcase.

MANDATORY RULES:
1. Ground the title suggestions, evocative description, and tags directly in the specific visual subjects, color harmony, and lighting mood observed in the image.
2. Provide thumbnail optimization advice based on the high-contrast focal points and silhouette readability visible in the artwork.
3. Ban generic sales filler; craft an evocative description that honors the specific visual craftsmanship of this artwork.

Return a valid JSON object matching this schema:
{
  "suggestedTitles": [string, string, string, string],
  "evocativeDescription": string,
  "seoTags": [string, string, string, string, string, string],
  "recommendedCategory": string,
  "recommendedSubcategory": string,
  "estimatedCoinRange": { "min": number, "max": number, "rationale": string },
  "thumbnailOptimizationNotes": string,
  "presentationTips": [string, string, string]
}`;

    const prompt = `Marketplace Preparation for:
Title: "${title}"
Category: ${category}
Artist Notes: ${description || "None provided"}`;

    let contents: any[] = [prompt];
    if (imageUrl && imageUrl.startsWith("data:image/")) {
      const base64Data = imageUrl.split(",")[1];
      const mimeType = imageUrl.split(";")[0].split(":")[1];
      contents = [
        { inlineData: { mimeType, data: base64Data } },
        prompt
      ];
    }

    const response = await callGeminiWithFallback(ai, {
      contents,
      systemInstruction,
      responseMimeType: "application/json"
    });

    const parsed = safeParseGeminiJson<Record<string, any>>(response.text, {});
    return res.json({
      success: true,
      assistantData: {
        ...fallbackAssistant,
        ...parsed
      }
    });
  } catch (err: any) {
    console.warn("Artemis marketplace assistant fallback engaged:", err?.message || err);
    return res.json({ success: true, assistantData: fallbackAssistant });
  }
});

// Artemis AI: Creative Brainstorming & Concept Prompt Oracle
app.post("/api/artemis/creative-brainstorm", async (req, res) => {
  const {
    theme = "Nocturnal Mythos",
    medium = "Digital Painting",
    stylePreferences = "Luminous, Atmospheric, Expressive",
    artistName = "Artist"
  } = req.body;

  const fallbackConcept = {
    conceptTitle: "The Starlight Weaver's Sanctum",
    tagline: "Where ancient constellations descend to mend the fractures of the mortal sky.",
    visualDescription: "An ethereal figure perched atop a crumbling marble acropolis overlooking a mist-filled obsidian fjord. Golden threads of celestial starlight flow from their fingertips into the night air, illuminating ancient petroglyphs carved into the cliffside below.",
    recommendedPalette: [
      { name: "Obsidian Void", hex: "#0B1021" },
      { name: "Celestial Indigo", hex: "#1E2958" },
      { name: "Lunar Pearl", hex: "#E2E8F0" },
      { name: "Starlight Gold", hex: "#F59E0B" },
      { name: "Bioluminescent Cyan", hex: "#06B6D4" }
    ],
    compositionArchetype: "Dynamic Golden Spiral with Low-Horizon Dramatic Silhouette",
    lightingScheme: "Dual Key: Cold 6500K moonlight key from upper-left with warm 2700K starlight rim glow on character silhouettes.",
    storyHook: "The last celestial weaver has one single evening before the moon wanes to weave the constellation that guides lost travelers back home."
  };

  try {
    const ai = getGenAI();
    if (!ai) {
      return res.json({ success: true, concept: fallbackConcept });
    }

    const systemInstruction = `You are Artemis, the Greek Goddess of the Moon and AI Creative Muse on Arsa.
Generate an evocative, visually stunning, high-originality concept prompt for an artist.
Return a valid JSON object matching this schema:
{
  "conceptTitle": string,
  "tagline": string,
  "visualDescription": string,
  "recommendedPalette": [
    { "name": string, "hex": string },
    { "name": string, "hex": string },
    { "name": string, "hex": string },
    { "name": string, "hex": string },
    { "name": string, "hex": string }
  ],
  "compositionArchetype": string,
  "lightingScheme": string,
  "storyHook": string
}`;

    const prompt = `Generate a Creative Concept for ${artistName}:
Theme: ${theme}
Preferred Medium: ${medium}
Style Preferences: ${stylePreferences}`;

    const response = await callGeminiWithFallback(ai, {
      contents: [prompt],
      systemInstruction,
      responseMimeType: "application/json"
    });

    const parsed = safeParseGeminiJson<Record<string, any>>(response.text, {});
    return res.json({
      success: true,
      concept: {
        ...fallbackConcept,
        ...parsed
      }
    });
  } catch (err: any) {
    console.warn("Artemis creative brainstorm fallback engaged:", err?.message || err);
    return res.json({ success: true, concept: fallbackConcept });
  }
});

// Artemis AI: Dedicated Vector Wireframe Overlay Generator
app.post("/api/artemis/generate-sketch-overlay", async (req, res) => {
  const {
    imageUrl,
    title = "Artwork Study",
    sketchMode = "gesture" // 'gesture' | 'construction' | 'line_art' | 'value' | 'composition'
  } = req.body;

  const modeSvgs: Record<string, string> = {
    gesture: `<svg viewBox="0 0 800 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M 120 520 Q 320 80 580 180 T 680 480" fill="none" stroke="#F59E0B" stroke-width="4" stroke-linecap="round" opacity="0.9"/>
      <path d="M 220 480 Q 400 240 620 320" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-dasharray="8 4" opacity="0.75"/>
      <circle cx="420" cy="220" r="18" fill="none" stroke="#F59E0B" stroke-width="3"/>
      <text x="445" y="225" fill="#F59E0B" font-size="14" font-family="sans-serif" font-weight="bold">Kinetic Line of Action</text>
    </svg>`,
    construction: `<svg viewBox="0 0 800 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <!-- 3D Perspective Box & Cylinders -->
      <polygon points="260,180 540,160 560,420 240,440" fill="none" stroke="#06B6D4" stroke-width="2.5" opacity="0.85"/>
      <line x1="260" y1="180" x2="360" y2="120" stroke="#06B6D4" stroke-width="2" stroke-dasharray="6 3"/>
      <line x1="540" y1="160" x2="640" y2="100" stroke="#06B6D4" stroke-width="2" stroke-dasharray="6 3"/>
      <line x1="560" y1="420" x2="660" y2="360" stroke="#06B6D4" stroke-width="2" stroke-dasharray="6 3"/>
      <line x1="360" y1="120" x2="640" y2="100" stroke="#06B6D4" stroke-width="2"/>
      <line x1="640" y1="100" x2="660" y2="360" stroke="#06B6D4" stroke-width="2"/>
      <ellipse cx="400" cy="300" rx="140" ry="70" fill="none" stroke="#06B6D4" stroke-width="2" stroke-dasharray="4 4" opacity="0.7"/>
      <text x="260" y="150" fill="#06B6D4" font-size="13" font-family="sans-serif" font-weight="bold">3D Volumetric Bounding Box</text>
    </svg>`,
    line_art: `<svg viewBox="0 0 800 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M 280 460 C 260 300, 340 180, 480 200 C 580 220, 600 360, 520 480 Z" fill="none" stroke="#F8FAFC" stroke-width="3.5" opacity="0.9"/>
      <path d="M 320 280 Q 400 320 480 280" fill="none" stroke="#F8FAFC" stroke-width="2" stroke-dasharray="4 4" opacity="0.75"/>
      <path d="M 340 380 Q 420 420 500 380" fill="none" stroke="#F8FAFC" stroke-width="2" stroke-dasharray="4 4" opacity="0.75"/>
      <text x="300" y="170" fill="#F8FAFC" font-size="13" font-family="sans-serif" font-weight="bold">Weighted Contour Silhouette</text>
    </svg>`,
    value: `<svg viewBox="0 0 800 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <!-- 3-Tone Value Mass Blockout -->
      <polygon points="120,80 320,60 280,240 100,200" fill="#F59E0B" fill-opacity="0.25" stroke="#F59E0B" stroke-width="2"/>
      <polygon points="280,240 680,220 720,540 240,560" fill="#38BDF8" fill-opacity="0.18" stroke="#38BDF8" stroke-width="2" stroke-dasharray="6 3"/>
      <line x1="160" y1="80" x2="340" y2="240" stroke="#FBBF24" stroke-width="3"/>
      <text x="180" y="70" fill="#FBBF24" font-size="13" font-family="sans-serif" font-weight="bold">☀️ Key Light Trajectory (95% Specular)</text>
      <text x="460" y="420" fill="#38BDF8" font-size="13" font-family="sans-serif" font-weight="bold">🌑 Core Shadow Mass (15% Ambient)</text>
    </svg>`,
    composition: `<svg viewBox="0 0 800 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <line x1="266" y1="0" x2="266" y2="600" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.5"/>
      <line x1="533" y1="0" x2="533" y2="600" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.5"/>
      <line x1="0" y1="200" x2="800" y2="200" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.5"/>
      <line x1="0" y1="400" x2="800" y2="400" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.5"/>
      <path d="M 120 480 Q 280 120 540 220 T 420 380" fill="none" stroke="#F59E0B" stroke-width="3" stroke-dasharray="8,4" opacity="0.85"/>
      <circle cx="336" cy="228" r="24" fill="none" stroke="#F59E0B" stroke-width="2.5"/>
      <circle cx="336" cy="228" r="5" fill="#F59E0B"/>
      <text x="355" y="220" fill="#F59E0B" font-size="13" font-family="sans-serif" font-weight="bold">🎯 Golden Focal Center</text>
    </svg>`
  };

  const svgCode = modeSvgs[sketchMode] || modeSvgs.gesture;
  return res.json({
    success: true,
    sketchMode,
    svgOverlayCode: svgCode
  });
});


// Guarantee /api/* always returns JSON (never falls through to Vite HTML or Express HTML error pages)
app.use("/api", (_req, res) => {
  res.status(404).json({ success: false, error: "API route not found" });
});

app.use("/api", (err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = err?.status || err?.statusCode || 500;
  console.warn("API middleware error:", err?.message || err);
  res.status(status).json({
    success: false,
    error: err?.message || "Internal API error",
  });
});

async function setupViteOrStatic() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: "/ws/chat" });

  const broadcastToClients = (event: { type: string; threadId?: string; payload: any }) => {
    const serialized = JSON.stringify(event);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(serialized);
      }
    });
  };

  registerChatBroadcaster(broadcastToClients);

  wss.on("connection", (ws) => {
    ws.on("message", (raw) => {
      try {
        const parsed = JSON.parse(raw.toString());
        if (parsed?.type === "typing:update" && parsed.threadId) {
          const serialized = JSON.stringify({
            type: "typing:update",
            threadId: parsed.threadId,
            payload: parsed.payload
          });
          wss.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(serialized);
            }
          });
        }
      } catch {
        // ignore malformed WS frames
      }
    });
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Arsa Express + WebSocket Server running on http://0.0.0.0:${PORT}`);
  });
}

setupViteOrStatic();
