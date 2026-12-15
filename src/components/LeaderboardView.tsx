import React, { useState, useMemo } from 'react';
import { useArsa } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import { generateProceduralAvatarSvg } from '../utils/proceduralArt';
import { LeaderboardCategory, LeaderboardTimeframe, LeaderboardEntry } from '../types';
import {
  Trophy,
  Crown,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Flame,
  Coins,
  Search,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Minus,
  Info,
  Medal,
  Award,
  Star,
  CheckCircle2,
  Gift
} from 'lucide-react';
import { ArtistLevelBadge } from './levels/ArtistLevelBadge';

export const LeaderboardView: React.FC = () => {
  const {
    currentUser,
    users,
    userXp,
    coinsBalance,
    dailyStreak,
    artistLevelInfo,
    setActiveTab,
    addCoins,
    t
  } = useArsa();

  const [category, setCategory] = useState<LeaderboardCategory>('xp');
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>('cycle');
  const [searchQuery, setSearchQuery] = useState('');
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [praisedUserIds, setPraisedUserIds] = useState<Record<string, boolean>>({});

  // Compute leaderboard entries based on users and real current user metrics
  const entries: LeaderboardEntry[] = useMemo(() => {
    // Build a base list combining system creators with current user if not already in list
    const allUsers = [...users];
    if (currentUser && !allUsers.some((u) => u.uid === currentUser.uid)) {
      allUsers.push(currentUser);
    }

    // Map each user to computed score based on active category
    const mapped: LeaderboardEntry[] = allUsers.map((u, idx) => {
      const isSelf = currentUser?.uid === u.uid;
      const effectiveXp = isSelf ? userXp : 12000 - idx * 850 + (u.likesCount % 500);
      const effectiveCoins = isSelf ? coinsBalance : 3400 - idx * 280 + (u.postsCount * 25);
      const effectiveCritiques = isSelf ? 28 : (u.expertReviewCount || (30 - idx * 2));
      const effectiveStreak = isSelf ? dailyStreak : Math.max(1, 35 - idx * 3);

      let score = effectiveXp;
      let scoreLabel = `${effectiveXp.toLocaleString()} XP`;
      let subMetric = `${u.postsCount || 12} artworks · ${u.expertRating || '4.9'} rating`;

      if (category === 'coins') {
        score = effectiveCoins;
        scoreLabel = `${effectiveCoins.toLocaleString()} 🌙`;
        subMetric = `${u.followersCount.toLocaleString()} patrons & collectors`;
      } else if (category === 'critiques') {
        score = effectiveCritiques;
        scoreLabel = `${effectiveCritiques} Critiques`;
        subMetric = `${Math.min(99, 85 + (idx % 14))}% helpful rating · Kindness Shield`;
      } else if (category === 'streaks') {
        score = effectiveStreak;
        scoreLabel = `${effectiveStreak} Days`;
        subMetric = `Unbroken Moon Phase · ${(effectiveStreak * 15).toLocaleString()} XP earned`;
      }

      // Royal ranks based on score tier
      let royalRank = 'Royal Luminary';
      if (idx === 0) royalRank = 'Crown Laureate';
      else if (idx === 1) royalRank = 'Grand Sovereign';
      else if (idx === 2) royalRank = 'High Chancellor';
      else if (idx < 6) royalRank = 'Royal Master';
      else if (idx < 12) royalRank = 'Distinguished Artisan';
      else royalRank = 'Apprentice Guild';

      // Trend indicator
      const trend: 'up' | 'down' | 'same' = idx % 3 === 0 ? 'up' : idx % 3 === 1 ? 'same' : 'down';

      return {
        id: u.uid,
        rank: 0, // Will be computed after sorting
        userId: u.uid,
        username: u.username,
        displayName: u.displayName,
        avatarUrl: u.avatarUrl || generateProceduralAvatarSvg(u.uid, u.displayName),
        level: Math.max(1, Math.min(10, Math.floor(effectiveXp / 1500) + 1)),
        levelTitle: u.isExpert ? 'Master Mentor' : 'Creative Creator',
        badge: u.isExpert ? 'Expert Mentor' : 'Studio Artisan',
        verifiedCreator: Boolean(u.verifiedCreator || u.isExpert),
        score,
        scoreLabel,
        subMetric,
        royalRank,
        trend,
        specialty: u.expertSpecialty || 'Visual Arts & Creative Composition',
        critiqueCount: effectiveCritiques,
        streakDays: effectiveStreak
      };
    });

    // Sort descending by score
    mapped.sort((a, b) => b.score - a.score);

    // Assign 1-indexed ranks
    return mapped.map((item, index) => ({
      ...item,
      rank: index + 1
    }));
  }, [users, currentUser, userXp, coinsBalance, dailyStreak, category]);

  // Filtered entries by search
  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return entries;
    const q = searchQuery.toLowerCase();
    return entries.filter(
      (e) =>
        e.displayName.toLowerCase().includes(q) ||
        e.username.toLowerCase().includes(q) ||
        e.royalRank.toLowerCase().includes(q) ||
        (e.specialty && e.specialty.toLowerCase().includes(q))
    );
  }, [entries, searchQuery]);

  // Current user position
  const currentUserEntry = useMemo(() => {
    if (!currentUser) return null;
    return entries.find((e) => e.userId === currentUser.uid);
  }, [entries, currentUser]);

  // Top 3 Podium
  const podiumTop3 = useMemo(() => {
    return [
      entries[1] || null, // 2nd (Left)
      entries[0] || null, // 1st (Center, Elevated)
      entries[2] || null  // 3rd (Right)
    ];
  }, [entries]);

  const handlePraiseUser = (userId: string, name: string) => {
    if (praisedUserIds[userId]) return;
    soundEffects.playCoinChime();
    setPraisedUserIds((prev) => ({ ...prev, [userId]: true }));
    // Reward giver with a small token of gratitude
    addCoins(2, `Praise token given to ${name}`);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-6">
      {/* 1. Header Banner */}
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-[var(--bg-elevated)] via-[var(--bg-elevated)]/90 to-[var(--surface-subtle)] border border-[var(--border-subtle)] p-5 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[var(--gold-accent)]/20 text-[var(--gold-accent)] border border-[var(--gold-accent)]/30">
                <Trophy className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--gold-accent)]">
                Arsa Sanctuary Rankings
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-[var(--text-primary)]">
              Royal Hall of Luminaries
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Celebrating creators, dedicated patrons, and constructive mentors who enrich the moonlit creative sanctuary.
            </p>
          </div>

          {/* Quick Action Button for Perks Info */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap(1.0);
                setShowInfoModal(true);
              }}
              className="px-3.5 py-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Info className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Royal Perks & Scoring</span>
            </button>
          </div>
        </div>

        {/* Ambient subtle glow background */}
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-[var(--gold-accent)]/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* 2. Category Filter & Timeframe Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Category Tabs */}
        <div className="flex items-center gap-1 p-1 bg-[var(--surface-subtle)] rounded-[var(--radius-control)] border border-[var(--border-subtle)] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap(0.95);
              setCategory('xp');
            }}
            className={`px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              category === 'xp'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Artist XP</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap(0.95);
              setCategory('coins');
            }}
            className={`px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              category === 'coins'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>Coin Champions</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap(0.95);
              setCategory('critiques');
            }}
            className={`px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              category === 'critiques'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Helpful Critics</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap(0.95);
              setCategory('streaks');
            }}
            className={`px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              category === 'streaks'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Streak Masters</span>
          </button>
        </div>

        {/* Timeframe Filter */}
        <div className="flex items-center gap-1 p-1 bg-[var(--surface-subtle)] rounded-[var(--radius-control)] border border-[var(--border-subtle)] shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap(0.9);
              setTimeframe('cycle');
            }}
            className={`px-2.5 py-1 rounded-[var(--radius-control)] text-xs font-medium transition-all cursor-pointer ${
              timeframe === 'cycle'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Moon Cycle
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap(0.9);
              setTimeframe('season');
            }}
            className={`px-2.5 py-1 rounded-[var(--radius-control)] text-xs font-medium transition-all cursor-pointer ${
              timeframe === 'season'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Season
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap(0.9);
              setTimeframe('all');
            }}
            className={`px-2.5 py-1 rounded-[var(--radius-control)] text-xs font-medium transition-all cursor-pointer ${
              timeframe === 'all'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            All-Time
          </button>
        </div>
      </div>

      {/* 3. Top 3 Royal Podium Display */}
      {filteredEntries.length >= 3 && !searchQuery && (
        <div className="grid grid-cols-3 gap-2 sm:gap-4 items-end pt-6 pb-2">
          {/* #2 Rank (Left) */}
          {podiumTop3[0] && (
            <div className="flex flex-col items-center text-center p-3 sm:p-5 rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shadow-sm relative group hover:border-[var(--border-hover)] transition-all">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-800 dark:text-slate-100 flex items-center justify-center font-bold text-xs shadow mb-2">
                2
              </div>
              <div className="relative mb-2">
                <img
                  src={podiumTop3[0].avatarUrl}
                  alt={podiumTop3[0].displayName}
                  className="w-14 h-14 sm:w-18 sm:h-18 rounded-full border-2 border-slate-300 dark:border-slate-600 shadow-md object-cover"
                />
                <span className="absolute -bottom-1 -right-1 p-1 bg-[var(--surface-subtle)] rounded-full shadow border border-[var(--border-subtle)]">
                  <Medal className="w-3.5 h-3.5 text-slate-400" />
                </span>
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-[var(--text-primary)] truncate max-w-full">
                {podiumTop3[0].displayName}
              </h3>
              <p className="text-[10px] text-[var(--text-muted)] truncate max-w-full">
                @{podiumTop3[0].username}
              </p>
              <div className="mt-2 px-2 py-0.5 rounded-full bg-[var(--surface-subtle)] text-[11px] sm:text-xs font-mono font-bold text-[var(--text-primary)] tabular-nums">
                {podiumTop3[0].scoreLabel}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 font-semibold">
                Silver Laureate
              </span>
            </div>
          )}

          {/* #1 Rank (Center, Elevated) */}
          {podiumTop3[1] && (
            <div className="flex flex-col items-center text-center p-4 sm:p-6 rounded-[var(--radius-card)] bg-gradient-to-b from-[var(--gold-accent)]/15 via-[var(--bg-elevated)] to-[var(--bg-elevated)] border-2 border-[var(--gold-accent)]/40 shadow-md relative -translate-y-3 sm:-translate-y-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[var(--gold-accent)] text-slate-950 flex items-center justify-center font-black text-sm shadow-lg mb-2">
                <Crown className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </div>
              <div className="relative mb-2">
                <img
                  src={podiumTop3[1].avatarUrl}
                  alt={podiumTop3[1].displayName}
                  className="w-16 h-16 sm:w-22 sm:h-22 rounded-full border-3 border-[var(--gold-accent)] shadow-xl object-cover"
                />
                <span className="absolute -bottom-1 -right-1 p-1.5 bg-[var(--gold-accent)] text-slate-950 rounded-full shadow-md">
                  <Star className="w-3.5 h-3.5 fill-current" />
                </span>
              </div>
              <h3 className="font-serif font-black text-sm sm:text-base text-[var(--text-primary)] truncate max-w-full">
                {podiumTop3[1].displayName}
              </h3>
              <p className="text-[10px] sm:text-xs text-[var(--gold-accent)] font-semibold truncate max-w-full">
                @{podiumTop3[1].username}
              </p>
              <div className="mt-2.5 px-3 py-1 rounded-full bg-[var(--gold-accent)]/20 text-xs sm:text-sm font-mono font-black text-[var(--gold-accent)] tabular-nums shadow-sm border border-[var(--gold-accent)]/40">
                {podiumTop3[1].scoreLabel}
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[var(--gold-accent)] mt-1.5">
                Crown Sovereign
              </span>
            </div>
          )}

          {/* #3 Rank (Right) */}
          {podiumTop3[2] && (
            <div className="flex flex-col items-center text-center p-3 sm:p-5 rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shadow-sm relative group hover:border-[var(--border-hover)] transition-all">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-700/80 text-amber-100 flex items-center justify-center font-bold text-xs shadow mb-2">
                3
              </div>
              <div className="relative mb-2">
                <img
                  src={podiumTop3[2].avatarUrl}
                  alt={podiumTop3[2].displayName}
                  className="w-14 h-14 sm:w-18 sm:h-18 rounded-full border-2 border-amber-600/70 shadow-md object-cover"
                />
                <span className="absolute -bottom-1 -right-1 p-1 bg-[var(--surface-subtle)] rounded-full shadow border border-[var(--border-subtle)]">
                  <Award className="w-3.5 h-3.5 text-amber-500" />
                </span>
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-[var(--text-primary)] truncate max-w-full">
                {podiumTop3[2].displayName}
              </h3>
              <p className="text-[10px] text-[var(--text-muted)] truncate max-w-full">
                @{podiumTop3[2].username}
              </p>
              <div className="mt-2 px-2 py-0.5 rounded-full bg-[var(--surface-subtle)] text-[11px] sm:text-xs font-mono font-bold text-[var(--text-primary)] tabular-nums">
                {podiumTop3[2].scoreLabel}
              </div>
              <span className="text-[10px] text-amber-600 dark:text-amber-400 mt-1 font-semibold">
                Bronze Laureate
              </span>
            </div>
          )}
        </div>
      )}

      {/* 4. Current User Standings Card */}
      {currentUserEntry && (
        <div className="rounded-[var(--radius-card)] bg-gradient-to-r from-[var(--accent-primary)]/15 via-[var(--bg-elevated)] to-[var(--bg-elevated)] border-2 border-[var(--accent-primary)]/40 p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)] flex items-center justify-center font-mono font-black text-sm shrink-0 shadow">
              #{currentUserEntry.rank}
            </div>
            <div className="relative shrink-0">
              <img
                src={currentUserEntry.avatarUrl}
                alt={currentUserEntry.displayName}
                className="w-10 h-10 rounded-full border border-[var(--border-subtle)] object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-sm text-[var(--text-primary)] truncate">
                  Your Sanctuary Standing
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-[var(--accent-primary)]/20 text-[var(--accent-primary)] font-bold">
                  {currentUserEntry.royalRank}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] truncate">
                Level {artistLevelInfo.currentLevel.level} {artistLevelInfo.currentLevel.title} · Top {Math.max(1, Math.round((currentUserEntry.rank / entries.length) * 100))}% of active artists
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
            <div className="text-right">
              <span className="text-xs font-mono font-black text-[var(--accent-primary)] tabular-nums block">
                {currentUserEntry.scoreLabel}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] block">
                +{artistLevelInfo.nextLevel ? `${artistLevelInfo.nextLevel.minXp - userXp} XP to next rank` : 'Max Rank Achieved'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap(1.0);
                setActiveTab('critique_rooms');
              }}
              className="px-3 py-1.5 rounded-[var(--radius-control)] lunar-silver-btn text-xs font-bold cursor-pointer shrink-0"
            >
              Climb Higher
            </button>
          </div>
        </div>
      )}

      {/* 5. Search Bar & Roster Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-serif font-bold text-[var(--text-primary)]">
            Full Ranked Roster
          </h2>
          <span className="text-xs text-[var(--text-muted)] font-mono">
            ({filteredEntries.length} Creators)
          </span>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search creator, rank, or style..."
            className="w-full pl-8 pr-3 py-1.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] focus:border-[var(--accent-primary)] text-xs text-[var(--text-primary)] outline-none transition-colors"
          />
        </div>
      </div>

      {/* 6. Ranked List Table / Cards */}
      <div className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-hidden divide-y divide-[var(--border-subtle)] shadow-sm">
        {filteredEntries.map((item) => {
          const isCurrentUser = currentUser?.uid === item.userId;
          const isPraised = Boolean(praisedUserIds[item.userId]);

          return (
            <div
              key={item.id}
              className={`p-3 sm:p-4 flex items-center justify-between gap-3 transition-colors ${
                isCurrentUser
                  ? 'bg-[var(--accent-primary)]/10 font-medium'
                  : 'hover:bg-[var(--surface-subtle)]/60'
              }`}
            >
              {/* Left: Rank + Trend + Avatar + Details */}
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                {/* Rank Badge */}
                <div className="w-7 sm:w-8 flex flex-col items-center justify-center shrink-0">
                  <span className={`font-mono text-xs sm:text-sm font-black tabular-nums ${
                    item.rank === 1
                      ? 'text-[var(--gold-accent)]'
                      : item.rank === 2
                      ? 'text-slate-400'
                      : item.rank === 3
                      ? 'text-amber-600'
                      : 'text-[var(--text-muted)]'
                  }`}>
                    #{item.rank}
                  </span>
                  {/* Trend Indicator */}
                  {item.trend === 'up' && (
                    <span className="text-emerald-500 flex items-center text-[9px]">
                      <ChevronUp className="w-3 h-3" />
                    </span>
                  )}
                  {item.trend === 'down' && (
                    <span className="text-rose-400 flex items-center text-[9px]">
                      <ChevronDown className="w-3 h-3" />
                    </span>
                  )}
                  {item.trend === 'same' && (
                    <span className="text-[var(--text-muted)] flex items-center text-[9px]">
                      <Minus className="w-3 h-3" />
                    </span>
                  )}
                </div>

                {/* Avatar */}
                <div className="relative shrink-0">
                  <img
                    src={item.avatarUrl}
                    alt={item.displayName}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[var(--border-subtle)] object-cover shadow-sm"
                  />
                  {item.verifiedCreator && (
                    <span className="absolute -bottom-1 -right-1 bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-full p-0.5 shadow">
                      <CheckCircle2 className="w-3 h-3" />
                    </span>
                  )}
                </div>

                {/* Name & Specialty */}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-xs sm:text-sm text-[var(--text-primary)] truncate">
                      {item.displayName}
                    </span>
                    {isCurrentUser && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-bold">
                        YOU
                      </span>
                    )}
                    <span className="text-[10px] text-[var(--text-muted)] hidden md:inline truncate">
                      @{item.username}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] sm:text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                    <span className="font-medium text-[var(--accent-primary)]">
                      {item.royalRank}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.subMetric}</span>
                  </div>
                </div>
              </div>

              {/* Right: Score + Interactive CTA */}
              <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                <div className="text-right">
                  <span className="font-mono font-bold text-xs sm:text-sm text-[var(--text-primary)] tabular-nums block">
                    {item.scoreLabel}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-[var(--text-muted)] block capitalize">
                    {category === 'xp' ? 'Creative XP' : category === 'coins' ? 'Patron Wealth' : category === 'critiques' ? 'Mentor Score' : 'Daily Streak'}
                  </span>
                </div>

                {/* Praise / Tip Button */}
                {!isCurrentUser && (
                  <button
                    type="button"
                    onClick={() => handlePraiseUser(item.userId, item.displayName)}
                    disabled={isPraised}
                    title={isPraised ? 'Praise sent!' : 'Send Praise & Tip'}
                    className={`px-2.5 py-1.5 rounded-[var(--radius-control)] text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                      isPraised
                        ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 cursor-default'
                        : 'bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isPraised ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Praised</span>
                      </>
                    ) : (
                      <>
                        <Gift className="w-3.5 h-3.5 text-[var(--gold-accent)]" />
                        <span className="hidden sm:inline">Praise</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {filteredEntries.length === 0 && (
          <div className="p-8 text-center space-y-2">
            <Trophy className="w-8 h-8 text-[var(--text-muted)] mx-auto opacity-50" />
            <h3 className="font-bold text-sm text-[var(--text-primary)]">
              No Luminaries Found
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              No creators matched your search query. Try clearing the filter.
            </p>
          </div>
        )}
      </div>

      {/* 7. Explainer Modal */}
      {showInfoModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setShowInfoModal(false)}
        >
          <div
            className="w-full max-w-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-[var(--radius-card)] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-[var(--gold-accent)]" />
                <h3 className="font-serif font-black text-lg text-[var(--text-primary)]">
                  Royal Ranking & Honor System
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInfoModal(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              <p>
                The Royal Leaderboard celebrates positive artistic contributions across four core sanctuary pillars:
              </p>

              <div className="space-y-2 pt-1">
                <div className="p-2.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                  <span className="font-bold text-[var(--text-primary)] block">🌟 Artist XP & Mastery</span>
                  <span>Earned by publishing artworks, completing daily practices, and advancing artist levels.</span>
                </div>

                <div className="p-2.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                  <span className="font-bold text-[var(--text-primary)] block">🌙 Lunar Coin Champions</span>
                  <span>Reflects marketplace sales, edition releases, and generous patron support in the economy.</span>
                </div>

                <div className="p-2.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                  <span className="font-bold text-[var(--text-primary)] block">🛡️ Helpful Critique Mentors</span>
                  <span>Awarded for detailed, constructive critiques governed by our zero-toxicity Kindness Shield.</span>
                </div>

                <div className="p-2.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                  <span className="font-bold text-[var(--text-primary)] block">⚡ Creative Streak Masters</span>
                  <span>Rewarding sustained daily artistic discipline and weekly challenge milestones.</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <span className="font-bold text-[var(--gold-accent)] block mb-1">
                  Royal Luminary Perks (Top 10)
                </span>
                <ul className="list-disc list-inside space-y-0.5 text-xs text-[var(--text-muted)]">
                  <li>0% Marketplace commission waiver on limited editions</li>
                  <li>Golden laurel halo badge on your public creator page</li>
                  <li>Front-page spotlight on every new moon cycle</li>
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInfoModal(false)}
              className="w-full py-2.5 rounded-[var(--radius-control)] lunar-silver-btn text-xs font-black cursor-pointer"
            >
              Close Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
