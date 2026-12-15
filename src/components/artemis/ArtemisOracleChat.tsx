import React, { useState, useRef } from 'react';
import { useArsa } from '../../context/ArsaContext';
import { ArtemisChatMessage, ArtemisToolExecution, ArtemisScoringEngine, ArtemisEvidentialAnalysis } from '../../types';
import { soundEffects } from '../../utils/audioEffects';
import {
  Send,
  Sparkles,
  RefreshCw,
  Image as ImageIcon,
  CheckCircle2,
  Sliders,
  ChevronDown,
  ChevronUp,
  Award,
  Zap,
  Info,
  Layers,
  HelpCircle,
  Eye,
  X
} from 'lucide-react';

export const ArtemisOracleChat: React.FC = () => {
  const { currentUser, posts } = useArsa();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [messages, setMessages] = useState<ArtemisChatMessage[]>([
    {
      id: 'msg_init',
      sender: 'artemis',
      text: `Greetings, ${currentUser?.displayName || 'artisan of the moonlit realm'}. I am Artemis Ultra, divine master of creative intelligence on Arsa.\n\nMy reasoning engine coordinates real-time contrast calculations, Golden Ratio proportions, 11-part prompt synthesizers, and classical studio principles. Upload a sketch or ask me any question about lighting, anatomy, or composition.`,
      timestamp: 'Just now',
      conclusions: [
        'Multimodal vision & diagnostic mathematical tools active.',
        'Zero private chain-of-thought exposure; concise conclusions rendered.'
      ],
      assumptions: [
        'Creator seeking rigorous, non-cliché studio guidance.'
      ],
      recommendations: [
        'Upload your active canvas or sketch for a 2-layer empirical evaluation.',
        'Use the quick prompts below to inspect proportions or classical techniques.'
      ],
      suggestedPrompts: [
        'Calculate contrast ratio between #F59E0B and #0B1021',
        'Calculate Golden Ratio subdivisions for 1920x1080 canvas',
        'Explain Chiaroscuro lighting vs Sfumato edge softening',
        'Synthesize an 11-part concept prompt for a nocturnal celestial huntress',
      ],
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});

  const toggleToolExpanded = (toolId: string) => {
    setExpandedTools(prev => ({ ...prev, [toolId]: !prev[toolId] }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachedImage(reader.result);
        soundEffects.playTap(1.2);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const text = (customPrompt || inputValue).trim();
    if ((!text && !attachedImage) || isSending) return;

    soundEffects.playTap(1.1);
    const userMsg: ArtemisChatMessage = {
      id: 'usr_' + Date.now(),
      sender: 'user',
      text: text || 'Analyze this attached artwork study',
      imageUrl: attachedImage || undefined,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    const imageToSend = attachedImage;
    setInputValue('');
    setAttachedImage(null);
    setIsSending(true);

    try {
      const response = await fetch('/api/artemis/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          imageUrl: imageToSend || undefined,
          userId: currentUser?.uid || 'user_1',
          artistLevel: currentUser?.role === 'expert' ? 'Master' : 'Artisan',
          audienceLevel: 'pro',
        }),
      });

      const data = await response.json();
      soundEffects.playArtemisHarp();

      const orch = data.orchestratorResult;
      const artemisReply: ArtemisChatMessage = {
        id: orch?.id || 'art_' + Date.now(),
        sender: 'artemis',
        text: orch?.text || data.text || 'By the sacred silver bow, let your strokes remain bold and true. Master value separation before intricate details.',
        timestamp: orch?.timestamp || 'Just now',
        toolExecutions: orch?.toolsExecuted || [],
        conclusions: orch?.conclusions || [],
        assumptions: orch?.assumptions || [],
        recommendations: orch?.recommendations || [],
        scoringEngine: orch?.scoringEngine,
        evidentialBreakdown: orch?.evidentialBreakdown,
        suggestedPrompts: orch?.suggestedPrompts || [
          'How do I balance high-contrast lighting?',
          'Calculate Golden Ratio subdivisions for 1200px',
          'Explain Sfumato edge softening principles',
        ],
      };

      setMessages((prev) => [...prev, artemisReply]);
    } catch (err) {
      console.error('Artemis Orchestration error:', err);
      soundEffects.playTrash();
      setMessages((prev) => [
        ...prev,
        {
          id: 'err_' + Date.now(),
          sender: 'artemis',
          text: 'Trust the silver moonlight. Ensure your high-contrast focal point leads the viewer\'s eye directly across the diagonal axis.',
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="rounded-3xl bg-slate-950/70 border border-purple-500/25 p-5 sm:p-6 shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-purple-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-amber-300 text-lg shadow-inner">
            🏹
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>Artemis Ultra Creative Orchestrator</span>
              <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-400/30 px-2 py-0.5 rounded-full font-bold">
                Multimodal Active
              </span>
            </h3>
            <p className="text-xs text-purple-200/80">
              Autonomous reasoning, WCAG contrast calculation, Golden Ratio geometry, and evidential vision critique.
            </p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="space-y-5 max-h-[520px] overflow-y-auto pr-2">
        {messages.map((msg) => {
          const isArtemis = msg.sender === 'artemis';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isArtemis ? 'items-start' : 'items-end'}`}
            >
              <div
                className={`p-4 sm:p-5 rounded-3xl max-w-[92%] sm:max-w-[85%] space-y-3 text-xs leading-relaxed shadow-lg ${
                  isArtemis
                    ? 'bg-gradient-to-r from-[#101838] to-[#17224d] border border-indigo-500/30 text-purple-100 rounded-tl-sm'
                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-tr-sm'
                }`}
              >
                {/* Header */}
                {isArtemis && (
                  <div className="flex items-center justify-between pb-2 border-b border-purple-500/20">
                    <div className="flex items-center gap-2 font-bold text-amber-300 text-[11px] uppercase tracking-wider">
                      <span>🏹 Artemis Ultra</span>
                      <span className="text-[9px] bg-amber-400/10 text-amber-300 px-1.5 py-0.5 rounded border border-amber-400/30">Verified</span>
                    </div>
                    <span className="text-slate-400 font-normal text-[10px]">
                      {msg.timestamp}
                    </span>
                  </div>
                )}

                {/* Attached Image if user submitted */}
                {msg.imageUrl && (
                  <div className="rounded-2xl overflow-hidden border border-purple-400/30 max-h-48 max-w-xs">
                    <img src={msg.imageUrl} alt="Attached artwork" className="w-full h-full object-cover" />
                  </div>
                )}

                {/* Executed Tools Drawer */}
                {isArtemis && msg.toolExecutions && msg.toolExecutions.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] font-bold text-indigo-300 flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>Executed Diagnostic Tools ({msg.toolExecutions.length})</span>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {msg.toolExecutions.map((tool) => {
                        const isExpanded = Boolean(expandedTools[tool.id]);
                        return (
                          <div key={tool.id} className="rounded-xl bg-slate-950/60 border border-purple-500/20 text-[11px] overflow-hidden">
                            <button
                              type="button"
                              onClick={() => toggleToolExpanded(tool.id)}
                              className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-purple-900/20 transition-colors"
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                <span className="font-semibold text-purple-200">{tool.displayName}</span>
                              </div>
                              <div className="flex items-center gap-1 text-slate-400">
                                <span className="text-[9px] truncate max-w-[140px] sm:max-w-[220px] text-slate-400">{tool.summary}</span>
                                {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                              </div>
                            </button>
                            {isExpanded && (
                              <div className="p-3 border-t border-purple-500/20 bg-slate-900/80 text-[10px] font-mono text-purple-200 space-y-1">
                                <p className="text-amber-300 font-sans font-semibold">{tool.summary}</p>
                                <pre className="p-2 rounded bg-black/40 overflow-x-auto whitespace-pre-wrap">{JSON.stringify(tool.result, null, 2)}</pre>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Main Text Content */}
                <div className="whitespace-pre-wrap text-[13px] leading-relaxed">{msg.text}</div>

                {/* Evidential Vision Breakdown */}
                {isArtemis && msg.evidentialBreakdown && (
                  <div className="rounded-2xl bg-slate-950/70 border border-purple-500/25 p-3 space-y-2 mt-2">
                    <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5 border-b border-purple-500/20 pb-1.5">
                      <Eye className="w-3.5 h-3.5 text-amber-400" />
                      <span>Evidential Vision Breakdown (Observed vs Inferred)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div className="space-y-1">
                        <span className="font-bold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Layer 1: Observed (Pixel Truth)
                        </span>
                        <ul className="list-disc list-inside text-slate-300 space-y-0.5 text-[10px]">
                          {msg.evidentialBreakdown.observed?.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-1">
                        <span className="font-bold text-amber-300 flex items-center gap-1">
                          <Info className="w-3 h-3" /> Layer 2: Inferred Intent
                        </span>
                        <ul className="list-disc list-inside text-slate-300 space-y-0.5 text-[10px]">
                          {msg.evidentialBreakdown.inferred?.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* 100-Point Qualitative Scoring Engine Card */}
                {isArtemis && msg.scoringEngine && (
                  <div className="rounded-2xl bg-gradient-to-br from-purple-950/60 to-slate-950/80 border border-amber-500/30 p-3.5 space-y-2.5 mt-2">
                    <div className="flex items-center justify-between border-b border-purple-500/20 pb-2">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-amber-400" />
                        <span className="font-bold text-white text-xs">Artemis Studio Mastery Score</span>
                      </div>
                      <div className="text-sm font-extrabold text-amber-300 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/30">
                        {msg.scoringEngine.overallScore} / 100
                      </div>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center">
                      {[
                        { label: 'Comp', val: msg.scoringEngine.composition },
                        { label: 'Tech', val: msg.scoringEngine.technique },
                        { label: 'Color', val: msg.scoringEngine.color },
                        { label: 'Light', val: msg.scoringEngine.lighting },
                        { label: 'Orig', val: msg.scoringEngine.originality },
                        { label: 'Pres', val: msg.scoringEngine.presentation },
                      ].map((item, i) => (
                        <div key={i} className="p-1.5 rounded-lg bg-slate-900/80 border border-purple-500/20">
                          <span className="block text-[9px] text-purple-300">{item.label}</span>
                          <span className="text-xs font-bold text-amber-300">{item.val}/10</span>
                        </div>
                      ))}
                    </div>

                    <div className="text-[11px] text-purple-200/90 pt-1 space-y-1">
                      <p><strong className="text-emerald-400">Strongest:</strong> {msg.scoringEngine.strongestAspect}</p>
                      <p><strong className="text-amber-400">Growth Focus:</strong> {msg.scoringEngine.weakestAspect}</p>
                    </div>
                  </div>
                )}

                {/* Conclusions, Assumptions & Recommendations */}
                {isArtemis && (msg.conclusions?.length || msg.recommendations?.length) ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-purple-500/20 text-[11px]">
                    {msg.conclusions && msg.conclusions.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-slate-950/50 border border-purple-500/20 space-y-1">
                        <span className="font-bold text-indigo-300 flex items-center gap-1 text-[10px] uppercase">
                          <CheckCircle2 className="w-3 h-3 text-indigo-400" /> Key Conclusions
                        </span>
                        <ul className="list-disc list-inside text-slate-300 space-y-0.5 text-[10px]">
                          {msg.conclusions.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-slate-950/50 border border-purple-500/20 space-y-1">
                        <span className="font-bold text-amber-300 flex items-center gap-1 text-[10px] uppercase">
                          <Sparkles className="w-3 h-3 text-amber-400" /> Recommendations
                        </span>
                        <ul className="list-disc list-inside text-slate-300 space-y-0.5 text-[10px]">
                          {msg.recommendations.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              {/* Suggested Prompts */}
              {isArtemis && msg.suggestedPrompts && msg.suggestedPrompts.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2 pl-2">
                  {msg.suggestedPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendMessage(prompt)}
                      className="px-2.5 py-1 rounded-xl bg-purple-950/40 hover:bg-purple-900/60 text-purple-200 text-[11px] border border-purple-500/20 hover:border-purple-400/40 transition-all flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      <span>{prompt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-purple-300 animate-pulse pl-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
            <span>Artemis is attuning reasoning & executing tools...</span>
          </div>
        )}
      </div>

      {/* Image Preview if attached */}
      {attachedImage && (
        <div className="relative inline-block border border-purple-400/40 rounded-2xl overflow-hidden p-1 bg-purple-950/50">
          <img src={attachedImage} alt="Attachment preview" className="w-16 h-16 object-cover rounded-xl" />
          <button
            type="button"
            onClick={() => setAttachedImage(null)}
            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-500"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-2 pt-2 border-t border-purple-500/20"
      >
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          className="hidden"
          onChange={handleImageSelect}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-3 rounded-2xl bg-purple-950/60 hover:bg-purple-900/60 border border-purple-500/30 text-purple-200 hover:text-amber-300 transition-all"
          title="Attach artwork for multimodal analysis"
        >
          <ImageIcon className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask Artemis or request tool calculations (e.g. 'contrast #ffffff and #121212', 'Golden ratio 1920')..."
          className="flex-1 px-4 py-3 rounded-2xl bg-slate-900/90 border border-purple-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
        />
        <button
          type="submit"
          disabled={(!inputValue.trim() && !attachedImage) || isSending}
          className="p-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-purple-950 transition-all"
          title="Send consultation query"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
