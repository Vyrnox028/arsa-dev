import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useArsa } from '../../context/ArsaContext';
import { Sparkles, Trophy, X } from 'lucide-react';

export const XpToast: React.FC = () => {
  const { xpToast, setXpToast } = useArsa();

  useEffect(() => {
    if (xpToast?.show) {
      const timer = setTimeout(() => {
        setXpToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [xpToast, setXpToast]);

  if (!xpToast?.show) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.9 }}
        className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-50 max-w-sm w-full pointer-events-auto"
      >
        <div className={`p-4 rounded-2xl border shadow-2xl backdrop-blur-xl flex items-center justify-between gap-3 ${
          xpToast.levelUp
            ? 'bg-gradient-to-r from-amber-950/90 via-purple-950/90 to-[#0c1222]/90 border-amber-500/50 shadow-amber-500/20'
            : 'bg-[#0E1528]/95 border-amber-500/30 text-white'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg ${
              xpToast.levelUp ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300' : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
            }`}>
              {xpToast.levelUp ? <Trophy className="w-5 h-5 text-amber-400" /> : <Sparkles className="w-5 h-5 text-amber-400" />}
            </div>

            <div>
              {xpToast.levelUp ? (
                <>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Tier Ascendance!
                  </div>
                  <div className="text-sm font-serif font-bold text-white">
                    {xpToast.newLevelTitle}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xs font-bold text-emerald-400 flex items-center gap-1 font-mono">
                    +{xpToast.xpGained} XP Earned
                  </div>
                  <div className="text-xs text-white/80 font-medium">
                    {xpToast.actionTitle}
                  </div>
                </>
              )}
            </div>
          </div>

          <button
            onClick={() => setXpToast(null)}
            className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
