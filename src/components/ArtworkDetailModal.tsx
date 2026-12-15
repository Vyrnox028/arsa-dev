import React, { useState } from 'react';
import { Post } from '../types';
import { useArsa, FEEDBACKS_PER_REWARD } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import { ArtemisStudioModal } from './ArtemisStudioModal';
import {
  X,
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  Send,
  Star,
  Award,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  Trash2,
  TrendingUp,
  Lightbulb,
  Check,
  UserPlus,
  Coins,
  ShoppingBag,
  Download,
  ShieldCheck,
  AlertCircle,
  Target,
  Layers,
  Flag
} from 'lucide-react';

interface ArtworkDetailModalProps {
  post: Post;
  onClose?: () => void;
}

export const ArtworkDetailModal: React.FC<ArtworkDetailModalProps> = ({ post, onClose }) => {
  const {
    currentUser,
    coinsBalance,
    purchasedPostIds,
    feedbackStreakProgress,
    dailyFeedbackCount,
    dailyFeedbackLimit,
    buyArtwork,
    giveFeedback,
    likedPostIds,
    savedPostIds,
    toggleLikePost,
    toggleSavePost,
    followingUserIds,
    toggleFollowUser,
    comments,
    addComment,
    deleteComment,
    expertReviews,
    requestAiExpertFeedback,
    setViewingUserUid,
    setActiveTab,
    openReportModal
  } = useArsa();

  const [commentText, setCommentText] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [isArtemisModalOpen, setIsArtemisModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);
  const [buySuccess, setBuySuccess] = useState<boolean>(false);
  const [isBuying, setIsBuying] = useState<boolean>(false);
  const [justLiked, setJustLiked] = useState(false);

  const isLiked = (likedPostIds || []).includes(post.id);
  const isSaved = (savedPostIds || []).includes(post.id);
  const isFollowing = (followingUserIds || []).includes(post.authorId);
  const isAuthor = currentUser?.uid === post.authorId;
  const isPurchased = (purchasedPostIds || []).includes(post.id) || isAuthor;

  const postComments = (comments && comments[post.id]) ? comments[post.id] : [];
  const reviewsForPost = (expertReviews || []).filter(r => r.postId === post.id);

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    soundEffects.playTap(1.2);
    // Call giveFeedback which handles comment creation and Arsa coin streak milestone calculation
    giveFeedback(post.id, commentText);
    setCommentText('');
  };

  const handleBuyArtwork = () => {
    setBuyError(null);
    if (!post.priceInCoins) return;

    if (coinsBalance < post.priceInCoins) {
      soundEffects.playError();
      setBuyError(`Insufficient Arsa Coins. You need ${post.priceInCoins} coins (current balance: ${coinsBalance}). Earn coins by giving feedback or claim daily bonus!`);
      return;
    }

    setIsBuying(true);
    const result = buyArtwork(post.id);
    setIsBuying(false);

    if (result.success) {
      soundEffects.playCelebration();
      setBuySuccess(true);
      setTimeout(() => setBuySuccess(false), 4000);
    } else {
      soundEffects.playError();
      setBuyError(result.message);
    }
  };

  const handleSimulateDownload = () => {
    soundEffects.playTap(1.0);
    const link = document.createElement('a');
    link.href = post.imageUrl;
    link.download = `${post.title.toLowerCase().replace(/\s+/g, '_')}_masterpiece.jpg`;
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.click();
  };

  const handleTriggerAiCritique = async () => {
    soundEffects.playCoinChime();
    setIsGeneratingAi(true);
    await requestAiExpertFeedback(post.id);
    setIsGeneratingAi(false);
  };

  const handleShare = () => {
    soundEffects.playTap(1.1);
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleLike = () => {
    soundEffects.playPop(isLiked);
    if (!isLiked) {
      setJustLiked(true);
      setTimeout(() => setJustLiked(false), 450);
    }
    toggleLikePost(post.id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-lg flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-5xl bg-white dark:bg-[#101626] border border-purple-200 dark:border-indigo-500/25 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        {/* Close Button */}
        <button
          onClick={() => {
            soundEffects.playSwoosh();
            onClose?.();
          }}
          className="absolute top-3 right-3 z-30 p-2 bg-white/80 dark:bg-black/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-full backdrop-blur-md transition-colors border border-purple-200 dark:border-indigo-500/20 tactile-btn"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Artwork View */}
        <div className="flex-1 bg-slate-950 flex items-center justify-center relative p-4 min-h-[300px] md:min-h-[520px]">
          <img
            src={post.imageUrl}
            alt={post.title}
            referrerPolicy="no-referrer"
            className="max-h-[75vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl"
          />

          {/* Master Critique Badge */}
          {post.isExpertReviewed && (
            <div className="absolute top-4 left-4 arsa-rainbow-btn text-white px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5 font-black text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              <span>Verified Master Critique</span>
            </div>
          )}

          {/* Monetization Status Badge Overlay */}
          {post.isForSale && (post.priceInCoins || 0) > 0 && (
            <div className="absolute top-4 right-14 flex items-center gap-2">
              <div className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-amber-400/50 text-amber-300 font-extrabold text-xs flex items-center gap-1.5 shadow-lg">
                <span>🪙</span>
                <span>{post.priceInCoins} Arsa Coins</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Creator Profile & Interactions */}
        <div className="w-full md:w-[440px] flex flex-col bg-white dark:bg-[#101626] border-t md:border-t-0 md:border-l border-slate-100 dark:border-indigo-500/20 overflow-y-auto">
          {/* Creator Profile Header */}
          <div className="p-4 border-b border-slate-100 dark:border-indigo-500/20 flex items-center justify-between gap-3 sticky top-0 bg-white/95 dark:bg-[#101626]/95 backdrop-blur-md z-10">
            <div
              onClick={() => {
                soundEffects.playTap(1.0);
                onClose?.();
                setViewingUserUid(post.authorId);
              }}
              className="flex items-center gap-2.5 cursor-pointer group tactile-btn"
            >
              <img
                src={post.authorAvatar}
                alt={post.authorUsername}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-300 group-hover:ring-pink-400 transition-all"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                    @{post.authorUsername}
                  </span>
                  {post.authorIsExpert && (
                    <Award className="w-3.5 h-3.5 text-pink-500" />
                  )}
                </div>
                <p className="text-[11px] text-slate-400">{post.authorDisplayName || 'Creator'}</p>
              </div>
            </div>

            {currentUser && currentUser.uid !== post.authorId && (
              <button
                onClick={() => {
                  soundEffects.playTap(1.05);
                  toggleFollowUser(post.authorId);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 tactile-btn ${
                  isFollowing
                    ? 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                    : 'arsa-rainbow-btn text-white shadow-xs'
                }`}
              >
                {isFollowing ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3 h-3" />
                    <span>Follow</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Details Scroll Area */}
          <div className="p-4 space-y-4 flex-1">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-black text-lg text-slate-900 dark:text-white">{post.title}</h2>
                <button
                  onClick={() => {
                    soundEffects.playArtemisBowRelease();
                    setIsArtemisModalOpen(true);
                  }}
                  className="px-3 py-1 rounded-full bg-[var(--accent-primary)]/15 hover:bg-[var(--accent-primary)]/25 border border-[var(--border-hover)] text-[var(--accent-primary)] text-xs font-black flex items-center gap-1.5 shadow-xs transition-all tactile-btn shrink-0"
                  title="Consult Goddess Artemis & Generate Rough Sketch Blueprint"
                >
                  <span>🏹</span>
                  <span>Artemis AI Vision</span>
                </button>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase bg-purple-50 dark:bg-indigo-500/20 text-purple-700 dark:text-purple-300 rounded-full">
                  {post.category}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(post.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            {post.description && (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {post.description}
              </p>
            )}

            {/* ARSA COINS MARKETPLACE BUY / OWNED CARD */}
            {post.isForSale && (post.priceInCoins || 0) > 0 && (
              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-purple-500/10 to-teal-500/10 border border-amber-400/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                      Arsa Art License
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <span>🪙</span>
                    <span>{post.priceInCoins} Coins</span>
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{post.salesCount || 0} collectors unlocked</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    {post.commercialLicense ? 'Commercial & Personal Rights' : 'Personal High-Res License'}
                  </span>
                </div>

                {buySuccess && (
                  <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-2 animate-bounce">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Artwork unlocked! Added to your collection.</span>
                  </div>
                )}

                {buyError && (
                  <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{buyError}</span>
                  </div>
                )}

                {isPurchased ? (
                  <div className="space-y-2">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
                      <span className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        {isAuthor ? 'You are the artist' : 'You own this masterpiece!'}
                      </span>
                      <span className="text-[11px] font-mono">Original HQ</span>
                    </div>

                    <button
                      onClick={handleSimulateDownload}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white/10 dark:hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all tactile-btn"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download High-Res Original File</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleBuyArtwork}
                    disabled={isBuying}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all tactile-btn"
                  >
                    <span>🪙</span>
                    <span>Buy & Unlock Artwork for {post.priceInCoins} Arsa Coins</span>
                  </button>
                )}
              </div>
            )}

            {/* Feedback & Critique Rewards Prompt Box */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-200 dark:border-indigo-500/30 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-purple-300">
                  <Coins className="w-4 h-4 text-amber-500" />
                  <span>Give Feedback, Earn Coins</span>
                </div>
                <span className="text-[10px] font-black text-amber-600 dark:text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-400/20">
                  +4 🪙 per 10 Reviews
                </span>
              </div>

              {post.feedbackQuestion && (
                <p className="text-xs text-slate-700 dark:text-slate-200 italic font-medium">
                  "{post.feedbackQuestion}"
                </p>
              )}

              {/* Progress mini-bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Feedback Progress towards next +4 🪙:</span>
                  <span className="font-bold text-purple-600 dark:text-purple-300">
                    {feedbackStreakProgress} / {FEEDBACKS_PER_REWARD}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-pink-500 to-amber-400 transition-all duration-300"
                    style={{ width: `${(feedbackStreakProgress / FEEDBACKS_PER_REWARD) * 100}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Today's Limit: {dailyFeedbackCount}/{dailyFeedbackLimit}</span>
                  <button
                    onClick={() => {
                      soundEffects.playCoinChime();
                      onClose?.();
                      setActiveTab('rewards');
                    }}
                    className="text-purple-600 dark:text-purple-400 underline font-semibold"
                  >
                    View Rewards & ₹10 Store
                  </button>
                </div>
              </div>
            </div>

            {/* Master Critiques Section */}
            {reviewsForPost.length > 0 && (
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-300 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  <span>Master Reviews ({reviewsForPost.length})</span>
                </h4>

                {reviewsForPost.map((rev) => (
                  <div key={rev.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#182038] border border-slate-200 dark:border-indigo-500/20 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img
                          src={rev.expertAvatar}
                          alt={rev.expertName}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{rev.expertName}</p>
                          <p className="text-[10px] text-slate-400">{rev.expertSpecialty}</p>
                        </div>
                      </div>
                      <div className="px-2 py-0.5 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-300 font-black text-xs rounded-full border border-amber-200">
                        ★ {rev.rating} / 5.0
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-200 italic">
                      "{rev.overallFeedback}"
                    </p>

                    {rev.strengths && rev.strengths.length > 0 && (
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" /> Strengths
                        </p>
                        <ul className="text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5 list-disc pl-4">
                          {rev.strengths.map((s, idx) => <li key={idx}>{s}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-indigo-500/20">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4" />
                <span>Comments & Feedback ({postComments.length})</span>
              </h4>

              {postComments.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">
                  No comments yet. Share your critique to earn Arsa coins!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {postComments.map((comment) => (
                    <div key={comment.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#182038] text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img
                            src={comment.authorAvatar}
                            alt={comment.authorUsername}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-full object-cover"
                          />
                          <span className="font-bold text-slate-800 dark:text-slate-200">@{comment.authorUsername}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {currentUser?.uid !== comment.authorId && (
                            <button
                              onClick={() => {
                                soundEffects.playTap(0.8);
                                openReportModal({
                                  targetId: comment.id,
                                  targetType: 'comment',
                                  targetTitle: `Comment: "${comment.content.slice(0, 40)}..."`,
                                  targetAuthorUsername: comment.authorUsername
                                });
                              }}
                              className="text-slate-400 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-500/10"
                              title="Report Comment"
                            >
                              <Flag className="w-3 h-3" />
                            </button>
                          )}
                          {currentUser?.uid === comment.authorId && (
                            <button
                              onClick={() => {
                                soundEffects.playTap(0.8);
                                deleteComment(post.id, comment.id);
                              }}
                              className="text-slate-400 hover:text-rose-500 transition-colors tactile-btn"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 pl-7">{comment.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Actions + Feedback Input */}
          <div className="p-3 border-t border-slate-100 dark:border-indigo-500/20 bg-slate-50/70 dark:bg-[#101626] sticky bottom-0 space-y-2">
            <div className="flex items-center justify-between text-xs px-1">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-1.5 transition-colors tactile-btn ${
                    isLiked ? 'text-pink-600 font-bold' : 'text-slate-500 hover:text-pink-600'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-pink-500 text-pink-500' : ''} ${justLiked ? 'animate-heart-pop' : ''}`} />
                  <span>{post.likesCount}</span>
                </button>
                <span className="flex items-center gap-1.5 text-slate-500">
                  <MessageCircle className="w-4 h-4" />
                  <span>{postComments.length}</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playTap(1.0);
                    setShowShareCard((v) => !v);
                  }}
                  className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-hover)] cursor-pointer"
                >
                  {showShareCard ? 'Hide Card' : 'Share Card'}
                </button>
                <button
                  onClick={() => {
                    soundEffects.playTap(0.9);
                    openReportModal({
                      targetId: post.id,
                      targetType: 'post',
                      targetTitle: post.title,
                      targetPreviewUrl: post.imageUrl,
                      targetAuthorUsername: post.authorUsername
                    });
                  }}
                  aria-label="Report Artwork"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 tactile-btn"
                  title="Report Artwork"
                >
                  <Flag className="w-4 h-4" />
                </button>
                <button
                  onClick={handleShare}
                  aria-label="Share Link"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10 tactile-btn"
                  title="Share Link"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    soundEffects.playBookmark(!isSaved);
                    toggleSavePost(post.id);
                  }}
                  aria-label="Save post"
                  className={`p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 tactile-btn ${isSaved ? 'text-purple-600' : 'text-slate-500'}`}
                  title="Save post"
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-purple-600 text-purple-600' : ''}`} />
                </button>
              </div>
            </div>

            {showShareCard && (
              <div className="p-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] space-y-2">
                <img
                  src={`/api/share-card/post/${encodeURIComponent(post.id)}.svg?title=${encodeURIComponent(post.title)}&author=${encodeURIComponent(post.authorUsername)}&category=${encodeURIComponent(post.category)}&phase=${encodeURIComponent(post.moonPhase || 'crescent')}`}
                  alt={`${post.title} share card`}
                  className="w-full rounded-lg border border-[var(--border-subtle)]"
                />
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[var(--text-secondary)] truncate">SVG Social Share Card Ready</span>
                  <button
                    type="button"
                    onClick={() => {
                      const cardUrl = `${window.location.origin}/api/share-card/post/${encodeURIComponent(post.id)}.svg?title=${encodeURIComponent(post.title)}&author=${encodeURIComponent(post.authorUsername)}&category=${encodeURIComponent(post.category)}&phase=${encodeURIComponent(post.moonPhase || 'crescent')}`;
                      navigator.clipboard?.writeText(cardUrl).catch(() => {});
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 1800);
                    }}
                    className="font-bold text-[var(--accent-primary)] hover:underline cursor-pointer shrink-0"
                  >
                    {copiedLink ? 'Card URL Copied!' : 'Copy Card URL'}
                  </button>
                </div>
              </div>
            )}

            {/* Feedback & Comment Form */}
            <form onSubmit={handleSendFeedback} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Give constructive feedback (Earn 4 🪙 / 10)..."
                className="flex-1 px-3 py-2 bg-white dark:bg-[#182038] text-slate-800 dark:text-slate-100 text-xs rounded-xl border border-slate-200 dark:border-indigo-500/20 focus:border-purple-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="p-2 arsa-rainbow-btn text-white disabled:opacity-40 rounded-xl transition-all font-bold shadow-xs flex items-center gap-1 tactile-btn"
                title="Send Feedback and increase coin milestone streak"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Artemis Studio Modal */}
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


