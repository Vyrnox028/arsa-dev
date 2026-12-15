import React, { useState, useEffect } from 'react';
import { useArsa } from '../../context/ArsaContext';
import { ArtemisPracticePlan } from '../../types';
import { soundEffects } from '../../utils/audioEffects';
import {
  Calendar,
  Sparkles,
  CheckCircle2,
  Clock,
  Target,
  RefreshCw,
  Award,
  BookOpen,
  ChevronRight,
  Flame,
  ArrowRight
} from 'lucide-react';

export const ArtemisPracticePlanner: React.FC = () => {
  const { currentUser, awardXp, addCustomCoins } = useArsa();

  const [focusSkill, setFocusSkill] = useState('Atmospheric Values & Lighting Trajectory');
  const [durationDays, setDurationDays] = useState<number>(7);
  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState<ArtemisPracticePlan | null>(null);
  const [activeDayIndex, setActiveDayIndex] = useState(0);

  // Load stored plan from localStorage if exists
  useEffect(() => {
    try {
      const stored = localStorage.getItem('artemis_practice_plan_' + (currentUser?.uid || 'guest'));
      if (stored) {
        setPlan(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Could not read stored practice plan', e);
    }
  }, [currentUser]);

  const savePlanState = (updatedPlan: ArtemisPracticePlan) => {
    setPlan(updatedPlan);
    try {
      localStorage.setItem('artemis_practice_plan_' + (currentUser?.uid || 'guest'), JSON.stringify(updatedPlan));
    } catch (e) {
      console.warn('Could not store practice plan', e);
    }
  };

  const handleGeneratePlan = async () => {
    setIsLoading(true);
    soundEffects.playArtemisBowRelease();

    try {
      const response = await fetch('/api/artemis/practice-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artistName: currentUser?.displayName || 'Artisan',
          focusSkill,
          durationDays,
          currentLevel: currentUser?.role === 'expert' ? 'Master' : 'Artisan',
          weakAreas: [focusSkill, 'Edge Control', 'Value Structure']
        })
      });

      const data = await response.json();
      if (data && data.plan) {
        savePlanState(data.plan);
        setActiveDayIndex(0);
        soundEffects.playArtemisHarp();
        addCustomCoins(10, 'Artemis Practice Plan Generation Bonus');
      }
    } catch (err) {
      console.error('Error generating practice plan:', err);
      soundEffects.playError();
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleDayComplete = (dayIndex: number) => {
    if (!plan) return;
    const updatedDays = [...plan.days];
    const isNowComplete = !updatedDays[dayIndex].completed;
    updatedDays[dayIndex].completed = isNowComplete;

    const updatedPlan: ArtemisPracticePlan = {
      ...plan,
      days: updatedDays
    };

    savePlanState(updatedPlan);

    if (isNowComplete) {
      soundEffects.playSuccess();
      awardXp(30, `Artemis Practice Day ${dayIndex + 1} Complete`, plan.title, '🔥');
      addCustomCoins(5, `Day ${dayIndex + 1} Practice Bonus`);
    } else {
      soundEffects.playTap(1.0);
    }
  };

  const completedCount = (plan?.days || []).filter(d => d.completed).length;
  const progressPercent = plan?.days?.length ? Math.round((completedCount / plan.days.length) * 100) : 0;

  return (
    <div className="space-y-6 rounded-3xl bg-[#090F24] border border-indigo-500/25 p-5 sm:p-7 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-indigo-500/20">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-purple-600 to-indigo-600 p-[1.5px] shadow-lg shrink-0">
            <div className="w-full h-full bg-[#080D1F] rounded-[14px] flex items-center justify-center text-amber-300 text-2xl">
              📅
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-sky-300 text-[10px] font-black uppercase tracking-wider border border-purple-400/30 mb-1">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Tailored Discipline Engine</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <span>Artemis Structured Practice Planner</span>
            </h3>
            <p className="text-xs text-purple-200/80">
              Transform identified weaknesses into master strengths through structured daily interval practice.
            </p>
          </div>
        </div>

        {/* Configuration Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={focusSkill}
            onChange={(e) => setFocusSkill(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-indigo-500/30 text-xs font-semibold text-sky-200 focus:outline-none focus:border-amber-400"
          >
            <option value="Atmospheric Values & Lighting Trajectory">Atmospheric Values & Lighting Trajectory</option>
            <option value="Lost & Found Edge Hierarchy">Lost & Found Edge Hierarchy</option>
            <option value="Dynamic Anatomical Gesture & Pose Flow">Dynamic Anatomical Gesture & Pose Flow</option>
            <option value="Brush Velocity & Calligraphic Consistency">Brush Velocity & Calligraphic Consistency</option>
            <option value="3-Tone Chiaroscuro Mass Block-In">3-Tone Chiaroscuro Mass Block-In</option>
            <option value="Panoramic Composition & Focal Hierarchy">Panoramic Composition & Focal Hierarchy</option>
          </select>

          <select
            value={durationDays}
            onChange={(e) => setDurationDays(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-indigo-500/30 text-xs font-semibold text-amber-300 focus:outline-none focus:border-amber-400"
          >
            <option value={5}>5 Days</option>
            <option value={7}>7 Days</option>
            <option value={14}>14 Days</option>
          </select>

          <button
            type="button"
            onClick={handleGeneratePlan}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white text-xs font-black flex items-center gap-2 shadow-lg disabled:opacity-50 transition-all tactile-btn"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Designing...</span>
              </>
            ) : (
              <>
                <Target className="w-3.5 h-3.5" />
                <span>{plan ? 'Regenerate Plan' : 'Create Routine'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Plan Display Area */}
      {!plan && !isLoading && (
        <div className="text-center py-12 px-4 rounded-2xl bg-slate-950/40 border border-dashed border-indigo-500/20 space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-500/10 flex items-center justify-center text-amber-300 text-3xl">
            🏹
          </div>
          <h4 className="text-sm font-bold text-white">No Active Routine Yet</h4>
          <p className="text-xs text-purple-200/70 max-w-md mx-auto">
            Choose your target skill and duration above, then click "Create Routine" to receive a tailored day-by-day practice regimen formulated by Artemis.
          </p>
        </div>
      )}

      {isLoading && (
        <div className="text-center py-14 space-y-3">
          <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
          <div className="text-xs font-bold text-purple-200">Artemis is calibrating your daily exercises & milestone criteria...</div>
        </div>
      )}

      {plan && !isLoading && (
        <div className="space-y-6 animate-fade-in">
          {/* Plan Header Card & Progress */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-[#0F1738] via-[#16214B] to-[#0D1430] border border-indigo-500/30 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
                  Target: {plan.focusSkill}
                </span>
                <h4 className="text-base sm:text-lg font-black text-white">{plan.title}</h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-sky-300 font-bold">
                  {completedCount}/{plan.days.length} Days Complete ({progressPercent}%)
                </span>
              </div>
            </div>

            <p className="text-xs text-purple-200/90 leading-relaxed">{plan.overview}</p>
            <div className="text-xs text-amber-200/90 font-medium flex items-center gap-1.5 pt-1">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Target Outcome: {plan.targetOutcome}</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 rounded-full bg-slate-950/80 overflow-hidden border border-indigo-500/30">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-purple-500 to-sky-400 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Days Grid & Day Details */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Days List (4 cols) */}
            <div className="lg:col-span-5 space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {plan.days.map((day, idx) => {
                const isActive = activeDayIndex === idx;
                return (
                  <button
                    key={day.dayNumber}
                    type="button"
                    onClick={() => {
                      setActiveDayIndex(idx);
                      soundEffects.playTap(1.05);
                    }}
                    className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 tactile-btn ${
                      isActive
                        ? 'bg-purple-600/30 border-purple-400 text-white shadow-lg'
                        : 'bg-slate-950/60 border-indigo-500/20 hover:border-indigo-500/40 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleDayComplete(idx);
                        }}
                        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-xs font-black transition-all cursor-pointer ${
                          day.completed
                            ? 'bg-emerald-500 text-white'
                            : 'bg-white/10 hover:bg-white/20 text-slate-300'
                        }`}
                      >
                        {day.completed ? <CheckCircle2 className="w-4 h-4" /> : day.dayNumber}
                      </div>

                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate text-white">
                          Day {day.dayNumber}: {day.title}
                        </div>
                        <div className="text-[10px] text-purple-300/80 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-amber-300" />
                          <span>{day.timeMinutes} mins</span>
                        </div>
                      </div>
                    </div>

                    <ChevronRight className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-slate-500'}`} />
                  </button>
                );
              })}
            </div>

            {/* Active Day Detail Panel (7 cols) */}
            <div className="lg:col-span-7 p-5 rounded-2xl bg-slate-950/80 border border-indigo-500/30 space-y-4">
              {plan.days[activeDayIndex] && (
                <>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-indigo-500/20">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Day {plan.days[activeDayIndex].dayNumber} Protocol
                      </span>
                      <h4 className="text-base font-black text-white">
                        {plan.days[activeDayIndex].title}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleDayComplete(activeDayIndex)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md tactile-btn ${
                        plan.days[activeDayIndex].completed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-400/40'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{plan.days[activeDayIndex].completed ? 'Completed' : 'Mark Complete'}</span>
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="font-bold text-sky-300 uppercase tracking-wider text-[11px] mb-1">
                        🎯 Daily Objective:
                      </div>
                      <p className="text-slate-200 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-indigo-500/15">
                        {plan.days[activeDayIndex].objective}
                      </p>
                    </div>

                    <div>
                      <div className="font-bold text-amber-300 uppercase tracking-wider text-[11px] mb-1 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Exercise Routine ({plan.days[activeDayIndex].timeMinutes} Minutes):</span>
                      </div>
                      <p className="text-slate-200 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-indigo-500/15">
                        {plan.days[activeDayIndex].exercise}
                      </p>
                    </div>

                    <div>
                      <div className="font-bold text-purple-300 uppercase tracking-wider text-[11px] mb-1">
                        ✅ Success & Self-Assessment Criteria:
                      </div>
                      <ul className="space-y-1.5 bg-slate-900/60 p-3 rounded-xl border border-indigo-500/15">
                        {(plan.days[activeDayIndex].criteria || []).map((crit, cIdx) => (
                          <li key={cIdx} className="flex items-start gap-2 text-purple-100/90 text-xs">
                            <span className="text-amber-400 font-bold">•</span>
                            <span>{crit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
