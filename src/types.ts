export type Role = 'user' | 'creator' | 'expert' | 'staff' | 'admin';

export type PrimaryRole = 'USER' | 'STAFF' | 'ADMIN';

export type StaffPermission =
  | 'CONTENT_MODERATION'
  | 'USER_REPORTS'
  | 'MARKETPLACE_REVIEW'
  | 'CHALLENGE_MANAGEMENT'
  | 'COMMUNITY_MODERATION'
  | 'ACCOUNT_RESTRICTION';

export interface StaffAccount {
  id: string;
  userId: string;
  username: string;
  email: string;
  displayName: string;
  role: 'staff';
  permissions: StaffPermission[];
  isActive: boolean;
  twoFactorEnabled: boolean;
  twoFactorEnrolledAt?: string;
  lastLoginAt?: string;
  createdBy: string;
  createdAt: string;
  failedLoginAttempts?: number;
  lockedUntil?: string;
}

export type AccountStatus = 'active' | 'suspended' | 'warned' | 'banned';

export interface User {
  uid: string;
  username: string;
  displayName: string;
  email: string;
  bio: string;
  avatarUrl: string;
  bannerUrl?: string;
  isExpert: boolean;
  expertSpecialty?: string;
  expertYearsExp?: number;
  expertRating?: number;
  expertReviewCount?: number;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  likesCount: number;
  role: Role;
  status?: AccountStatus;
  suspendedReason?: string;
  suspendedAt?: string;
  twoFactorEnabled?: boolean;
  staffPermissions?: StaffPermission[];
  website?: string;
  verifiedCreator?: boolean;
  verifiedBadgeAt?: string;
  profileThemeId?: string;
  joinedAt: string;
}

export type ArtworkCategory =
  | 'Digital Art'
  | 'Traditional Art'
  | 'Illustration'
  | 'Graphic Design'
  | 'Typography'
  | 'Calligraphy'
  | 'Photography'
  | 'Character Design'
  | 'Concept Art'
  | 'Posters'
  | 'Logos'
  | 'Branding'
  | 'UI/UX'
  | 'Thumbnails'
  | 'PFP'
  | 'Pixel Art'
  | '3D Art'
  | 'Animation'
  | 'Painting'
  | 'Drawing'
  | 'Story'
  | 'Fine Art'
  | 'Other';

export type CalligraphySubcategory =
  | 'Modern'
  | 'Brush'
  | 'Gothic'
  | 'Copperplate'
  | 'Blackletter'
  | 'Arabic'
  | 'Devanagari'
  | 'Latin'
  | 'Experimental'
  | 'Traditional';

export type MoonPhaseAesthetic = 'new' | 'crescent' | 'full' | 'eclipse';

export type MoonPhaseFilter = 'all' | MoonPhaseAesthetic;

export interface Post {
  id: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatar: string;
  authorIsExpert?: boolean;
  title: string;
  description: string;
  category: ArtworkCategory;
  calligraphySubcategory?: CalligraphySubcategory;
  moonPhase?: MoonPhaseAesthetic;
  tags: string[];
  imageUrl: string;
  likesCount: number;
  commentsCount: number;
  savesCount: number;
  isFeedbackRequested: boolean;
  feedbackAspects?: string[];
  feedbackQuestion?: string;
  isExpertReviewed: boolean;
  avgExpertRating?: number;
  isForSale?: boolean;
  priceInCoins?: number;
  salesCount?: number;
  highResUrl?: string;
  commercialLicense?: boolean;
  createdAt: string;
}

export interface ArtBook {
  id: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatar: string;
  title: string;
  description: string;
  coverUrl: string;
  category: ArtworkCategory;
  tags: string[];
  pagesCount: number;
  likesCount: number;
  savesCount: number;
  commentsCount: number;
  isPublished: boolean;
  createdAt: string;
  pages?: BookPage[];
}

export interface BookPage {
  id: string;
  bookId: string;
  pageIndex: number;
  imageUrl: string;
  title?: string;
  caption?: string;
}

