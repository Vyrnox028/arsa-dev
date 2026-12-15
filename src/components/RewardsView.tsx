import React, { useState } from 'react';
import { useArsa, FEEDBACKS_PER_REWARD } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import { LunarPhaseTimerWidget } from './LunarPhaseTimerWidget';
import {
  Gift,
  Award,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Copy,
  Clock,
  ShieldCheck,
  Zap,
  ShoppingBag,
  Info,
  ChevronRight,
  DollarSign,
  Tag,
  Flame,
  Check,
  AlertCircle
} from 'lucide-react';
import { RedeemReward, ClaimedReward } from '../types';

export const RewardsView: React.FC = () => {
  const {
    currentUser,
    coinsBalance,
    feedbackStreakProgress,
    dailyFeedbackCount,
    dailyFeedbackLimit,
    totalFeedbacksGiven,
    totalCoinsEarned,
    transactions,
    claimedRewards,
    redeemRewardsList,
    posts,
    purchasedPostIds,
    redeemReward,
    addCustomCoins,
    giveFeedback,
    setActiveTab,
    setViewingPost,
    setFeedFilter
  } = useArsa();

  const [activeSubTab, setActiveSubTab] = useState<'redeem' | 'claimed' | 'marketplace' | 'transactions' | 'rules'>('redeem');
  const [selectedRewardCategory, setSelectedRewardCategory] = useState<'all' | 'cash' | 'coupon' | 'badge' | 'giftcard'>('all');

  // Modal State for Cash/UPI & Coupon Redemption
  const [selectedRedeemReward, setSelectedRedeemReward] = useState<RedeemReward | null>(null);
  const [upiIdInput, setUpiIdInput] = useState<string>('');
  const [redeemSuccessClaim, setRedeemSuccessClaim] = useState<ClaimedReward | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [redeemError, setRedeemError] = useState<string | null>(null);

  // Quick Simulation Feedback Test State
  const [simulatedFeedbackText, setSimulatedFeedbackText] = useState<string>('Great light balance and perspective composition!');
  const [simulatedPostId, setSimulatedPostId] = useState<string>(posts[0]?.id || 'post_sunset');

  // Filter rewards
  const filteredRewards = redeemRewardsList.filter(r => {
    if (selectedRewardCategory === 'all') return true;
    return r.category === selectedRewardCategory;
  });

  // Filter marketplace posts
  const forSalePosts = posts.filter(p => p.isForSale && (p.priceInCoins || 0) > 0);

  const handleCopyCode = (code: string, id: string) => {
    soundEffects.playTap(1.25);
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2500);
  };

  const handleConfirmRedeem = () => {
    if (!selectedRedeemReward) return;
    setRedeemError(null);

    if (selectedRedeemReward.category === 'cash') {
      if (!upiIdInput.trim() || !upiIdInput.includes('@')) {
        soundEffects.playError();
        setRedeemError('Please enter a valid UPI ID (e.g. username@okhdfcbank or 9876543210@paytm)');
        return;
      }
    }

    const result = redeemReward(selectedRedeemReward.id, upiIdInput.trim() || undefined);
    if (!result.success) {
      soundEffects.playError();
      setRedeemError(result.message);
    } else {
      soundEffects.playCelebration();
      setRedeemSuccessClaim(result.claim || null);
      setSelectedRedeemReward(null);
      setUpiIdInput('');
    }
  };

  const handleSimulateFeedback = () => {
    if (!simulatedPostId) return;
    soundEffects.playTap(1.1);
    giveFeedback(simulatedPostId, simulatedFeedbackText);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-8 animate-fadeIn pb-24">
      {/* Top Banner & Wallet Card */}
      <div className="relative overflow-hidden rounded-3xl lunar-crater-surface p-6 md:p-8 shadow-2xl text-[#e8ecf5] lunar-moon-glow space-y-6">
        {/* Glow ambient background circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#9fb4ff]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#f2d98d]/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Main Balance Display */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full moon-badge text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#f2d98d]" />
              <span>ARSA Creator Rewards Economy</span>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#b4bfd8] uppercase tracking-widest">Available Balance</p>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-4xl sm:text-5xl font-black text-[#f2d98d] flex items-center gap-2 font-display">
                  <span className="animate-coin-sparkle">🪙</span>
                  <span>{coinsBalance}</span>
                </span>
                <span className="text-lg font-bold text-[#e8ecf5]/90">Arsa Coins</span>
              </div>
              <p className="text-xs text-[#b4bfd8] mt-1.5 flex items-center gap-1.5 flex-wrap">
                <span>≈ ₹{(coinsBalance * 0.1).toFixed(1)} Real Value</span>
                <span className="text-[#7f8cae]">•</span>
                <span className="text-[#9fb4ff] font-semibold">100 Coins = ₹10 Instant Cash / UPI</span>
              </p>
            </div>

            {/* Quick Actions Row */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={() => {
                  soundEffects.playTap(1.1);
                  setActiveSubTab('redeem');
                  setSelectedRewardCategory('cash');
                }}
                className="h-9 px-4 rounded-xl lunar-silver-btn text-xs font-black flex items-center justify-center gap-1.5 active:scale-95 transition-all tactile-btn cursor-pointer"
              >
                <DollarSign className="w-4 h-4" />
                <span>Redeem ₹10 / ₹50 Cash</span>
              </button>

              <button
                onClick={() => {
                  soundEffects.playTap(1.1);
                  setActiveSubTab('redeem');
                  setSelectedRewardCategory('coupon');
                }}
                className="h-9 px-4 rounded-xl bg-[#0b1020]/90 hover:bg-[#131b36] border border-[#9fb4ff]/30 text-[#e8ecf5] text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all tactile-btn cursor-pointer"
              >
                <Tag className="w-4 h-4 text-[#9fb4ff]" />
                <span>Get Art Coupons</span>
              </button>
            </div>
          </div>

          {/* Stats & Streak Overview Card */}
          <div className="lg:col-span-5 bg-[#05070f]/65 backdrop-blur-md rounded-2xl p-5 border border-[#e8ecf5]/15 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#f2d98d]" />
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#e8ecf5]">Feedback Milestone Tracker</h4>
              </div>
              <span className="text-[11px] font-bold text-[#f2d98d] bg-[#f2d98d]/15 px-2.5 py-0.5 rounded-full border border-[#f2d98d]/30">
                4 Coins / 10 Reviews
              </span>
            </div>

            {/* Visual 10 Step Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#b4bfd8] font-medium">Progress towards +4 🪙</span>
                <span className="font-black text-[#f2d98d]">{feedbackStreakProgress} / {FEEDBACKS_PER_REWARD}</span>
              </div>

              <div className="grid grid-cols-10 gap-1 h-3">
                {Array.from({ length: FEEDBACKS_PER_REWARD }).map((_, i) => {
                  const isFilled = i < feedbackStreakProgress;
                  const isMilestone = i === FEEDBACKS_PER_REWARD - 1;
                  return (
                    <div
                      key={i}
                      className={`h-full rounded-sm transition-all duration-300 ${
                        isFilled
                          ? isMilestone
                            ? 'bg-[#f2d98d] shadow-[0_0_8px_rgba(242,217,141,0.7)]'
                            : 'bg-gradient-to-r from-[#9fb4ff] to-[#e8ecf5]'
                          : 'bg-[#e8ecf5]/10'
                      }`}
                      title={`Step ${i + 1} of 10`}
                    />
                  );
                })}
              </div>

              <p className="text-[11px] text-[#7f8cae]">
                {FEEDBACKS_PER_REWARD - feedbackStreakProgress === 0
                  ? '🎉 Milestone ready to claim on your next feedback!'
                  : `Give ${FEEDBACKS_PER_REWARD - feedbackStreakProgress} more feedback to earn 4 Arsa Coins.`}
              </p>
            </div>

            {/* Daily Limit Tracker */}
            <div className="pt-2 border-t border-[#e8ecf5]/10 flex items-center justify-between text-xs text-[#b4bfd8]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#9fb4ff]" />
                <span>Daily Feedback Limit:</span>
              </div>
              <span className="font-bold text-[#9fb4ff]">
                {dailyFeedbackCount} / {dailyFeedbackLimit} used today
              </span>
            </div>

            {/* Quick Button to Give Feedback on Feed */}
            <button
              onClick={() => {
                soundEffects.playSwoosh();
                setFeedFilter('feedback_requested');
                setActiveTab('home');
              }}
              className="w-full py-2 bg-[#9fb4ff]/15 hover:bg-[#9fb4ff]/25 border border-[#9fb4ff]/30 rounded-xl text-xs font-bold text-[#e8ecf5] flex items-center justify-center gap-1.5 transition-all tactile-btn"
            >
              <span>Critique Artworks & Earn Coins</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#9fb4ff]" />
            </button>
          </div>
        </div>

        {/* Daily Moonlight Reward & Lunar Phase Timer */}
        <div className="relative z-10">
          <LunarPhaseTimerWidget variant="full" />
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-[#e8ecf5]/15 pb-2 overflow-x-auto">
        {[
          { id: 'redeem', label: 'Redeem Store', icon: Gift, count: redeemRewardsList.length },
          { id: 'claimed', label: 'My Coupons & Vouchers', icon: Award, count: claimedRewards.length },
          { id: 'marketplace', label: 'Art Marketplace', icon: ShoppingBag, count: forSalePosts.length },
          { id: 'transactions', label: 'Coin History', icon: Clock, count: transactions.length },
          { id: 'rules', label: 'How Economy Works', icon: Info }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                soundEffects.playTap(1.0);
                setActiveSubTab(tab.id as any);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all tactile-btn ${
                isActive
                  ? 'bg-[#9fb4ff] text-[#05070f] shadow-md shadow-[#9fb4ff]/20'
                  : 'text-[#b4bfd8] hover:text-[#e8ecf5] hover:bg-[#e8ecf5]/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  isActive ? 'bg-[#05070f]/15 text-[#05070f]' : 'bg-[#e8ecf5]/10 text-[#b4bfd8]'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: REDEEM STORE */}
      {activeSubTab === 'redeem' && (
        <div className="space-y-6">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'all', label: 'All Rewards' },
              { id: 'cash', label: '💸 Real Cash / UPI' },
              { id: 'coupon', label: '🎨 Art Supplies Coupons' },
              { id: 'badge', label: '👑 Pro Creator Badges' },
              { id: 'giftcard', label: '🎁 E-Gift Cards' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  soundEffects.playTap(1.1);
                  setSelectedRewardCategory(cat.id as any);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all tactile-btn ${
                  selectedRewardCategory === cat.id
                    ? 'bg-[#f2d98d] text-[#05070f] font-black shadow-sm'
                    : 'bg-[#0b1020]/80 text-[#b4bfd8] border border-[#e8ecf5]/15 hover:border-[#9fb4ff]/40'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Reward Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRewards.map((reward) => {
              const canAfford = coinsBalance >= reward.costInCoins;
              return (
                <div
                  key={reward.id}
                  className="lunar-card p-5 transition-all flex flex-col justify-between group relative overflow-hidden"
                >
                  {reward.isPopular && (
                    <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-[#f2d98d]/20 text-[#f2d98d] border border-[#f2d98d]/35 text-[9px] font-black uppercase tracking-wider shadow-sm">
                      Popular
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#f2d98d]/10 border border-[#f2d98d]/25 flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform">
                        {reward.icon}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-[#9fb4ff] uppercase tracking-wider">
                          {reward.partnerName}
                        </span>
                        <h3 className="font-display text-base font-bold text-[#e8ecf5] leading-tight">
                          {reward.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-xs text-[#b4bfd8] leading-relaxed">
                      {reward.description}
                    </p>

                    <div className="p-2.5 rounded-xl bg-[#05070f]/60 border border-[#e8ecf5]/12 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#7f8cae]">Value</span>
                      <span className="text-xs font-extrabold text-[#f2d98d]">
                        {reward.rewardValue}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#e8ecf5]/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">🪙</span>
                      <span className="text-sm font-black text-[#f2d98d]">
                        {reward.costInCoins} Coins
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        if (canAfford) {
                          soundEffects.playTap(1.0);
                          setSelectedRedeemReward(reward);
                          setRedeemError(null);
                        } else {
                          soundEffects.playError();
                        }
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all shadow-sm flex items-center gap-1 tactile-btn ${
                        canAfford
                          ? 'lunar-moonrise-btn cursor-pointer'
                          : 'lunar-eclipsed-btn cursor-not-allowed'
                      }`}
                    >
                      <span>{canAfford ? 'Redeem Now' : `Need ${reward.costInCoins - coinsBalance} More`}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: MY CLAIMED REWARDS & COUPONS */}
      {activeSubTab === 'claimed' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-display text-lg font-bold text-[#e8ecf5] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#9fb4ff]" />
              <span>Your Claimed Coupons & Cash Payouts ({claimedRewards.length})</span>
            </h3>
            <span className="text-xs text-[#7f8cae]">
              Codes can be used directly at checkout
            </span>
          </div>

          {claimedRewards.length === 0 ? (
            <div className="lunar-card p-10 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#9fb4ff]/15 border border-[#9fb4ff]/25 flex items-center justify-center mx-auto text-3xl">
                🎟️
              </div>
              <h4 className="font-display text-lg font-bold text-[#e8ecf5]">No coupons claimed yet</h4>
              <p className="text-xs text-[#b4bfd8] max-w-sm mx-auto">
                Exchange 100 Arsa coins to get ₹10 cash or 25% off art supply coupons from the Redeem Store!
              </p>
              <button
                onClick={() => {
                  soundEffects.playTap(1.0);
                  setActiveSubTab('redeem');
                }}
                className="px-4 py-2 lunar-silver-btn rounded-xl text-xs font-bold tactile-btn"
              >
                Go to Redeem Store
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {claimedRewards.map((claim) => {
                const isCopied = copiedCodeId === claim.id;
                return (
                  <div
                    key={claim.id}
                    className="lunar-card p-5 space-y-3 relative overflow-hidden"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#9fb4ff]/15 text-[#9fb4ff] border border-[#9fb4ff]/30 uppercase">
                          {claim.status}
                        </span>
                        <h4 className="font-display text-base font-bold text-[#e8ecf5] mt-1">
                          {claim.title}
                        </h4>
                        <p className="text-xs text-[#f2d98d] font-bold">
                          {claim.rewardValue}
                        </p>
                      </div>

                      <span className="text-xs text-[#f2d98d] font-extrabold flex items-center gap-1">
                        <span>🪙</span> {claim.costInCoins}
                      </span>
                    </div>

                    {/* Voucher Code Box */}
                    <div className="p-3 rounded-xl bg-[#05070f]/75 border border-dashed border-[#9fb4ff]/35 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] text-[#7f8cae] font-mono uppercase">Voucher Code / Ref ID</p>
                        <p className="text-sm font-mono font-black text-[#e8ecf5] tracking-wider">
                          {claim.code}
                        </p>
                      </div>

                      <button
                        onClick={() => handleCopyCode(claim.code, claim.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all tactile-btn ${
                          isCopied
                            ? 'bg-[#f2d98d] text-[#05070f]'
                            : 'bg-[#9fb4ff] text-[#05070f] hover:brightness-110'
                        }`}
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#7f8cae] pt-1">
                      <span>Claimed on: {new Date(claim.claimedAt).toLocaleDateString()}</span>
                      {claim.expiresAt && <span>Valid until: {claim.expiresAt}</span>}
                    </div>

                    {claim.upiId && (
                      <p className="text-[11px] text-[#9fb4ff] font-medium">
                        Payout Account: {claim.upiId}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ART MARKETPLACE (BUY & SELL ART) */}
      {activeSubTab === 'marketplace' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#e8ecf5] flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#9fb4ff]" />
                <span>Art Marketplace — Buy & Sell Original Art in Coins</span>
              </h3>
              <p className="text-xs text-[#b4bfd8]">
                Creators earn coins directly when collectors unlock their work. Use coins to buy high-res art & commercial licenses.
              </p>
            </div>

            <button
              onClick={() => {
                soundEffects.playSwoosh();
                setActiveTab('home');
                setFeedFilter('marketplace');
              }}
              className="px-3.5 py-1.5 rounded-xl lunar-silver-btn text-xs font-bold self-start tactile-btn"
            >
              Browse in Feed View
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {forSalePosts.map((post) => {
              const isOwned = purchasedPostIds.includes(post.id) || post.authorId === currentUser?.uid;
              const isAuthor = post.authorId === currentUser?.uid;

              return (
                <div
                  key={post.id}
                  className="lunar-card overflow-hidden transition-all group flex flex-col justify-between"
                >
                  <div className="relative aspect-video overflow-hidden cursor-pointer" onClick={() => {
                    soundEffects.playSwoosh();
                    setViewingPost(post);
                  }}>
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-[#05070f]/80 backdrop-blur-md text-[#f2d98d] font-extrabold text-xs flex items-center gap-1 border border-[#f2d98d]/35">
                      <span>🪙</span>
                      <span>{post.priceInCoins} Coins</span>
                    </div>

                    {isOwned && (
                      <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#9fb4ff]/90 backdrop-blur-md text-[#05070f] font-black text-[10px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{isAuthor ? 'Your Artwork' : 'Owned'}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 space-y-2">
                    <h4 className="font-display text-base font-bold text-[#e8ecf5] line-clamp-1">
                      {post.title}
                    </h4>
                    <p className="text-xs text-[#b4bfd8] line-clamp-2">
                      {post.description}
                    </p>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-[#7f8cae] font-medium">By @{post.authorUsername}</span>
                      <span className="text-[#9fb4ff] font-bold">{post.salesCount || 0} sold</span>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <button
                      onClick={() => {
                        soundEffects.playSwoosh();
                        setViewingPost(post);
                      }}
                      className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all tactile-btn ${
                        isOwned
                          ? 'bg-[#9fb4ff]/15 text-[#9fb4ff] border border-[#9fb4ff]/35'
                          : 'lunar-moonrise-btn'
                      }`}
                    >
                      {isOwned ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>View Full Original</span>
                        </>
                      ) : (
                        <>
                          <span>Buy for {post.priceInCoins} 🪙</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: COIN TRANSACTION LEDGER */}
      {activeSubTab === 'transactions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-display text-lg font-bold text-[#e8ecf5] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#f2d98d]" />
              <span>Arsa Coin Transaction History ({transactions.length})</span>
            </h3>
            <span className="text-xs text-[#7f8cae]">
              Live ledger of all feedback rewards, art sales & redemptions
            </span>
          </div>

          <div className="lunar-card overflow-hidden divide-y divide-[#e8ecf5]/10">
            {transactions.map((tx) => {
              const isPositive = tx.amount > 0;
              return (
                <div key={tx.id} className="p-4 flex items-center justify-between gap-4 hover:bg-[#e8ecf5]/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                      isPositive
                        ? 'bg-[#f2d98d]/15 text-[#f2d98d] border border-[#f2d98d]/30'
                        : 'bg-[#9fb4ff]/15 text-[#9fb4ff] border border-[#9fb4ff]/30'
                    }`}>
                      {isPositive ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>

                    <div>
                      <h4 className="text-xs sm:text-sm font-extrabold text-[#e8ecf5]">
                        {tx.title}
                      </h4>
                      <p className="text-[11px] text-[#b4bfd8]">
                        {tx.description}
                      </p>
                      <span className="text-[10px] text-[#7f8cae] font-mono">
                        {tx.timestamp ? new Date(tx.timestamp).toLocaleString() : new Date().toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`text-sm sm:text-base font-black ${
                      isPositive ? 'text-[#f2d98d]' : 'text-[#9fb4ff]'
                    }`}>
                      {isPositive ? `+${tx.amount}` : tx.amount} 🪙
                    </span>
                    <p className="text-[10px] uppercase font-bold text-[#7f8cae]">
                      {tx.type.replace('_', ' ')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: HOW THE ECONOMY WORKS (RULES & LIMITS) */}
      {activeSubTab === 'rules' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Rule 1: Feedback Rewards */}
            <div className="lunar-card p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#f2d98d]/15 border border-[#f2d98d]/25 text-[#f2d98d] flex items-center justify-center text-xl">
                💬
              </div>
              <h4 className="font-display text-lg font-bold text-[#e8ecf5]">
                Earn 4 Arsa Coins per 10 Feedbacks
              </h4>
              <p className="text-xs text-[#b4bfd8] leading-relaxed">
                Provide constructive critiques and feedback on fellow creators' artworks. Every 10th feedback milestone automatically credits <strong>+4 Arsa Coins</strong> directly to your wallet.
              </p>
              <div className="p-3 rounded-xl bg-[#f2d98d]/10 border border-[#f2d98d]/25 text-xs text-[#f2d98d] font-medium">
                🎯 <strong>Daily Limit:</strong> Up to 20 feedbacks per UTC day can earn coin progress to preserve critique depth.
              </div>
            </div>

            {/* Rule 2: Redemption */}
            <div className="lunar-card p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#9fb4ff]/15 border border-[#9fb4ff]/25 text-[#9fb4ff] flex items-center justify-center text-xl">
                💸
              </div>
              <h4 className="font-display text-lg font-bold text-[#e8ecf5]">
                Exchange 100 Coins for ₹10 Cash or Coupons
              </h4>
              <p className="text-xs text-[#b4bfd8] leading-relaxed">
                Convert your earned Arsa Coins into real ₹10 UPI transfers directly to Google Pay, PhonePe, Paytm, or redeem discount coupons for premium art materials, custom sketchbooks, and calligraphy inks.
              </p>
              <div className="p-3 rounded-xl bg-[#9fb4ff]/10 border border-[#9fb4ff]/25 text-xs text-[#9fb4ff] font-medium">
                ⚡ <strong>Instant Voucher Codes:</strong> Generated coupon codes have no expiration and can be copied in 1 click.
              </div>
            </div>

            {/* Rule 3: Buying & Selling Art */}
            <div className="lunar-card p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#9fb4ff]/15 border border-[#9fb4ff]/25 text-[#9fb4ff] flex items-center justify-center text-xl">
                🎨
              </div>
              <h4 className="font-display text-lg font-bold text-[#e8ecf5]">
                Monetize & Buy Original Art
              </h4>
              <p className="text-xs text-[#b4bfd8] leading-relaxed">
                When posting your paintings, drawings, or calligraphy plates, set a custom price in Arsa Coins (e.g. 30–100 🪙). Other users can buy your art, directly transferring coins to your balance.
              </p>
            </div>

            {/* Rule 4: Creator Badges */}
            <div className="lunar-card p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#f2d98d]/15 border border-[#f2d98d]/25 text-[#f2d98d] flex items-center justify-center text-xl">
                👑
              </div>
              <h4 className="font-display text-lg font-bold text-[#e8ecf5]">
                Pro Verification & Spotlight
              </h4>
              <p className="text-xs text-[#b4bfd8] leading-relaxed">
                Spend coins to unlock Verified Creator badges, gold profile borders, and get your portfolios featured in top trending search categories for 30 days.
              </p>
            </div>
          </div>

          {/* Quick Simulation / Demo Testing Bar */}
          <div className="lunar-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#f2d98d]" />
              <h4 className="text-xs font-black uppercase tracking-wider text-[#e8ecf5]">
                Interactive Test Controls (Test Feedback Streak & Coin Credit Instantly)
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => {
                  soundEffects.playCoinChime();
                  addCustomCoins(100, 'Test Wallet Deposit (+100 🪙)');
                }}
                className="py-2 px-3 rounded-xl lunar-moonrise-btn text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all tactile-btn"
              >
                <span>+100 Coins (For ₹10 Redeem Test)</span>
              </button>

              <button
                onClick={handleSimulateFeedback}
                className="py-2 px-3 rounded-xl lunar-silver-btn text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all tactile-btn"
              >
                <span>Simulate 1 Feedback (+1 Streak)</span>
              </button>

              <button
                onClick={() => {
                  soundEffects.playCelebration();
                  for (let i = 0; i < 10; i++) {
                    giveFeedback(simulatedPostId, `Detailed critique #${i + 1}: Excellent lighting balance!`);
                  }
                }}
                className="py-2 px-3 rounded-xl bg-[#9fb4ff]/20 hover:bg-[#9fb4ff]/30 border border-[#9fb4ff]/35 text-[#e8ecf5] text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-all tactile-btn"
              >
                <span>Trigger 10-Feedback Milestone (+4 🪙)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REDEEM CONFIRMATION MODAL */}
      {selectedRedeemReward && (
        <div className="fixed inset-0 z-50 bg-[#05070f]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="lunar-crater-surface rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{selectedRedeemReward.icon}</span>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#e8ecf5]">
                    Redeem {selectedRedeemReward.rewardValue}
                  </h3>
                  <p className="text-xs text-[#f2d98d] font-bold">
                    Cost: {selectedRedeemReward.costInCoins} Arsa Coins
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  soundEffects.playTap(0.85);
                  setSelectedRedeemReward(null);
                }}
                className="w-8 h-8 rounded-full bg-[#e8ecf5]/10 text-[#b4bfd8] hover:text-[#e8ecf5] flex items-center justify-center font-bold text-sm tactile-btn"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#b4bfd8]">
              {selectedRedeemReward.description}
            </p>

            {/* If Cash reward: Prompt for UPI ID */}
            {selectedRedeemReward.category === 'cash' && (
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#e8ecf5]">
                  Enter Your UPI ID (for instant ₹ transfer)
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-[#f2d98d] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={upiIdInput}
                    onChange={(e) => setUpiIdInput(e.target.value)}
                    placeholder="e.g. yourname@okhdfcbank or 9876543210@paytm"
                    className="w-full pl-10 pr-4 py-2.5 arsa-input text-xs"
                  />
                </div>
                <p className="text-[11px] text-[#7f8cae]">
                  Supported: Google Pay, PhonePe, Paytm, BHIM, Amazon Pay UPI.
                </p>
              </div>
            )}

            {redeemError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{redeemError}</span>
              </div>
            )}

            <div className="p-3 rounded-xl bg-[#05070f]/60 border border-[#e8ecf5]/12 text-xs flex items-center justify-between">
              <span className="text-[#b4bfd8]">Balance after redemption:</span>
              <span className="font-extrabold text-[#f2d98d]">
                {coinsBalance - selectedRedeemReward.costInCoins} Arsa Coins
              </span>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  soundEffects.playTap(0.9);
                  setSelectedRedeemReward(null);
                }}
                className="flex-1 py-2.5 rounded-xl border border-[#e8ecf5]/15 text-xs font-bold text-[#b4bfd8] hover:bg-[#e8ecf5]/5 tactile-btn"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmRedeem}
                className="flex-1 py-2.5 rounded-xl lunar-moonrise-btn text-xs font-black active:scale-95 transition-all tactile-btn"
              >
                Confirm & Redeem
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REDEEM SUCCESS MODAL */}
      {redeemSuccessClaim && (
        <div className="fixed inset-0 z-50 bg-[#05070f]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="lunar-crater-surface rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-scaleUp text-center">
            <div className="w-16 h-16 rounded-full bg-[#f2d98d]/15 border border-[#f2d98d]/30 text-[#f2d98d] flex items-center justify-center text-3xl mx-auto">
              🌙
            </div>

            <div className="space-y-1">
              <h3 className="font-display text-2xl font-bold text-[#e8ecf5]">
                Reward Successfully Claimed!
              </h3>
              <p className="text-xs text-[#f2d98d] font-bold">
                {redeemSuccessClaim.rewardValue}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#05070f]/75 border border-dashed border-[#9fb4ff]/35 space-y-2">
              <p className="text-[10px] text-[#7f8cae] uppercase font-mono tracking-wider">
                {redeemSuccessClaim.category === 'cash' ? 'UPI Payout Reference' : 'Your Discount Voucher Code'}
              </p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-base font-mono font-black text-[#e8ecf5]">
                  {redeemSuccessClaim.code}
                </span>
                <button
                  onClick={() => handleCopyCode(redeemSuccessClaim.code, 'modal_copy')}
                  className="p-1.5 rounded-lg bg-[#9fb4ff]/20 text-[#9fb4ff] hover:scale-105 tactile-btn"
                  title="Copy code"
                >
                  {copiedCodeId === 'modal_copy' ? <Check className="w-4 h-4 text-[#f2d98d]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {redeemSuccessClaim.upiId && (
              <p className="text-xs text-[#b4bfd8]">
                Transferred to: <strong className="text-[#9fb4ff]">{redeemSuccessClaim.upiId}</strong>
              </p>
            )}

            <button
              onClick={() => {
                soundEffects.playTap(1.0);
                setRedeemSuccessClaim(null);
                setActiveSubTab('claimed');
              }}
              className="w-full py-2.5 rounded-xl lunar-silver-btn text-xs font-bold shadow-md tactile-btn"
            >
              View in My Coupons Wallet
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

