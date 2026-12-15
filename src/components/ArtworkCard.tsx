import React, { useState } from 'react';
import { Post } from '../types';
import { useArsa } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import { ArtemisStudioModal } from './ArtemisStudioModal';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  MoreVertical,
  CheckCircle2,
  Flag
} from 'lucide-react';

interface ArtworkCardProps {
  post: Post;
  onOpenDetail: (post: Post) => void;
}

export const ArtworkCard: React.FC<ArtworkCardProps> = ({ post, onOpenDetail }) => {
  const {
    currentUser,
    likedPostIds,
    savedPostIds,
    purchasedPostIds,
    toggleLikePost,
    toggleSavePost,
    setViewingUserUid,
    reportContent,
    openReportModal,
    requestAiExpertFeedback
  } = useArsa();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isArtemisModalOpen, setIsArtemisModalOpen] = useState(false);
  const [justLiked, setJustLiked] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const isLiked = likedPostIds.includes(post.id);
  const isSaved = savedPostIds.includes(post.id);
  const isPurchased = (purchasedPostIds || []).includes(post.id);
  const isAuthor = currentUser?.uid === post.authorId;

  const handleToggleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundEffects.playPop(isLiked);
    if (!isLiked) {
      setJustLiked(true);
      setTimeout(() => setJustLiked(false), 450);
    }
    toggleLikePost(post.id);
  };

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundEffects.playBookmark(!isSaved);
    toggleSavePost(post.id);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundEffects.playTap(1.1);
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: `Check out "${post.title}" by @${post.authorUsername} on ARSA!`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    }
  };

  const handleRequestAiReview = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundEffects.playArtemisBowRelease();
    setIsArtemisModalOpen(true);
  };

  return (
    <div
      onClick={() => {
        soundEffects.playSwoosh();
        onOpenDetail(post);
      }}
      className="arsa-card overflow-hidden group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:hover:border-purple-500/30 flex flex-col justify-between"
    >
      <div>
        {/* Header: Author Info */}
        <div className="p-3 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)]">
          <div
            onClick={(e) => {
              e.stopPropagation();
              soundEffects.playTap(1.0);
              setViewingUserUid(post.authorId);
            }}
            className="flex items-center gap-2 group/user cursor-pointer tactile-btn min-w-0"
          >
            <img
              src={post.authorAvatar}
              alt={post.authorUsername}
              loading="lazy"
              className="w-7 h-7 rounded-full object-cover ring-1 ring-[var(--border-subtle)] group-hover/user:ring-[var(--accent-primary)] transition-all shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-xs font-bold text-[var(--text-primary)] group-hover/user:text-[var(--accent-primary)] transition-colors truncate">
                  @{post.authorUsername}
                </span>
                {post.authorIsExpert && (
                  <span className="text-[10px] font-semibold text-[var(--gold-accent)] shrink-0">
                    · Master
                  </span>
                )}
              </div>
              <p className="text-[10px] text-[var(--text-muted)] font-medium truncate">
                {post.category}
                {post.calligraphySubcategory ? ` · ${post.calligraphySubcategory}` : ''}
              </p>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              aria-label={`More options for ${post.title}`}
              onClick={(e) => {
                e.stopPropagation();
                soundEffects.playTap(0.9);
                setIsMenuOpen(!isMenuOpen);
              }}
              className="p-1.5 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] transition-colors tactile-btn cursor-pointer"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {isMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-8 z-20 w-40 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-[var(--radius-control)] shadow-xl py-1 text-xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playTap(0.8);
                    setIsMenuOpen(false);
                    openReportModal({
                      targetId: post.id,
                      targetType: 'post',
                      targetTitle: post.title,
                      targetPreviewUrl: post.imageUrl,
                      targetAuthorUsername: post.authorUsername
                    });
                  }}
                  className="w-full text-left px-3 py-2 text-[var(--status-danger)] hover:bg-[var(--surface-subtle)] flex items-center gap-2 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" /> Report Artwork
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Main Artwork Image Preview */}
        <div className="relative aspect-[4/3] bg-[var(--bg-deep)] overflow-hidden">
          <img
            src={post.imageUrl}
            alt={post.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Compact Marketplace Corner Tag when for sale */}
          {post.isForSale && (post.priceInCoins || 0) > 0 && (
            <div className="absolute bottom-2 right-2">
              <span className="bg-[var(--bg-canvas)]/88 backdrop-blur-md border border-[var(--border-hover)] text-[var(--gold-accent)] px-2 py-0.5 rounded-[var(--radius-control)] text-[10px] font-bold flex items-center gap-1 shadow-xs">
                {isPurchased || isAuthor ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{isAuthor ? 'Listed' : 'Unlocked'}</span>
                  </>
                ) : (
                  <>
                    <span>🌙</span>
                    <span>{post.priceInCoins}</span>
                  </>
                )}
              </span>
            </div>
          )}
        </div>

        {/* Content & Clean Editorial Metadata */}
        <div className="p-3.5 space-y-1.5">
          <h3 className="font-display font-bold text-base text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors line-clamp-1">
            {post.title}
          </h3>

          {post.description && (
            <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
              {post.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
            {post.isExpertReviewed && (
              <span className="text-[var(--accent-primary)] font-semibold">
                Master Critiqued{post.avgExpertRating ? ` ★ ${post.avgExpertRating}` : ''}
              </span>
            )}
            {post.isFeedbackRequested && !post.isExpertReviewed && (
              <span className="text-[var(--gold-accent)] font-semibold">
                Open for Critique
              </span>
            )}
            {Array.isArray(post.tags) && post.tags.length > 0 && (
              <span className="truncate">
                {post.isExpertReviewed || post.isFeedbackRequested ? '· ' : ''}
                {post.tags.slice(0, 3).map((tag) => `#${tag}`).join(' ')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="p-3 pt-2 flex items-center justify-between border-t border-[var(--border-subtle)] text-[var(--text-muted)] text-xs">
        <div className="flex items-center gap-3">
          {/* Like */}
          <button
            onClick={handleToggleLike}
            className={`flex items-center gap-1 transition-colors tactile-btn ${
              isLiked ? 'text-rose-600 font-bold' : 'hover:text-rose-600 dark:hover:text-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''} ${justLiked ? 'animate-heart-pop' : ''}`} />
            <span className="text-[11px] font-bold">{post.likesCount}</span>
          </button>

          {/* Comment */}
          <button
            onClick={() => {
              soundEffects.playTap(1.0);
              onOpenDetail(post);
            }}
            className="flex items-center gap-1 hover:text-purple-600 dark:hover:text-purple-400 transition-colors tactile-btn"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold">{post.commentsCount}</span>
          </button>

          {/* Artemis AI Review & Rough Sketch Trigger */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              soundEffects.playArtemisBowRelease();
              setIsArtemisModalOpen(true);
            }}
            className="flex items-center gap-1 text-[10px] font-bold text-[var(--accent-primary)] bg-[var(--accent-primary)]/15 hover:bg-[var(--accent-primary)]/25 px-2 py-0.5 rounded-full border border-[var(--border-hover)] transition-all tactile-btn"
            title="Consult Goddess Artemis & Generate Rough Sketch Blueprint"
          >
            <span>🏹</span>
            <span>Artemis AI</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          {/* Save */}
          <button
            onClick={handleToggleSave}
            aria-label={isSaved ? 'Remove bookmark' : 'Save artwork'}
            className={`p-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 transition-colors tactile-btn ${
              isSaved ? 'text-[var(--accent-primary)]' : 'hover:text-[var(--accent-primary)]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current text-[var(--accent-primary)]' : ''}`} />
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            aria-label="Share artwork"
            title="Copy link"
            className={`p-1 rounded-full hover:bg-[var(--surface-subtle)] transition-colors tactile-btn flex items-center gap-1 ${
              shareCopied ? 'text-[var(--accent-primary)]' : 'hover:text-[var(--accent-primary)]'
            }`}
          >
            {shareCopied ? (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
                Copied
              </span>
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Embedded Artemis Studio Modal */}
      {isArtemisModalOpen && (
        <ArtemisStudioModal
          isOpen={isArtemisModalOpen}
          onClose={() => setIsArtemisModalOpen(false)}
          targetPost={post}
        />
      )}
    </div>
  );
};