export interface Comment {
  id: string;
  targetId: string;
  targetType: 'post' | 'book';
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatar: string;
  content: string;
  likesCount: number;
  parentCommentId?: string;
  replies?: Comment[];
  createdAt: string;
}

export interface FeedbackAspectScore {
  aspectName: string;
  rating: number; // 1-5
  notes?: string;
}

export interface ExpertReview {
  id: string;
  postId: string;
  expertId: string;
  expertName: string;
  expertAvatar: string;
  expertSpecialty: string;
  rating: number; // 1.0 to 5.0
  aspectScores?: FeedbackAspectScore[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  overallFeedback: string;
  createdAt: string;
}

export interface FeedbackRequest {
  id: string;
  postId: string;
  postTitle: string;
  postImageUrl: string;
  requesterId: string;
  requesterUsername: string;
  requesterAvatar: string;
  question: string;
  aspects: string[];
  isResolved: boolean;
  createdAt: string;
}

export type NotificationType =
  | 'like'
  | 'comment'
  | 'reply'
  | 'follow'
  | 'expert_review'
  | 'feedback_request'
  | 'new_post'
  | 'saved_search'
  | 'message'
  | 'system';

export interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string;
  actorUsername: string;
  actorAvatar: string;
  type: NotificationType;
  targetId: string;
  title?: string;
  targetTitle?: string;
  targetType?: 'post' | 'book' | 'user' | 'thread' | 'search';
  message: string;
  isRead: boolean;
  createdAt: string;
}

export type ReportReason =
  | 'Harassment'
  | 'Spam'
  | 'Copyright concern'
  | 'Inappropriate content'
  | 'Scam/fraud'
  | 'Other'
  | 'NSFW'
  | 'Hate';

export type ReportStatus = 'PENDING' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';

export interface Report {
  id: string;
  reporterId: string;
  reporterUsername: string;
  targetId: string;
  targetType: 'post' | 'comment' | 'user' | 'marketplace';
  targetTitle?: string;
  targetPreviewUrl?: string;
  targetAuthorUsername?: string;
  reason: ReportReason;
  details?: string;
  status: ReportStatus;
  resolutionDetails?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  moderationActionTaken?: 'none' | 'warned' | 'content_hidden' | 'content_deleted' | 'account_suspended';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: 'ADMIN' | 'STAFF' | 'USER';
  action: string;
  targetType: 'user' | 'staff' | 'post' | 'comment' | 'marketplace' | 'challenge' | 'settings' | 'report';
  targetId: string;
  targetName?: string;
  details: string;
  result: 'SUCCESS' | 'DENIED' | 'FAILED';
  timestamp: string;
  ipAddress?: string;
}

export interface PlatformSettings {
  maintenanceMode: boolean;
  require2faForStaff: boolean;
  require2faForAdmin: boolean;
  allowPublicRegistration: boolean;
  defaultMarketplaceFeePercent: number;
  artemisReviewStrictness: 'balanced' | 'rigorous' | 'permissive';
  maxDailyReportsPerUser: number;
  activeChallengeId?: string;
}

