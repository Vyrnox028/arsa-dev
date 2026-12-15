import React from 'react';
import { Sparkles, Star, Quote, Award, ArrowRight } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

export const CreatorSpotlightView: React.FC = () => {
  const artist = {
    name: 'Aarav Sharma',
    handle: '@AaravArt',
    specialty: 'Traditional Devanagari Calligraphy & Neo-Mughal Ink',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1200&auto=format&fit=crop&q=80',
    interview: [
      { q: 'What inspired your transition from modern digital typography to ancient ink scrolls?', a: 'I found that physical ink viscosity and handmade parchment carry a soul and tactile resonance that screens simply cannot replicate.' },
      { q: 'What is your daily creative ritual?', a: 'I wake up precisely during the waning crescent moon, prepare sandalwood ink, and practice 45 minutes of silent brush strokes.' },
      { q: 'What advice do you give aspiring Arsa creators?', a: 'Embrace constructive peer feedback. Every critique is a mirror reflecting a hidden dimension of your craft.' }
    ]
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Spotlight Header Banner */}
      <div className="arsa-card relative overflow-hidden rounded-3xl border border-amber-500/30">
        <div className="aspect-[21/9] w-full relative">
          <img src={artist.banner} alt={artist.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        </div>

        <div className="p-6 sm:p-8 -mt-16 relative z-10 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <img
              src={artist.avatar}
              alt={artist.name}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-4 border-[var(--bg-canvas)] shadow-xl"
            />
            <div>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 mb-1">
                <Sparkles className="w-3 h-3" />
                <span>Weekly Creator Spotlight</span>
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-white">{artist.name}</h1>
              <p className="text-xs text-amber-200/90 font-medium">{artist.specialty}</p>
            </div>
          </div>

          <button
            onClick={() => soundEffects.playTap(1.1)}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-lg transition-all cursor-pointer"
          >
            Follow Studio
          </button>
        </div>
      </div>

      {/* Q&A Interview Section */}
      <div className="arsa-card p-6 sm:p-8 space-y-6 border border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5">
          <Quote className="w-6 h-6 text-amber-400" />
          <h2 className="text-lg font-black text-[var(--text-primary)] font-display">In-Depth Studio Interview</h2>
        </div>

        <div className="space-y-6 divide-y divide-[var(--border-subtle)]">
          {artist.interview.map((item, idx) => (
            <div key={idx} className="pt-6 first:pt-0 space-y-2">
              <h3 className="text-sm font-bold text-[var(--accent-primary)] flex items-start gap-2">
                <span className="font-mono text-xs text-[var(--text-muted)]">Q{idx + 1}.</span>
                <span>{item.q}</span>
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] pl-6 leading-relaxed">
                "{item.a}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
