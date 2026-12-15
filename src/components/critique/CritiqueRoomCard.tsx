import React from 'react';
import { motion } from 'motion/react';
import { CritiqueRequest } from '../../types';
import { MessageSquare, Bot, Sparkles, ChevronRight, Eye } from 'lucide-react';
import { ArtistLevelBadge } from '../levels/ArtistLevelBadge';

interface CritiqueRoomCardProps {
  request: CritiqueRequest;
  onClick: () => void;
}

export const CritiqueRoomCard: React.FC<CritiqueRoomCardProps> = ({ request, onClick }) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className="group cursor-pointer rounded-2xl bg-[#0B101E] border border-white/10 hover:border-amber-500/40 shadow-xl overflow-hidden flex flex-col transition-all"
    >
      {/* Artwork Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/40">
        <img
          src={request.imageUrl}
          alt={request.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B101E] via-transparent to-black/30" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/60 backdrop-blur-md text-white/90 border border-white/10">
            {request.category}
          </span>

          {request.artemisReviewed ? (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-purple-500/80 backdrop-blur-md text-white border border-purple-300/30 flex items-center gap-1 shadow-md shadow-purple-500/20">
              <Bot className="w-3.5 h-3.5 text-purple-200" />
              Artemis Reviewed
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/30 backdrop-blur-md text-amber-200 border border-amber-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-300" />
              Open for Critique
            </span>
          )}
        </div>

        {/* Bottom stats overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/80">
          <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10">
            <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold text-white">{request.critiquesCount}</span> Critiques
          </div>
          <div className="text-[11px] text-white/60 bg-black/50 backdrop-blur-md px-2 py-1 rounded-lg">
            {new Date(request.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Artist Row */}
          <div className="flex items-center gap-2.5 mb-2.5">
            <img
              src={request.artistAvatar}
              alt={request.artistDisplayName}
              className="w-7 h-7 rounded-full object-cover border border-white/10"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white/90 truncate">
                {request.artistDisplayName}
              </div>
              <div className="text-[10px] text-white/40 truncate">
                @{request.artistUsername}
              </div>
            </div>
            <ArtistLevelBadge levelNumber={request.artistLevel} size="xs" showTitle={false} />
          </div>

          {/* Title */}
          <h3 className="text-base font-serif font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-1">
            {request.title}
          </h3>

          {/* Specific Question */}
          <p className="text-xs text-white/70 mt-1.5 line-clamp-2 italic leading-relaxed">
            "{request.specificQuestions || request.description}"
          </p>

          {/* Requested Feedback Aspects Chips */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {(request.feedbackAspects || []).slice(0, 3).map((aspect, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-amber-200/80 font-medium"
              >
                {aspect}
              </span>
            ))}
            {(request.feedbackAspects || []).length > 3 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white/5 text-white/40">
                +{(request.feedbackAspects || []).length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Enter Room Button */}
        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-amber-400 font-medium group-hover:text-amber-300">
          <span>Enter Critique Room</span>
          <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </motion.div>
  );
};