export interface MarketplaceModerationItem {
  id: string;
  postId: string;
  title: string;
  artistUsername: string;
  artistUid: string;
  priceInCoins: number;
  imageUrl: string;
  category: ArtworkCategory;
  moderationStatus: 'APPROVED' | 'PENDING_REVIEW' | 'REJECTED' | 'HIDDEN';
  rejectionReason?: string;
  flagCount: number;
  listedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export type NavTab =
  | 'home'
  | 'explore'
  | 'leaderboard'
  | 'critique_rooms'
  | 'growth_journey'
  | 'community'
  | 'rewards'
  | 'create'
  | 'profile'
  | 'messages'
  | 'settings'
  | 'saved'
  | 'saved_searches'
  | 'teams'
  | 'help'
  | 'legal'
  | 'calligraphy'
  | 'books'
  | 'experts'
  | 'notifications'
  | 'admin'
  | 'staff'
  | 'android_code'
  | 'artemis';

// ==========================================
// LEADERBOARD TYPES
// ==========================================

export type LeaderboardCategory = 'xp' | 'coins' | 'critiques' | 'streaks';
export type LeaderboardTimeframe = 'all' | 'season' | 'cycle';

export interface LeaderboardEntry {
  id: string;
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  level: number;
  levelTitle: string;
  badge: string;
  verifiedCreator: boolean;
  score: number;
  scoreLabel: string;
  subMetric: string;
  royalRank: string;
  trend?: 'up' | 'down' | 'same';
  specialty?: string;
  critiqueCount?: number;
  streakDays?: number;
}

// ==========================================
// 1. ARTIST LEVELS & XP TYPES
// ==========================================

export interface ArtistLevel {
  level: number;
  title: string;
  minXp: number;
  maxXp: number;
  icon: string;
  badgeColor: string;
  description?: string;
  perks: string[];
}

export interface XpActivity {
  id: string;
  action: string;
  xpGained: number;
  timestamp: string;
  targetTitle?: string;
  icon?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  currentProgress: number;
  maxProgress: number;
  xpReward: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'celestial';
}

// ==========================================
// 2. CRITIQUE ROOMS TYPES
// ==========================================

export type CritiqueAspect =
  | 'Composition'
  | 'Color'
  | 'Lighting'
  | 'Anatomy'
  | 'Typography'
  | 'Perspective'
  | 'Character design'
  | 'Background'
  | 'Overall impression'
  | 'Style & Mood'
  | 'Brushwork'
  | 'Storytelling'
  | 'Other';

export interface CritiqueReply {
  id: string;
  critiqueId: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatar: string;
  isArtistResponse?: boolean;
  content: string;
  createdAt: string;
}

export interface StructuredCritique {
  id: string;
  critiqueRequestId: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatar: string;
  authorLevel?: number;
  authorLevelTitle?: string;
  whatWorks: string;
  whatCouldImprove: string;
  suggestion: string;
  aspectRatings?: Record<string, number>;
  helpfulVotes: number;
  helpfulUserIds: string[];
  isArtemisReview?: boolean;
  artemisAspectScores?: { aspect: string; score: number; verdict: string }[];
  artemisNextStep?: string;
  replies?: CritiqueReply[];
  createdAt: string;
}

export interface CritiqueRequest {
  id: string;
  postId?: string;
  title: string;
  description: string;
  imageUrl: string;
  category: ArtworkCategory;
  artistId: string;
  artistUsername: string;
  artistDisplayName: string;
  artistAvatar: string;
  artistLevel?: number;
  artistLevelTitle?: string;
  feedbackAspects: CritiqueAspect[];
  specificQuestions: string;
  status: 'open' | 'reviewed' | 'resolved';
  critiquesCount: number;
  artemisReviewed: boolean;
  createdAt: string;
}

// ==========================================
// 3. ARSA GROWTH JOURNEY TYPES
// ==========================================

export interface GrowthMilestone {
  id: string;
  date: string;
  monthLabel: string;
  artworkId: string;
  artworkTitle: string;
  artworkImageUrl: string;
  category: ArtworkCategory;
  artistLevelAtTime: number;
  artistLevelTitleAtTime: string;
  xpEarnedAtMilestone: number;
  feedbackSummary: string;
  artemisInsight: string;
  keyImprovements: string[];
  aspectScores?: { aspect: string; score: number }[];
}

export interface GrowthIndicator {
  name: string;
  change: string;
  positive: boolean;
  note: string;
}

export interface GrowthComparison {
  id?: string;
  aspectName?: string;
  timeframeLabel?: string;
  beforeTitle?: string;
  beforeDate?: string;
  beforeImageUrl?: string;
  afterTitle?: string;
  afterDate?: string;
  afterImageUrl?: string;
  artemisInsight?: string;
  keyDifferences?: string[];
  olderArtwork?: {
    id: string;
    title: string;
    imageUrl: string;
    date: string;
    level: string;
  };
  newerArtwork?: {
    id: string;
    title: string;
    imageUrl: string;
    date: string;
    level: string;
  };
  growthIndicators?: GrowthIndicator[];
}

export interface ArtistGrowthSummary {
  strongestImprovement: string;
  mostConsistentStrength: string;
  currentFocus: string;
  recommendedNextStep: string;
  artemisGrowthSynthesis: string;
}

// ==========================================
// 4. ADVANCED IMAGE-SPECIFIC ARTEMIS TYPES & ULTRA UPGRADE
// ==========================================

export type ArtemisAnalysisMode =
  | 'quick'       // Short summary of core strengths & adjustments
  | 'deep'        // Comprehensive breakdown of every relevant visual dimension
  | 'technical'   // Focus on technical execution, lighting physics, perspective, anatomy/typography
  | 'creative'    // Focus on visual storytelling, mood, originality, emotional resonance
  | 'portfolio'   // Multi-artwork comparative growth review
  | 'beginner'    // Friendly foundational coaching for emerging artists
  | 'pro'         // High-level master critique for working professionals
  | 'composition' // Dedicated harmonic grid & focal point coaching
  | 'color'       // Chromatic harmony, gamut mapping, and lighting temperature
  | 'character'   // Anatomy, gesture, silhouette, and character turnaround
  | 'calligraphy' // Stroke velocity, baseline slant, kerning, and ink consistency
  | 'design'      // Graphic hierarchy, brand cohesion, visual balance
  | 'thumbnail'   // Small-scale readability, silhouette clarity, high contrast
  | 'typography'; // Font pairing, kerning, tracking, and textual hierarchy

export type ArtemisAudienceLevel = 'beginner' | 'intermediate' | 'pro';

// Evidential Analysis Separation (Section 6 of Artemis Ultra)
export interface ArtemisEvidentialAnalysis {
  observed: string[];   // Clearly visible pixel and structure information
  inferred: string[];   // Reasonable conclusions based on visible information
  uncertain: string[];  // Information that cannot be confidently determined
}

// Consistent Artwork Scoring Engine (Section 7 of Artemis Ultra)
export interface ArtemisScoringEngine {
  overallScore: number;       // 0-100
  composition: number;        // 1-10
  technique: number;          // 1-10
  color: number;              // 1-10
  lighting: number;           // 1-10
  originality: number;        // 1-10
  presentation: number;       // 1-10
  strongestAspect: string;
  weakestAspect: string;
  topImprovements: string[];  // Top 3 actionable adjustments
  practiceExercise: string;
  recommendedNextProject: string;
}

// 11-Part Image Generation Formula (Section 8 of Artemis Ultra)
// SUBJECT + COMPOSITION + VIEWPOINT + POSE + ENVIRONMENT + LIGHTING + MATERIALS + COLORS + STYLE + DETAIL + MOOD
export interface ArtemisPromptFormula {
  id?: string;
  subject: string;
  composition: string;
  viewpoint: string;
  pose: string;
  environment: string;
  lighting: string;
  materials: string;
  colors: string;
  style: string;
  detail: string;
  mood: string;
  negativePrompt?: string;
  aspectRatio?: string;
  fullPrompt: string;
  tags?: string[];
  createdAt?: string;
}

// Modular Tool Execution (Section 9 of Artemis Ultra)
export interface ArtemisToolExecution {
  id: string;
  toolName: 'analyze_artwork' | 'calculate_contrast' | 'calculate_golden_ratio' | 'synthesize_prompt' | 'retrieve_user_context' | 'generate_practice_plan' | 'generate_sketch_overlay' | 'art_history_lookup';
  displayName: string;
  args: Record<string, any>;
  result: Record<string, any>;
  status: 'success' | 'failed';
  summary: string;
  timestamp: string;
}

// Privacy-Conscious Persistent Memory (Section 10 of Artemis Ultra)
export interface ArtemisMemoryProfile {
  creativeInterests: string[];
  preferredCategories: ArtworkCategory[];
  preferredMediums: string[];
  recurringStrengths: string[];
  recurringWeaknesses: string[];
  activePracticeGoals: string[];
  completedExercisesCount: number;
  savedPrompts: ArtemisPromptFormula[];
  lastEvaluatedAt?: string;
  skillLevelEstimate: 'beginner' | 'intermediate' | 'pro';
}

export type ArtemisSketchMode =
  | 'gesture'       // Pose, movement flow, major dynamic axes
  | 'construction'  // Basic bounding shapes, perspective boxes, vanishing planes
  | 'line_art'      // Clean contours and structural landmarks
  | 'value'         // Chiaroscuro masses, key shadow blocks & specular points
  | 'composition';  // Golden spiral, rule of thirds, light vector, exit flow

export interface ArtemisPracticeDay {
  dayNumber: number;
  title: string;
  objective: string;
  exercise: string;
  timeMinutes: number;
  criteria: string[];
  completed?: boolean;
}

export interface ArtemisPracticePlan {
  id: string;
  title: string;
  focusSkill: string;
  durationDays: number;
  overview: string;
  targetOutcome: string;
  days: ArtemisPracticeDay[];
  createdAt: string;
}

export interface ArtemisSocraticDiagnosis {
  id: string;
  question: string;
  focusAspect: string;
  hint: string;
  options: string[];
  correctOptionIndex: number;
  masterExplanation: string;
  learningTakeaway: string;
  xpReward: number;
}

export interface ArtemisMarketplaceAssistantData {
  suggestedTitles: string[];
  evocativeDescription: string;
  seoTags: string[];
  recommendedCategory: ArtworkCategory;
  recommendedSubcategory?: string;
  estimatedCoinRange: { min: number; max: number; rationale: string };
  thumbnailOptimizationNotes: string;
  presentationTips: string[];
}

export interface ArtemisCreativeConcept {
  conceptTitle: string;
  tagline: string;
  visualDescription: string;
  recommendedPalette: { name: string; hex: string }[];
  compositionArchetype: string;
  lightingScheme: string;
  storyHook: string;
}

export interface ArtistIntention {
  intendedAchievement?: string; // "What were you trying to achieve with this artwork?"
  feedbackFocus?: string;       // "What kind of feedback do you want?"
  targetAudience?: string;      // "Who is this artwork for?"
}

export interface ArtemisDetectedElements {
  artworkType: string;
  identifiedSubjects: string[];
  colorPaletteNames: string[];
  lightingSources: string[];
  isHumanOrCreaturePresent: boolean;
  isTextOrTypographyPresent: boolean;
  isArchitecturalOrLandscape: boolean;
  isAbstractOrNonObjective: boolean;
  focalZone: string;
  detectedMediumStyle: string;
}

export type ArtemisAssessmentRating = 'Masterful' | 'Excellent' | 'Strong' | 'Developing' | 'Foundational';

export interface ArtemisAssessmentScore {
  category: string;
  ratingLabel: ArtemisAssessmentRating;
  numericEquivalent: number; // 1.0 - 5.0
  visibleReasoning: string;  // Explicitly referencing visible parts of the image
  actionableAdjustment: string;
}

export interface ArtemisObservationVsIntention {
  whatArtemisObserves: string[];
  whatArtistIntended: string;
  alignmentAssessment: string;
  bridgeTheGapSuggestions: string[];
}

export interface ArtemisFocalPoint {
  x: number; // 0 - 100%
  y: number; // 0 - 100%
  label: string;
}

export interface ArtemisCorrectiveLine {
  from: [number, number]; // [x%, y%]
  to: [number, number];   // [x%, y%]
  label: string;
  strokeType: 'flow' | 'structure' | 'value' | 'anatomy';
}

export interface ArtemisRoughSketchData {
  guideTitle: string;
  sketchMode: ArtemisSketchMode;
  compositionRule: string;
  focalPoints: ArtemisFocalPoint[];
  lightSource: { x: number; y: number; direction: string };
  correctiveLines: ArtemisCorrectiveLine[];
  valueAdvice: string;
  anatomyNotes?: string;
  typographyNotes?: string;
  svgOverlayCode?: string;
  sketchLayers?: {
    gestureSvg?: string;
    constructionSvg?: string;
    lineArtSvg?: string;
    valueSvg?: string;
    compositionSvg?: string;
  };
  generatedSketchUrl?: string;
}

export interface ArtemisCommunityCompilation {
  totalCommentsAnalyzed: number;
  consensusPraise: string[];
  consensusCritiques: string[];
  masterTakeaways: string[];
  sentimentScore: number; // 0 - 100
}

export interface ArtemisPersonalizedMemory {
  previousArtworksCount: number;
  longitudinalObservation: string;
  recurrentStrengthsIdentified: string[];
  tailoredCreativeChallenge: string;
}

export interface ArtemisAnalysis {
  id: string;
  postId?: string;
  artworkTitle: string;
  artistName: string;
  category?: string;
  imageUrl?: string;
  analysisMode: ArtemisAnalysisMode;
  audienceLevel?: ArtemisAudienceLevel;
  
