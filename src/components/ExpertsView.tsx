import React from 'react';
import { useArsa } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import { Award, Check, Star, ShieldCheck, MessageSquare, ArrowRight, Sparkles } from 'lucide-react';
import { generateProceduralAvatarSvg } from '../utils/proceduralArt';

export const ExpertsView: React.FC = () => {
  const { setViewingUserUid, setIsCreateModalOpen } = useArsa();

  const expertsList = [
    {
      uid: 'u_exp1',
      displayName: 'Master Wei Ling',
      username: 'wei_calligraphy',
      avatarUrl: generateProceduralAvatarSvg('u_exp1', 'Wei Ling'),
      bio: '30+ years practicing Copperplate, Spencerian, and Chinese Brush Calligraphy. Master Juror.',
      specialties: ['Copperplate', 'Calligraphy', 'Ink Master'],
      rating: '5.0',
      reviewsCount: 142,
      badge: 'Master Juror'
    },
    {
      uid: 'u_exp2',
      displayName: 'Aria Sterling',
      username: 'aria_sterling',
      avatarUrl: generateProceduralAvatarSvg('u_exp2', 'Aria Sterling'),
      bio: 'Senior Brand Identity Lead & Custom Type Designer based in Berlin.',
      specialties: ['Typography', 'Brand Systems', 'Logo Design'],
      rating: '4.9',
      reviewsCount: 98,
      badge: 'Brand Specialist'
    },
    {
      uid: 'u_exp3',
      displayName: 'Elena Rostova',
      username: 'elena_rostova',
      avatarUrl: generateProceduralAvatarSvg('u_exp3', 'Elena Rostova'),
      bio: '3D Character Artist & Digital Sculptor. Featured in 3D World Magazine.',
      specialties: ['3D Character', 'ZBrush', 'Texturing'],
      rating: '4.95',
      reviewsCount: 115,
      badge: '3D Specialist'
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-24">
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-purple-950 via-[#181335] to-[#0d152b] p-6 sm:p-10 border border-purple-500/25 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl text-white">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-black uppercase tracking-widest">
            <Award className="w-3.5 h-3.5" />
            <span>Arsa Verified Masters</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-black leading-tight text-white">
            Get Critiqued By <span className="bg-gradient-to-r from-pink-400 via-purple-300 to-amber-300 bg-clip-text text-transparent">Art Masters</span>
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm max-w-lg leading-relaxed">
            Receive actionable, line-by-line critiques from seasoned calligraphers, typography directors, and master artists to accelerate your craft.
          </p>
        </div>

        <button
          onClick={() => {
            soundEffects.playTap(1.1);
            setIsCreateModalOpen(true);
          }}
          className="arsa-rainbow-btn text-white font-black px-6 py-3.5 rounded-2xl text-xs uppercase tracking-wider shadow-xl active:scale-95 transition-all flex items-center gap-2 shrink-0 tactile-btn"
        >
          <MessageSquare className="w-4 h-4 stroke-[2.5]" />
          <span>Request Master Critique</span>
        </button>
      </div>

      {/* Experts Roster */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {expertsList.map((expert) => (
          <div
            key={expert.uid}
            className="arsa-card p-6 space-y-5 flex flex-col justify-between hover:shadow-xl transition-all border border-slate-200 dark:border-indigo-500/20"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <img
                  src={expert.avatarUrl}
                  alt={expert.displayName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-purple-300 dark:ring-indigo-400/40"
                />
                <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase bg-purple-50 dark:bg-indigo-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-indigo-500/30">
                  {expert.badge}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-black text-lg text-slate-900 dark:text-white">{expert.displayName}</h3>
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </div>
                <span className="text-xs text-purple-600 dark:text-purple-300 font-bold">@{expert.username}</span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {expert.bio}
              </p>

              {/* Specialties */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {expert.specialties.map((spec, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/10 text-[10px] font-bold text-slate-700 dark:text-slate-200"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-indigo-500/10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-bold">Rating</span>
                <span className="text-amber-500 font-black">★ {expert.rating} ({expert.reviewsCount} reviews)</span>
              </div>

              <button
                onClick={() => {
                  soundEffects.playTap(1.0);
                  setViewingUserUid(expert.uid);
                }}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white/10 dark:hover:bg-white/20 text-white rounded-2xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 tactile-btn"
              >
                <span>View Master Portfolio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
