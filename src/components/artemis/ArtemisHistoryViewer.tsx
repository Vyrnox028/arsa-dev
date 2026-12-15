import React, { useState } from 'react';
import { useArsa } from '../../context/ArsaContext';
import { ArtemisAnalysis } from '../../types';
import { soundEffects } from '../../utils/audioEffects';
import {
  History,
  Trash2,
  Sparkles,
  Layers,
  CheckCircle2,
  Calendar,
  ChevronDown,
  ChevronUp,
  Sliders,
  Award
} from 'lucide-react';

export const ArtemisHistoryViewer: React.FC = () => {
  const { artemisHistory, deleteArtemisAnalysis, clearArtemisHistory } = useArsa();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<string>('all');

  const filteredHistory = artemisHistory.filter((item) => {
    if (filterMode === 'all') return true;
    return item.analysisMode === filterMode;
  });

  const toggleExpand = (id: string) => {
    soundEffects.playTap(1.0);
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-4 rounded-3xl bg-slate-950/70 border border-purple-500/25 p-6 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-500/20">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-purple-400" />
            <h3 className="text-base font-bold text-white">
              Artemis Analysis Memory & Past Consultations
            </h3>
          </div>
          <p className="text-xs text-purple-200/80 mt-0.5">
            Your private archive of AI-synthesized feedback, assessment rubrics, and iterative progress notes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode filter */}
          <select
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-purple-500/30 text-xs text-purple-200 focus:outline-none"
          >
            <option value="all">All Modes ({artemisHistory.length})</option>
            <option value="quick">Quick Diagnostic</option>
            <option value="deep">Deep Master</option>
            <option value="technical">Technical</option>
            <option value="creative">Creative</option>
            <option value="portfolio">Portfolio</option>
          </select>

          {artemisHistory.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Are you sure you want to clear your Artemis consultation history?')) {
                  clearArtemisHistory();
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Archive</span>
            </button>
          )}
        </div>
      </div>

      {filteredHistory.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto text-purple-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-300">
            No consultations recorded yet
          </p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Analyze your artworks in the Vision Oracle tab to automatically archive divine constructive feedback and sketch wireframes.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-purple-500/20 bg-slate-900/60 overflow-hidden transition-all"
              >
                <div
                  onClick={() => toggleExpand(item.id)}
                  className="p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-purple-950/80 border border-purple-500/30 flex items-center justify-center text-amber-300 font-bold text-sm flex-shrink-0">
                      🏹
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white truncate">
                          {item.artworkTitle}
                        </h4>
                        <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-400/30 px-2 py-0.5 rounded-full font-bold uppercase">
                          {item.analysisMode || 'Deep'}
                        </span>
                        {item.audienceLevel && (
                          <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 px-2 py-0.5 rounded-full font-medium">
                            {item.audienceLevel}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          <span>{new Date(item.analyzedAt).toLocaleDateString()}</span>
                        </span>
                        <span className="text-amber-300 font-semibold font-mono">
                          ★ {item.goddessRating.toFixed(1)} / 5.0
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteArtemisAnalysis(item.id);
                      }}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete consultation record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="p-2 rounded-xl text-purple-300 hover:bg-purple-500/20 transition-colors cursor-pointer"
                      title={isExpanded ? "Collapse details" : "Expand details"}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="p-4 border-t border-purple-500/20 bg-slate-950/60 space-y-4 text-xs animate-in fade-in">
                    {/* Strengths & Weaknesses */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 space-y-1.5">
                        <div className="font-bold text-emerald-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Strengths Observed</span>
                        </div>
                        <ul className="space-y-1 text-slate-300">
                          {(item.divineStrengths || []).map((s, idx) => (
                            <li key={idx}>• {s}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/20 space-y-1.5">
                        <div className="font-bold text-amber-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5" />
                          <span>Actionable Critiques</span>
                        </div>
                        <ul className="space-y-1 text-slate-300">
                          {(item.arrowCritiques || []).map((c, idx) => (
                            <li key={idx}>• {c}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Bridge the Gap if available */}
                    {item.discrepancyAudit && (
                      <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-500/30 space-y-2">
                        <div className="font-bold text-purple-300 uppercase tracking-wider text-[11px]">
                          Observed vs. Intended Realization
                        </div>
                        <p className="text-slate-300">
                          <strong className="text-purple-200">Bridge the Gap: </strong>
                          {item.discrepancyAudit.bridgeTheGapAdvice}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