  // 1. Visible Evidence & Relevant Factor Detection
  detectedElements?: ArtemisDetectedElements;
  visibleElements?: {
    mediumDetected?: string;
    focalArea?: string;
    lightingDirection?: string;
    mood?: string;
    colorPalette?: string[];
  };
  
  // 2. Image-Specific Artemis Assessment Rubric
  goddessRating: number; // e.g. 4.85
  goddessTitle?: string;  // e.g. "Silver Huntress Laureate Assessment"
  assessmentScores?: ArtemisAssessmentScore[] | any[];
  
  // 3. Observation vs Artist Intention
  observationVsIntention?: ArtemisObservationVsIntention;
  discrepancyAudit?: {
    intendedGoal?: string;
    observedReality?: string;
    bridgeTheGapAdvice?: string;
  };
  
  // 4. Core Strengths & Corrective Insights
  divineStrengths: string[];
  arrowCritiques: string[];
  
  // 5. Rough Structural Reference Sketch Data (Multi-Mode)
  roughSketchData?: ArtemisRoughSketchData;
  svgOverlayCode?: string;
  
  // 6. Community Feedback Synthesis
  compiledCommunityFeedback?: ArtemisCommunityCompilation;
  
  // 7. Personalized Memory & Longitudinal Context
  personalizedMemory?: ArtemisPersonalizedMemory;
  
  // 8. Oracle Guidance
  oracleGuidance?: string;

  // 9. Ultra Evidential Separation & Scoring Engine
  evidentialBreakdown?: ArtemisEvidentialAnalysis;
  scoringEngine?: ArtemisScoringEngine;

  analyzedAt: string;
  createdAt?: string;
}

export interface ArtemisMultiImageComparison {
  id: string;
  artworkIds?: string[];
  artworkTitles: string[];
  artworkImageUrls?: string[];
  growthTrajectoryScore?: number;
  styleConsistencyRating?: string;
  recurringStrengths: string[];
  recurringWeaknesses: string[];
  styleConsistencyAnalysis?: string;
  technicalImprovementTrend?: string;
  colorUsageEvolution?: string;
  compositionEvolution?: string;
  paletteEvolution?: string;
  recommendedPracticeAreas?: string[];
  recommendedStudies?: string[];
  growthSynthesis?: string;
  synthesisSummary?: string;
  createdAt: string;
}

export interface ArtemisOrchestratorResult {
  id: string;
  text: string;
  sender: 'artemis';
  timestamp: string;
  intent: string;
  toolsExecuted: ArtemisToolExecution[];
  conclusions: string[];
  assumptions: string[];
  recommendations: string[];
  qualityChecksPassed: boolean;
  suggestedPrompts: string[];
  scoringEngine?: ArtemisScoringEngine;
  evidentialBreakdown?: ArtemisEvidentialAnalysis;
  roughSketchData?: ArtemisRoughSketchData;
  memoryUpdates?: Partial<ArtemisMemoryProfile>;
}

export interface ArtemisChatMessage {
  id: string;
  sender: 'user' | 'artemis';
  text: string;
  timestamp: string;
  aspectPills?: string[];
  suggestedPrompts?: string[];
  actionType?: 'critique' | 'sketch' | 'compile' | 'mentor' | 'tool_call';
  toolExecutions?: ArtemisToolExecution[];
  orchestratorResult?: ArtemisOrchestratorResult;
  conclusions?: string[];
  assumptions?: string[];
  recommendations?: string[];
  qualityChecksPassed?: boolean;
  adaptiveLevel?: ArtemisAudienceLevel;
  imageUrl?: string;
  scoringEngine?: ArtemisScoringEngine;
  evidentialBreakdown?: ArtemisEvidentialAnalysis;
}

// ==========================================
// 5. USER PRIVACY & MULTI-ACCOUNT ISOLATION
// ==========================================

export interface UserPrivacySettings {
  isPublic: boolean;
  allowAiAnalysis: boolean;
  allowSketchReference: boolean;
  showLevelBadge: boolean;
  emailDigests: boolean;
  profileVisibility?: 'public' | 'followers_only' | 'private';
  allowAiTraining?: boolean;
  saveArtemisHistory?: boolean;
}

export interface StoredUserAccount {
  user: User;
  passwordHash: string;
  privacySettings: UserPrivacySettings;
  savedPostIds: string[];
  savedBookIds: string[];
  likedPostIds: string[];
  likedBookIds: string[];
  followingUserIds: string[];
  artemisHistory: ArtemisAnalysis[];
  artemisMemory?: ArtemisMemoryProfile;
  userXp: number;
  achievements: Achievement[];
  xpActivities: XpActivity[];
  growthMilestones: GrowthMilestone[];
  artistGrowthSummary: ArtistGrowthSummary;
  coinsBalance: number;
  transactions: CoinTransaction[];
  claimedRewards: ClaimedReward[];
}

export type FeedFilter = 'latest' | 'trending' | 'following' | 'marketplace';

export interface TopArtist {
  id: string;
  name: string;
  username: string;
  avatarUrl: string;
  specialty: string;
  followersCount: number;
  isExpert?: boolean;
}

export type TransactionType =
  | 'feedback_reward'
  | 'art_sale'
  | 'art_purchase'
  | 'coupon_redeem'
  | 'cash_redeem'
  | 'reward_redeem'
  | 'daily_bonus'
  | 'creator_tip';

export interface CoinTransaction {
  id: string;
  userId: string;
  amount: number;
  type: TransactionType;
  title: string;
  description: string;
  whyEarnedNote?: string;
  timestamp: string;
  referenceId?: string;
}

export interface RedeemReward {
  id: string;
  title: string;
  description: string;
  costInCoins: number;
  category: 'cash' | 'coupon' | 'giftcard' | 'badge';
  rewardValue: string;
  icon: string;
  partnerName?: string;
  codePrefix?: string;
  badgeColor?: string;
  isPopular?: boolean;
}

export interface ClaimedReward {
  id: string;
  rewardId: string;
  title: string;
  rewardValue: string;
  costInCoins: number;
  code: string;
  claimedAt: string;
  category: 'cash' | 'coupon' | 'giftcard' | 'badge';
  status: 'completed' | 'processing';
  upiId?: string;
  expiresAt?: string;
}

// ==========================================
// 6. PROFESSIONAL UPGRADE: THEMES, ADAPTIVE UX, MESSAGING, TEAMS, CREATOR & HELP
// ==========================================

export type BuiltInThemeId =
  | 'moonlight'
  | 'royal-night'
  | 'ivory-gallery'
  | 'rose-atelier'
  | 'forest-studio'
  | 'high-contrast';

export type ThemeId = BuiltInThemeId | string;
export type CornerStyle = 'sharp' | 'soft' | 'round';
export type FontPairId = 'royal-classic' | 'lunar-editorial' | 'modern-studio' | 'classic-atelier';
export type DensityMode = 'comfortable' | 'compact';
export type TextScale = 'sm' | 'md' | 'lg';
export type UserRoleFocus = 'artist' | 'collector' | 'learner';
export type AppLanguage = 'en' | 'hi';

export interface ThemeTokens {
  bgCanvas: string;
  bgDeep: string;
  bgElevated: string;
  surfaceCard: string;
  surfaceSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  borderSubtle: string;
  borderHover: string;
  accentPrimary: string;
  accentContrast: string;
  goldAccent: string;
  success: string;
  warning: string;
  danger: string;
  fontDisplay: string;
  fontBody: string;
  radiusCard: string;
  radiusControl: string;
  shadowCard: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  isCustom?: boolean;
  accentHex?: string;
  fontPairId?: FontPairId;
  cornerStyle?: CornerStyle;
  tokens: ThemeTokens;
}

export interface CustomThemeInput {
  name: string;
  baseMode: 'dark' | 'light';
  accentColor: string;
  fontPairId: FontPairId;
  cornerStyle: CornerStyle;
}

export interface AdaptivePreferences {
  density: DensityMode;
  textScale: TextScale;
  reduceMotion: boolean;
  soundEnabled: boolean;
  userRoleFocus: UserRoleFocus;
  interests: ArtworkCategory[];
  language: AppLanguage;
  matchDeviceTheme: boolean;
  selectedThemeId: ThemeId;
}

export interface OnboardingState {
  completedIntake: boolean;
  dismissedTips: string[];
  welcomeCoinsGranted?: boolean;
}

export interface SmartNotificationPreferences {
  quietHoursEnabled: boolean;
  quietStart: string; // HH:mm
  quietEnd: string;   // HH:mm
  enabledTypes: Record<NotificationType, boolean>;
}

export interface SavedSearchRule {
  id: string;
  userId: string;
  label: string;
  query: string;
  category: ArtworkCategory | 'All';
  moonPhase: MoonPhaseFilter;
  maxCoins?: number;
  alertsEnabled: boolean;
  createdAt: string;
  lastMatchedAt?: string;
}

export interface CreatorLinkItem {
  id: string;
  label: string;
  url: string;
}

export interface CreatorPageConfig {
  uid: string;
  customSlug: string;
  headline: string;
  pinnedPostId?: string;
  profileThemeId: ThemeId;
  hireMeEnabled: boolean;
  commissionStartingCoins: number;
  turnaroundDays: number;
  links: CreatorLinkItem[];
}

export interface CommissionRequest {
  id: string;
  creatorUid: string;
  clientUid: string;
  clientName: string;
  clientEmail: string;
  projectTitle: string;
  brief: string;
  budgetCoins: number;
  status: 'pending' | 'accepted' | 'completed';
  createdAt: string;
}

export interface VerifiedCreatorApplication {
  id: string;
  uid: string;
  username: string;
  portfolioUrl: string;
  socialHandle: string;
  statement: string;
  status: 'pending' | 'approved';
  submittedAt: string;
}

export type TeamMemberRole = 'Owner' | 'Admin' | 'Editor' | 'Contributor';

export interface StudioMember {
  uid: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  role: TeamMemberRole;
  joinedAt: string;
}

export interface StudioTeam {
  id: string;
  name: string;
  handle: string;
  tagline: string;
  accentThemeId: ThemeId;
  members: StudioMember[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  imageUrl?: string;
  readByIds: string[];
  createdAt: string;
  pendingSync?: boolean;
}

export interface ChatThread {
  id: string;
  title: string;
  isGroup: boolean;
  participantIds: string[];
  participantNames: Record<string, string>;
  participantAvatars: Record<string, string>;
  lastMessageAt: string;
  messages: ChatMessage[];
}

export interface HelpArticle {
  id: string;
  category: 'Getting Started' | 'Themes & Studio' | 'Marketplace & Coins' | 'Safety & Privacy' | 'Messaging & Teams';
  title: string;
  summary: string;
  steps: string[];
}

export type OfflineActionType = 'create_post' | 'submit_feedback' | 'send_message' | 'report_problem';

export interface OfflineQueuedAction {
  id: string;
  type: OfflineActionType;
  label: string;
  payload: any;
  createdAt: string;
}

export interface UndoToastItem {
  id: string;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
  variant?: 'info' | 'success' | 'warning' | 'danger';
  createdAt: number;
}

