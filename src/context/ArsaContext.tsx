import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Role,
  User,
  Post,
  ArtBook,
  ExpertReview,
  AppNotification,
  Comment,
  NavTab,
  FeedFilter,
  ArtworkCategory,
  Report,
  ReportReason,
  ReportStatus,
  AuditLog,
  PrimaryRole,
  StaffPermission,
  StaffAccount,
  MarketplaceModerationItem,
  PlatformSettings,
  TopArtist,
  CoinTransaction,
  RedeemReward,
  ClaimedReward,
  ArtistLevel,
  Achievement,
  XpActivity,
  CritiqueRequest,
  StructuredCritique,
  CritiqueAspect,
  GrowthMilestone,
  GrowthComparison,
  ArtistGrowthSummary,
  ArtemisAnalysis,
  ArtemisMultiImageComparison,
  AdaptivePreferences,
  AppLanguage,
  ChatMessage,
  ChatThread,
  CommissionRequest,
  CreatorPageConfig,
  CustomThemeInput,
  OfflineQueuedAction,
  OnboardingState,
  SavedSearchRule,
  SmartNotificationPreferences,
  StudioTeam,
  TeamMemberRole,
  ThemeDefinition,
  ThemeId,
  UndoToastItem,
  UserRoleFocus,
  VerifiedCreatorApplication
} from '../types';
import {
  BUILT_IN_THEME_LIST,
  applyThemeToDocument,
  buildCustomTheme,
  resolveThemeById
} from '../config/themes';
import { translate, TranslationKey } from '../utils/i18n';
import { trackEvent } from '../utils/analytics';
import {
  cacheRecentPage,
  enqueueOfflineAction,
  readOfflineQueue,
  writeOfflineQueue
} from '../utils/offlineQueue';
import { matchesSavedSearch } from '../utils/savedSearchMatcher';
import { FeatureFlags, getFeatureFlags } from '../config/featureFlags';
import {
  INITIAL_USERS,
  INITIAL_POSTS,
  INITIAL_BOOKS,
  INITIAL_EXPERT_REVIEWS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TOP_ARTISTS,
  INITIAL_TRENDING_TAGS,
  INITIAL_REDEEM_REWARDS,
  INITIAL_TRANSACTIONS,
  INITIAL_CLAIMED_REWARDS,
  ARTIST_LEVELS,
  getArtistLevelInfo,
  INITIAL_ACHIEVEMENTS,
  INITIAL_XP_ACTIVITIES,
  INITIAL_CRITIQUE_REQUESTS,
  INITIAL_STRUCTURED_CRITIQUES,
  INITIAL_GROWTH_MILESTONES,
  INITIAL_GROWTH_COMPARISONS,
  INITIAL_GROWTH_COMPARISON,
  INITIAL_ARTIST_GROWTH_SUMMARY
} from '../data/mockData';
import { soundEffects } from '../utils/audioEffects';
import { generateProceduralAvatarSvg } from '../utils/proceduralArt';
import {
  getUtcDayKey,
  getNextUtcMidnight,
  isClaimedForUtcDay,
  computeClockSkewOffset
} from '../utils/dailyRewardTimer';

export const DAILY_FEEDBACK_LIMIT = 20;
export const FEEDBACKS_PER_REWARD = 10;
export const COINS_PER_10_FEEDBACKS = 4;

export interface DailyRewardState {
  lastClaimedAt: string | null;
  nextResetAt: number;
  serverOffsetMs: number;
  claimedToday: boolean;
  streak: number;
  utcDayKey: string;
  isLoading: boolean;
  isClaiming: boolean;
  error: string | null;
}

export interface FeedbackToastInfo {
  show: boolean;
  coins: number;
  message: string;
  isMilestone: boolean;
}

export interface XpToastInfo {
  show: boolean;
  xpGained: number;
  actionTitle: string;
  levelUp?: boolean;
  newLevelTitle?: string;
  unlockedBadge?: string;
}

interface ArsaContextType {
  currentUser: User | null;
  users: User[];
  posts: Post[];
  books: ArtBook[];
  expertReviews: ExpertReview[];
  notifications: AppNotification[];
  reports: Report[];
  savedPostIds: string[];
  savedBookIds: string[];
  likedPostIds: string[];
  likedBookIds: string[];
  followingUserIds: string[];
  followedUserIds: string[];
  blockedUserIds: string[];
  topArtists: TopArtist[];
  trendingTags: string[];
  
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  
  feedFilter: FeedFilter;
  setFeedFilter: (filter: FeedFilter) => void;
  
  selectedCategory: ArtworkCategory | 'All';
  setSelectedCategory: (cat: ArtworkCategory | 'All') => void;
  
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  viewingPost: Post | null;
  setViewingPost: (post: Post | null) => void;
  
  viewingBook: ArtBook | null;
  setViewingBook: (book: ArtBook | null) => void;
  
  viewingUserUid: string | null;
  setViewingUserUid: (uid: string | null) => void;
  
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;

  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;

  viewModeFrame: 'mobile' | 'responsive';
  setViewModeFrame: (mode: 'mobile' | 'responsive') => void;

  // Arsa Coins & Rewards System
  coinsBalance: number;
  feedbackStreakProgress: number;
  dailyFeedbackCount: number;
  dailyFeedbackLimit: number;
  totalFeedbacksGiven: number;
  totalCoinsEarned: number;
  transactions: CoinTransaction[];
  claimedRewards: ClaimedReward[];
  redeemRewardsList: RedeemReward[];
  purchasedPostIds: string[];
  feedbackToast: FeedbackToastInfo | null;
  setFeedbackToast: (toast: FeedbackToastInfo | null) => void;

  // 1. Artist Levels & XP
  userXp: number;
  artistLevelInfo: ReturnType<typeof getArtistLevelInfo>;
  achievements: Achievement[];
  xpActivities: XpActivity[];
  xpToast: XpToastInfo | null;
  setXpToast: (toast: XpToastInfo | null) => void;
  awardXp: (amount: number, actionTitle: string, targetTitle?: string, icon?: string) => void;
  unlockAchievement: (achievementId: string) => void;

  // 2. Critique Rooms
  critiqueRequests: CritiqueRequest[];
  structuredCritiques: Record<string, StructuredCritique[]>;
  selectedCritiqueRequestId: string | null;
  setSelectedCritiqueRequestId: (id: string | null) => void;
  submitCritiqueRequest: (
    data: {
      title: string;
      description: string;
      imageUrl: string;
      category: ArtworkCategory;
      feedbackAspects: CritiqueAspect[];
      specificQuestions: string;
      postId?: string;
    },
    requestArtemisNow?: boolean
  ) => CritiqueRequest;
  submitStructuredCritique: (
    critiqueRequestId: string,
    data: {
      whatWorks: string;
      whatCouldImprove: string;
      suggestion: string;
      aspectRatings?: Record<string, number>;
    }
  ) => void;
  toggleHelpfulCritique: (critiqueRequestId: string, critiqueId: string) => void;
  replyToCritique: (
    critiqueRequestId: string,
    critiqueId: string,
    content: string,
    isArtistResponse?: boolean
  ) => void;
  requestArtemisCritiqueForRequest: (critiqueRequestId: string) => Promise<StructuredCritique | null>;

  // 3. Arsa Growth Journey
  growthMilestones: GrowthMilestone[];
  growthComparison: GrowthComparison;
  growthComparisons: GrowthComparison[];
  artistGrowthSummary: ArtistGrowthSummary;
  artemisGrowthSummary: string;
  refreshArtemisGrowthSynthesis: () => Promise<ArtistGrowthSummary | null>;
  generateArtemisGrowthSynthesis: () => Promise<ArtistGrowthSummary | null>;
  addGrowthMilestone: (milestone: Omit<GrowthMilestone, 'id'>) => void;

  // 4. Artemis Analysis History & Multi-Image Comparison
  artemisHistory: ArtemisAnalysis[];
  saveArtemisAnalysis: (analysis: ArtemisAnalysis) => void;
  deleteArtemisAnalysis: (analysisId: string) => void;
  clearArtemisHistory: () => void;
  multiImageComparisons: ArtemisMultiImageComparison[];
  saveMultiImageComparison: (comparison: ArtemisMultiImageComparison) => void;

  // 5. User Privacy & Multi-Account Authentication
  privacySettings: {
    isPublic: boolean;
    allowAiAnalysis: boolean;
    allowSketchReference: boolean;
    showLevelBadge: boolean;
    emailDigests: boolean;
  };
  updatePrivacySettings: (settings: Partial<{
    isPublic: boolean;
    allowAiAnalysis: boolean;
    allowSketchReference: boolean;
    showLevelBadge: boolean;
    emailDigests: boolean;
  }>) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalMode: 'login' | 'signup' | 'switch_account' | 'forgot_password';
  setAuthModalMode: (mode: 'login' | 'signup' | 'switch_account' | 'forgot_password') => void;
  openAuthModal: (mode?: 'login' | 'signup' | 'switch_account' | 'forgot_password') => void;
  switchAccount: (userId: string) => boolean;
  deleteAccount: (userId: string) => boolean;

  // Actions
  giveFeedback: (
    postId: string,
    feedbackText: string,
    aspectRatings?: Record<string, number>
  ) => {
    success: boolean;
    coinsAwarded: number;
    newStreak: number;
    message: string;
    isLimitReached: boolean;
  };
  buyArtwork: (postId: string) => { success: boolean; message: string };
  redeemReward: (rewardId: string, upiId?: string) => { success: boolean; message: string; claim?: ClaimedReward };
  dailyRewardStatus: DailyRewardState;
  refreshDailyRewardStatus: () => Promise<void>;
  claimDailyBonus: () => Promise<{ success: boolean; message: string }>;
  addCustomCoins: (amount: number, reason: string) => void;
  addCoins: (amount: number, reason: string) => void;

  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signup: (username: string, email: string, pass: string, displayName?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  
  toggleLikePost: (postId: string) => void;
  toggleSavePost: (postId: string) => void;
  toggleLikeBook: (bookId: string) => void;
  toggleSaveBook: (bookId: string) => void;
  toggleFollowUser: (targetUid: string) => void;
  
  addPost: (post: Omit<Post, 'id' | 'createdAt' | 'likesCount' | 'commentsCount' | 'savesCount' | 'authorId' | 'authorUsername' | 'authorDisplayName' | 'authorAvatar'>) => Post;
  addBook: (book: Omit<ArtBook, 'id' | 'createdAt' | 'likesCount' | 'commentsCount' | 'savesCount' | 'authorId' | 'authorUsername' | 'authorDisplayName' | 'authorAvatar'>) => ArtBook;
  
  comments: Record<string, Comment[]>;
  addComment: (targetId: string, targetType: 'post' | 'book', content: string) => void;
  deleteComment: (targetId: string, commentId: string) => void;
  
  requestFeedback: (postId: string, question: string, aspects: string[]) => void;
  addExpertReview: (review: Omit<ExpertReview, 'id' | 'createdAt'>) => void;
  requestAiExpertFeedback: (postId: string, question?: string, aspects?: string[]) => Promise<ExpertReview | null>;
  
  reportContent: (targetId: string, targetType: 'post' | 'comment' | 'user', reason: Report['reason'], details?: string) => void;
  blockUser: (targetUid: string) => void;
  deletePost: (postId: string) => { success: boolean; message?: string };
  verifyExpert: (userUid: string, specialty: string) => void;
  
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markNotificationsAsRead: () => void;

  // RBAC & Staff/Admin Security
  staffAdminSession: {
    token: string;
    user: {
      uid: string;
      username: string;
      displayName: string;
      email: string;
      role: Role;
      primaryRole: PrimaryRole;
      permissions: StaffPermission[];
      twoFactorEnabled?: boolean;
    };
    expiresAt: number;
  } | null;
  isStaffOrAdmin: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  hasStaffPermission: (permission: StaffPermission) => boolean;
  isStaffAdminPortalOpen: boolean;
  setIsStaffAdminPortalOpen: (open: boolean) => void;
  staffAdminLogin: (identifier: string, password: string, twoFactorCode?: string) => Promise<{ success: boolean; requires2FA?: boolean; user?: any; error?: string }>;
  staffAdminLogout: () => Promise<void>;

  // User Reporting Modal & System
  isReportModalOpen: boolean;
  setIsReportModalOpen: (open: boolean) => void;
  reportModalTarget: {
    targetId: string;
    targetType: 'post' | 'comment' | 'user' | 'marketplace';
    targetTitle?: string;
    targetPreviewUrl?: string;
    targetAuthorUsername?: string;
  } | null;
  openReportModal: (target: {
    targetId: string;
    targetType: 'post' | 'comment' | 'user' | 'marketplace';
    targetTitle?: string;
    targetPreviewUrl?: string;
    targetAuthorUsername?: string;
  }) => void;
  closeReportModal: () => void;
  submitUserReport: (data: {
    targetId: string;
    targetType: 'post' | 'comment' | 'user' | 'marketplace';
    targetTitle?: string;
    targetPreviewUrl?: string;
    targetAuthorUsername?: string;
    reason: ReportReason;
    details?: string;
  }) => Promise<{ success: boolean; reportId?: string; message: string; error?: string }>;

  // Startup Splash Animation
  isStartupSplashOpen: boolean;
  setIsStartupSplashOpen: (open: boolean) => void;
  replayStartupAnimation: () => void;

  // ==========================================
  // 6. PROFESSIONAL UPGRADE APIS
  // ==========================================
  featureFlags: FeatureFlags;
  activeTheme: ThemeDefinition;
  builtInThemes: ThemeDefinition[];
  customThemes: ThemeDefinition[];
  adaptivePrefs: AdaptivePreferences;
  updateAdaptivePrefs: (updates: Partial<AdaptivePreferences>) => void;
  setThemeId: (themeId: ThemeId) => void;
  saveCustomTheme: (input: CustomThemeInput) => ThemeDefinition;
  deleteCustomTheme: (themeId: string) => void;
  viewingProfileThemeId: ThemeId | null;
  setViewingProfileThemeId: (themeId: ThemeId | null) => void;

  t: (key: TranslationKey) => string;
  setLanguage: (lang: AppLanguage) => void;

  onboardingState: OnboardingState;
  completeOnboardingIntake: (roleFocus: UserRoleFocus, interests: ArtworkCategory[]) => void;
  reopenOnboarding: () => void;
  dismissFeatureTip: (tipId: string) => void;

  isOnline: boolean;
  offlineQueue: OfflineQueuedAction[];
  flushOfflineQueue: () => Promise<void>;

  undoToasts: UndoToastItem[];
  pushToast: (toast: Omit<UndoToastItem, 'id' | 'createdAt'>) => void;
  dismissToast: (id: string) => void;

  smartNotifPrefs: SmartNotificationPreferences;
  updateSmartNotifPrefs: (updates: Partial<SmartNotificationPreferences>) => void;
  isQuietHoursActive: boolean;

  savedSearches: SavedSearchRule[];
  createSavedSearch: (rule: Omit<SavedSearchRule, 'id' | 'userId' | 'createdAt'>) => Promise<SavedSearchRule>;
  deleteSavedSearch: (id: string) => void;
  toggleSavedSearchAlert: (id: string) => void;

  creatorConfig: CreatorPageConfig;
  updateCreatorConfig: (updates: Partial<CreatorPageConfig>) => Promise<void>;
  submitCommissionRequest: (data: Omit<CommissionRequest, 'id' | 'status' | 'createdAt' | 'clientUid'>) => Promise<{ success: boolean; message: string }>;
  verifiedApp: VerifiedCreatorApplication | null;
  submitVerifiedCreatorApp: (data: { portfolioUrl: string; socialHandle: string; statement: string }) => Promise<{ success: boolean; message: string }>;

  teams: StudioTeam[];
  activeTeamId: string | null;
  setActiveTeamId: (id: string | null) => void;
  createStudioTeam: (data: { name: string; handle: string; tagline: string; accentThemeId?: ThemeId }) => Promise<{ success: boolean; team?: StudioTeam; error?: string }>;
  inviteStudioMember: (teamId: string, member: { username: string; displayName: string; role: TeamMemberRole }) => Promise<{ success: boolean; error?: string }>;

  chatThreads: ChatThread[];
  typingByThread: Record<string, string[]>;
  wsConnected: boolean;
  sendChatMessage: (threadId: string, text: string, imageUrl?: string) => Promise<void>;
  markThreadRead: (threadId: string) => Promise<void>;
  emitTyping: (threadId: string, isTyping: boolean) => void;
  createChatThread: (title: string, isGroup: boolean, participantIds: string[]) => Promise<ChatThread | null>;

  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  isShortcutsModalOpen: boolean;
  setIsShortcutsModalOpen: (open: boolean) => void;
  isActivityCentreOpen: boolean;
  setIsActivityCentreOpen: (open: boolean) => void;
  isGiftingModalOpen: boolean;
  setIsGiftingModalOpen: (open: boolean) => void;
  isDraftsModalOpen: boolean;
  setIsDraftsModalOpen: (open: boolean) => void;
  isSuggestIdeaModalOpen: boolean;
  setIsSuggestIdeaModalOpen: (open: boolean) => void;
  isDataControlModalOpen: boolean;
  setIsDataControlModalOpen: (open: boolean) => void;
  exportUserDataJson: () => string;
}

const ArsaContext = createContext<ArsaContextType | undefined>(undefined);

export const ArsaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Persistence key
  const STORAGE_KEY = 'arsa_2_app_state_v1';

  // Load stored state or defaults
  const getInitialState = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to read stored state', e);
    }
    return null;
  };

  const stored = getInitialState();

  const [users, setUsers] = useState<User[]>(Array.isArray(stored?.users) ? stored.users : INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(stored?.currentUser || INITIAL_USERS[0]);
  const [posts, setPosts] = useState<Post[]>(Array.isArray(stored?.posts) ? stored.posts : INITIAL_POSTS);
  const [books, setBooks] = useState<ArtBook[]>(Array.isArray(stored?.books) ? stored.books : INITIAL_BOOKS);
  const [expertReviews, setExpertReviews] = useState<ExpertReview[]>(Array.isArray(stored?.expertReviews) ? stored.expertReviews : INITIAL_EXPERT_REVIEWS);
  const [notifications, setNotifications] = useState<AppNotification[]>(Array.isArray(stored?.notifications) ? stored.notifications : INITIAL_NOTIFICATIONS);
  const [reports, setReports] = useState<Report[]>(Array.isArray(stored?.reports) ? stored.reports : []);

  const [savedPostIds, setSavedPostIds] = useState<string[]>(Array.isArray(stored?.savedPostIds) ? stored.savedPostIds : ['post_sunset']);
  const [savedBookIds, setSavedBookIds] = useState<string[]>(Array.isArray(stored?.savedBookIds) ? stored.savedBookIds : ['book_1']);
  const [likedPostIds, setLikedPostIds] = useState<string[]>(Array.isArray(stored?.likedPostIds) ? stored.likedPostIds : ['post_sunset', 'post_lost_kingdom']);
  const [likedBookIds, setLikedBookIds] = useState<string[]>(Array.isArray(stored?.likedBookIds) ? stored.likedBookIds : ['book_1']);
  const [followingUserIds, setFollowingUserIds] = useState<string[]>(Array.isArray(stored?.followingUserIds) ? stored.followingUserIds : ['user_anya', 'user_2']);
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>(Array.isArray(stored?.blockedUserIds) ? stored.blockedUserIds : []);

  // Coins, Rewards & Marketplace State (100 starting Arsa Coins)
  const initialUtcDay = getUtcDayKey();
  const storedDailyFeedbackUtcDay = typeof stored?.dailyFeedbackUtcDay === 'string' ? stored.dailyFeedbackUtcDay : initialUtcDay;
  const [dailyFeedbackUtcDay, setDailyFeedbackUtcDay] = useState<string>(initialUtcDay);
  const [coinsBalance, setCoinsBalance] = useState<number>(typeof stored?.coinsBalance === 'number' ? stored.coinsBalance : 100);
  const [feedbackStreakProgress, setFeedbackStreakProgress] = useState<number>(typeof stored?.feedbackStreakProgress === 'number' ? stored.feedbackStreakProgress : 7);
  const [dailyFeedbackCount, setDailyFeedbackCount] = useState<number>(
    storedDailyFeedbackUtcDay === initialUtcDay && typeof stored?.dailyFeedbackCount === 'number'
      ? stored.dailyFeedbackCount
      : 0
  );
  const [totalFeedbacksGiven, setTotalFeedbacksGiven] = useState<number>(typeof stored?.totalFeedbacksGiven === 'number' ? stored.totalFeedbacksGiven : 27);
  const [totalCoinsEarned, setTotalCoinsEarned] = useState<number>(typeof stored?.totalCoinsEarned === 'number' ? stored.totalCoinsEarned : 100);
  const [transactions, setTransactions] = useState<CoinTransaction[]>(Array.isArray(stored?.transactions) ? stored.transactions : INITIAL_TRANSACTIONS);
  const [claimedRewards, setClaimedRewards] = useState<ClaimedReward[]>(Array.isArray(stored?.claimedRewards) ? stored.claimedRewards : INITIAL_CLAIMED_REWARDS);
  const [purchasedPostIds, setPurchasedPostIds] = useState<string[]>(Array.isArray(stored?.purchasedPostIds) ? stored.purchasedPostIds : ['post_silent_beauty']);
  const [feedbackToast, setFeedbackToast] = useState<FeedbackToastInfo | null>(null);
  const [dailyRewardByUser, setDailyRewardByUser] = useState<Record<string, { lastClaimedAt: string | null; streak: number }>>(
    stored?.dailyRewardByUser && typeof stored.dailyRewardByUser === 'object' ? stored.dailyRewardByUser : {}
  );
  const [dailyRewardStatus, setDailyRewardStatus] = useState<DailyRewardState>(() => {
    const uid = stored?.currentUser?.uid || INITIAL_USERS[0].uid;
    const localRec = stored?.dailyRewardByUser?.[uid];
    const now = Date.now();
    return {
      lastClaimedAt: localRec?.lastClaimedAt ?? null,
      nextResetAt: getNextUtcMidnight(now),
      serverOffsetMs: 0,
      claimedToday: isClaimedForUtcDay(localRec?.lastClaimedAt, now),
      streak: typeof localRec?.streak === 'number' ? localRec.streak : 0,
      utcDayKey: getUtcDayKey(now),
      isLoading: false,
      isClaiming: false,
      error: null
    };
  });

  // 1. Artist Levels & XP State
  const [userXp, setUserXp] = useState<number>(typeof stored?.userXp === 'number' ? stored.userXp : 2450); // Level 4 Artisan by default
  const [achievements, setAchievements] = useState<Achievement[]>(Array.isArray(stored?.achievements) ? stored.achievements : INITIAL_ACHIEVEMENTS);
  const [xpActivities, setXpActivities] = useState<XpActivity[]>(Array.isArray(stored?.xpActivities) ? stored.xpActivities : INITIAL_XP_ACTIVITIES);
  const [xpToast, setXpToast] = useState<XpToastInfo | null>(null);

  // 2. Critique Rooms State
  const [critiqueRequests, setCritiqueRequests] = useState<CritiqueRequest[]>(
    Array.isArray(stored?.critiqueRequests) ? stored.critiqueRequests : INITIAL_CRITIQUE_REQUESTS
  );
  const [structuredCritiques, setStructuredCritiques] = useState<Record<string, StructuredCritique[]>>(
    stored?.structuredCritiques || INITIAL_STRUCTURED_CRITIQUES
  );
  const [selectedCritiqueRequestId, setSelectedCritiqueRequestId] = useState<string | null>(null);

  // 3. Arsa Growth Journey State
  const [growthMilestones, setGrowthMilestones] = useState<GrowthMilestone[]>(
    Array.isArray(stored?.growthMilestones) ? stored.growthMilestones : INITIAL_GROWTH_MILESTONES
  );
  const [growthComparisons, setGrowthComparisons] = useState<GrowthComparison[]>(
    Array.isArray(stored?.growthComparisons) ? stored.growthComparisons : INITIAL_GROWTH_COMPARISONS
  );
  const [growthComparison, setGrowthComparison] = useState<GrowthComparison>(
    stored?.growthComparison || INITIAL_GROWTH_COMPARISON
  );
  const [artistGrowthSummary, setArtistGrowthSummary] = useState<ArtistGrowthSummary>(
    stored?.artistGrowthSummary || INITIAL_ARTIST_GROWTH_SUMMARY
  );

  const [topArtists] = useState<TopArtist[]>(INITIAL_TOP_ARTISTS);
  const [trendingTags] = useState<string[]>(INITIAL_TRENDING_TAGS);
  const [redeemRewardsList] = useState<RedeemReward[]>(INITIAL_REDEEM_REWARDS);

  const [comments, setComments] = useState<Record<string, Comment[]>>(stored?.comments || {
    'post_sunset': [
      {
        id: 'c_1',
        targetId: 'post_sunset',
        targetType: 'post',
        authorId: 'user_2',
        authorUsername: 'cyber_illustrator',
        authorDisplayName: 'Elena Vance',
        authorAvatar: generateProceduralAvatarSvg('user_2', 'Elena Vance'),
        content: 'The pigment saturation on this gold and purple sky is absolutely stunning! The light gradient is so serene.',
        likesCount: 12,
        createdAt: '2026-08-14T11:00:00Z'
      }
    ]
  });

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('trending');
  const [selectedCategory, setSelectedCategory] = useState<ArtworkCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [viewingPost, setViewingPost] = useState<Post | null>(null);
  const [viewingBook, setViewingBook] = useState<ArtBook | null>(null);
  const [viewingUserUid, setViewingUserUid] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [viewModeFrame, setViewModeFrame] = useState<'mobile' | 'responsive'>('responsive');
  const [isStartupSplashOpen, setIsStartupSplashOpen] = useState<boolean>(true);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState<boolean>(false);
  const [isActivityCentreOpen, setIsActivityCentreOpen] = useState<boolean>(false);
  const [isGiftingModalOpen, setIsGiftingModalOpen] = useState<boolean>(false);
  const [isDraftsModalOpen, setIsDraftsModalOpen] = useState<boolean>(false);
  const [isSuggestIdeaModalOpen, setIsSuggestIdeaModalOpen] = useState<boolean>(false);
  const [isDataControlModalOpen, setIsDataControlModalOpen] = useState<boolean>(false);

  const featureFlags = getFeatureFlags();

  const prefersDarkOSInit =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true;
  const prefersReducedMotionInit =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  const [prefersDarkOS, setPrefersDarkOS] = useState<boolean>(prefersDarkOSInit);

  const [customThemes, setCustomThemes] = useState<ThemeDefinition[]>(
    Array.isArray(stored?.customThemes) ? stored.customThemes : []
  );

  const [adaptivePrefsByUser, setAdaptivePrefsByUser] = useState<Record<string, AdaptivePreferences>>(
    stored?.adaptivePrefsByUser && typeof stored.adaptivePrefsByUser === 'object' ? stored.adaptivePrefsByUser : {}
  );

  const defaultAdaptivePrefs: AdaptivePreferences = {
    density: 'comfortable',
    textScale: 'md',
    reduceMotion: prefersReducedMotionInit,
    soundEnabled: !soundEffects.getIsMuted(),
    userRoleFocus: 'artist',
    interests: ['Digital Art', 'Calligraphy', 'Illustration'],
    language: 'en',
    matchDeviceTheme: false,
    selectedThemeId: 'royal-night'
  };

  const activeUid = currentUser?.uid || 'guest';
  const adaptivePrefs: AdaptivePreferences = {
    ...defaultAdaptivePrefs,
    ...(adaptivePrefsByUser[activeUid] || {})
  };

  const [viewingProfileThemeId, setViewingProfileThemeId] = useState<ThemeId | null>(null);

  const effectiveThemeId = viewingProfileThemeId || adaptivePrefs.selectedThemeId;
  const activeTheme = resolveThemeById(
    effectiveThemeId,
    customThemes,
    !viewingProfileThemeId && adaptivePrefs.matchDeviceTheme,
    prefersDarkOS
  );

  const isDarkMode = activeTheme.isDark;
  const setIsDarkMode = (dark: boolean) => {
    updateAdaptivePrefs({
      matchDeviceTheme: false,
      selectedThemeId: dark ? 'royal-night' : 'ivory-gallery'
    });
  };

  const [onboardingState, setOnboardingState] = useState<OnboardingState>(
    stored?.onboardingState || { completedIntake: false, dismissedTips: [], welcomeCoinsGranted: true }
  );

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueuedAction[]>(() => readOfflineQueue());
  const [undoToasts, setUndoToasts] = useState<UndoToastItem[]>([]);

  const [smartNotifPrefs, setSmartNotifPrefs] = useState<SmartNotificationPreferences>(
    stored?.smartNotifPrefs || {
      quietHoursEnabled: false,
      quietStart: '22:00',
      quietEnd: '07:00',
      enabledTypes: {
        like: true,
        comment: true,
        reply: true,
        follow: true,
        expert_review: true,
        feedback_request: true,
        new_post: true,
        saved_search: true,
        message: true,
        system: true
      }
    }
  );

  const [savedSearches, setSavedSearches] = useState<SavedSearchRule[]>(
    Array.isArray(stored?.savedSearches)
      ? stored.savedSearches
      : [
          {
            id: 'ss_seed_1',
            userId: 'current_user',
            label: 'Eclipse & Midnight Ink',
            query: 'moon',
            category: 'All',
            moonPhase: 'eclipse',
            maxCoins: 120,
            alertsEnabled: true,
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
          }
        ]
  );

  const [creatorConfigByUser, setCreatorConfigByUser] = useState<Record<string, CreatorPageConfig>>(
    stored?.creatorConfigByUser || {}
  );
  const creatorConfig: CreatorPageConfig = {
    uid: activeUid,
    customSlug: currentUser?.username || 'creator',
    headline: currentUser?.bio || 'Celestial Artist & Creator on Arsa',
    pinnedPostId: posts.find((p) => p.authorId === activeUid)?.id,
    profileThemeId: (currentUser?.profileThemeId as ThemeId) || adaptivePrefs.selectedThemeId || 'royal-night',
    hireMeEnabled: true,
    commissionStartingCoins: 120,
    turnaroundDays: 5,
    links: [
      { id: 'lnk_1', label: 'Arsa Portfolio', url: `https://arsa.art/u/${currentUser?.username || 'creator'}` }
    ],
    ...(creatorConfigByUser[activeUid] || {})
  };

  const [verifiedApp, setVerifiedApp] = useState<VerifiedCreatorApplication | null>(
    stored?.verifiedApp || null
  );
  const [teams, setTeams] = useState<StudioTeam[]>(Array.isArray(stored?.teams) ? stored.teams : []);
  const [activeTeamId, setActiveTeamId] = useState<string | null>(stored?.activeTeamId || null);

  const [chatThreads, setChatThreads] = useState<ChatThread[]>(
    Array.isArray(stored?.chatThreads) ? stored.chatThreads : []
  );
  const [typingByThread, setTypingByThread] = useState<Record<string, string[]>>({});
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const wsRef = React.useRef<WebSocket | null>(null);

  const replayStartupAnimation = () => {
    setIsStartupSplashOpen(true);
  };

  // Watch OS color-scheme changes for "Match my device"
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setPrefersDarkOS(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Apply CSS design tokens live without reload
  useEffect(() => {
    applyThemeToDocument(activeTheme, {
      density: adaptivePrefs.density,
      textScale: adaptivePrefs.textScale,
      reduceMotion: adaptivePrefs.reduceMotion
    });
  }, [activeTheme, adaptivePrefs.density, adaptivePrefs.textScale, adaptivePrefs.reduceMotion]);

  // Cache recently viewed page + clear profile theme override when leaving profile
  useEffect(() => {
    cacheRecentPage(activeTab, {
      visitedAt: new Date().toISOString(),
      postCount: posts.length
    });
    if (activeTab !== 'profile' && viewingProfileThemeId) {
      setViewingProfileThemeId(null);
    }
    trackEvent('page_view', { tab: activeTab });
  }, [activeTab]);

  // Global keyboard shortcuts (Ctrl/Cmd + K for Command Palette, ? for Shortcuts)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      } else if (
        e.key === '?' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((document.activeElement?.tagName || '').toUpperCase())
      ) {
        e.preventDefault();
        setIsShortcutsModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Computed Artist Level info
  const artistLevelInfo = getArtistLevelInfo(userXp);

  // Save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        users,
        currentUser,
        posts,
        books,
        expertReviews,
        notifications,
        reports,
        savedPostIds,
        savedBookIds,
        likedPostIds,
        likedBookIds,
        followingUserIds,
        blockedUserIds,
        comments,
        coinsBalance,
        feedbackStreakProgress,
        dailyFeedbackCount,
        dailyFeedbackUtcDay,
        dailyRewardByUser,
        totalFeedbacksGiven,
        totalCoinsEarned,
        transactions,
        claimedRewards,
        purchasedPostIds,
        userXp,
        achievements,
        xpActivities,
        critiqueRequests,
        structuredCritiques,
        growthMilestones,
        growthComparison,
        artistGrowthSummary,
        customThemes,
        adaptivePrefsByUser,
        onboardingState,
        smartNotifPrefs,
        savedSearches,
        creatorConfigByUser,
        verifiedApp,
        teams,
        activeTeamId,
        chatThreads
      }));
    } catch (e) {
      console.warn('Failed to save state to localStorage', e);
    }
  }, [
    users, currentUser, posts, books, expertReviews, notifications,
    reports, savedPostIds, savedBookIds, likedPostIds, likedBookIds,
    followingUserIds, blockedUserIds, comments,
    coinsBalance, feedbackStreakProgress, dailyFeedbackCount, dailyFeedbackUtcDay, dailyRewardByUser,
    totalFeedbacksGiven, totalCoinsEarned, transactions, claimedRewards, purchasedPostIds,
    userXp, achievements, xpActivities, critiqueRequests, structuredCritiques,
    growthMilestones, growthComparison, artistGrowthSummary,
    customThemes, adaptivePrefsByUser, onboardingState, smartNotifPrefs, savedSearches,
    creatorConfigByUser, verifiedApp, teams, activeTeamId, chatThreads
  ]);

  // ==========================================
  // XP & ARTIST LEVEL ACTIONS
  // ==========================================

  const awardXp = (amount: number, actionTitle: string, targetTitle?: string, icon: string = '✨') => {
    if (!currentUser || amount <= 0) return;

    const oldLevelInfo = getArtistLevelInfo(userXp);
    const newXpTotal = userXp + amount;
    const newLevelInfo = getArtistLevelInfo(newXpTotal);

    setUserXp(newXpTotal);

    const newActivity: XpActivity = {
      id: 'xp_act_' + Date.now(),
      action: actionTitle,
      xpGained: amount,
      timestamp: new Date().toISOString(),
      targetTitle,
      icon
    };
    setXpActivities(prev => [newActivity, ...prev]);

    const isLevelUp = newLevelInfo.currentLevel.level > oldLevelInfo.currentLevel.level;

    if (isLevelUp) {
      soundEffects.playLevelUp();
      const notif: AppNotification = {
        id: 'notif_lvl_' + Date.now(),
        recipientId: currentUser.uid,
        actorId: 'artemis_ai',
        actorUsername: 'Artemis AI',
        actorAvatar: generateProceduralAvatarSvg('artemis_ai', 'Artemis AI'),
        type: 'expert_review',
        targetId: 'level_up',
        targetType: 'post',
        message: `🌟 Celestial Ascendance! You reached Level ${newLevelInfo.currentLevel.level} — ${newLevelInfo.currentLevel.title}! New creator perks unlocked.`,
        isRead: false,
        createdAt: new Date().toISOString()
      };
      setNotifications(prev => [notif, ...prev]);

      // Check level achievements
      if (newLevelInfo.currentLevel.level >= 3) {
        unlockAchievement('ach_rising_star');
      }
      if (newLevelInfo.currentLevel.level >= 7) {
        unlockAchievement('ach_luminary');
      }
    } else {
      soundEffects.playCoinChime();
    }

    setXpToast({
      show: true,
      xpGained: amount,
      actionTitle,
      levelUp: isLevelUp,
      newLevelTitle: isLevelUp ? `Level ${newLevelInfo.currentLevel.level} — ${newLevelInfo.currentLevel.title}` : undefined
    });
  };

  const unlockAchievement = (achievementId: string) => {
    setAchievements(prev => prev.map(a => {
      if (a.id === achievementId && !a.unlocked) {
        soundEffects.playMoonChime();
        const updated = {
          ...a,
          unlocked: true,
          unlockedAt: new Date().toISOString(),
          currentProgress: a.maxProgress
        };
        // Award achievement reward XP
        if (a.xpReward > 0) {
          awardXp(a.xpReward, `Unlocked "${a.title}" Achievement`, undefined, a.icon);
        }
        return updated;
      }
      return a;
    }));
  };

  // ==========================================
  // CRITIQUE ROOMS ACTIONS
  // ==========================================

  const submitCritiqueRequest = (
    data: {
      title: string;
      description: string;
      imageUrl: string;
      category: ArtworkCategory;
      feedbackAspects: CritiqueAspect[];
      specificQuestions: string;
      postId?: string;
    },
    requestArtemisNow: boolean = false
  ): CritiqueRequest => {
    const currentArtistLevel = artistLevelInfo.currentLevel;

    const newRequest: CritiqueRequest = {
      id: 'crit_req_' + Date.now(),
      postId: data.postId,
      title: data.title,
      description: data.description,
      imageUrl: data.imageUrl,
      category: data.category,
      artistId: currentUser?.uid || 'user_guest',
      artistUsername: currentUser?.username || 'creator',
      artistDisplayName: currentUser?.displayName || 'Creative Creator',
      artistAvatar: currentUser?.avatarUrl || generateProceduralAvatarSvg(currentUser?.uid || 'creator', currentUser?.displayName || 'Creator'),
      artistLevel: currentArtistLevel.level,
      artistLevelTitle: currentArtistLevel.title,
      feedbackAspects: data.feedbackAspects,
      specificQuestions: data.specificQuestions,
      status: 'open',
      critiquesCount: 0,
      artemisReviewed: false,
      createdAt: new Date().toISOString()
    };

    setCritiqueRequests(prev => [newRequest, ...prev]);
    setStructuredCritiques(prev => ({
      ...prev,
      [newRequest.id]: []
    }));

    // Award XP for posting critique request (+150 XP)
    awardXp(150, 'Submitted Critique Request', data.title, '🎨');

    // If instant Artemis review requested, trigger generation
    if (requestArtemisNow) {
      setTimeout(() => {
        requestArtemisCritiqueForRequest(newRequest.id);
      }, 500);
    }

    return newRequest;
  };

  const submitStructuredCritique = (
    critiqueRequestId: string,
    data: {
      whatWorks: string;
      whatCouldImprove: string;
      suggestion: string;
      aspectRatings?: Record<string, number>;
    }
  ) => {
    if (!currentUser) return;

    const currentLevel = artistLevelInfo.currentLevel;

    const newCritique: StructuredCritique = {
      id: 'scrit_' + Date.now(),
      critiqueRequestId,
      authorId: currentUser.uid,
      authorUsername: currentUser.username,
      authorDisplayName: currentUser.displayName,
      authorAvatar: currentUser.avatarUrl,
      authorLevel: currentLevel.level,
      authorLevelTitle: currentLevel.title,
      isArtemisReview: false,
      whatWorks: data.whatWorks,
      whatCouldImprove: data.whatCouldImprove,
      suggestion: data.suggestion,
      aspectRatings: data.aspectRatings,
      helpfulVotes: 0,
      helpfulUserIds: [],
      replies: [],
      createdAt: new Date().toISOString()
    };

    setStructuredCritiques(prev => ({
      ...prev,
      [critiqueRequestId]: [newCritique, ...(prev[critiqueRequestId] || [])]
    }));

    setCritiqueRequests(prev => prev.map(req => {
      if (req.id === critiqueRequestId) {
        return {
          ...req,
          critiquesCount: req.critiquesCount + 1,
          status: 'reviewed'
        };
      }
      return req;
    }));

    // Award +75 XP for giving constructive peer feedback!
    awardXp(75, 'Constructive Critique Given', 'Critique Room Feedback', '💬');

    // Also increment daily feedback progress & give coins if applicable
    giveFeedback('critique_' + critiqueRequestId, `${data.whatWorks} | ${data.whatCouldImprove} | ${data.suggestion}`);

    // Update Helpful Artist achievement progress
    setAchievements(prev => prev.map(a => {
      if (a.id === 'ach_helpful_artist') {
        const nextProg = a.currentProgress + 1;
        if (nextProg >= a.maxProgress && !a.unlocked) {
          unlockAchievement('ach_helpful_artist');
        }
        return { ...a, currentProgress: Math.min(a.maxProgress, nextProg) };
      }
      return a;
    }));
  };

  const toggleHelpfulCritique = (critiqueRequestId: string, critiqueId: string) => {
    if (!currentUser) return;

    setStructuredCritiques(prev => {
      const list = prev[critiqueRequestId] || [];
      const updated = list.map(c => {
        if (c.id === critiqueId) {
          const hasVoted = c.helpfulUserIds.includes(currentUser.uid);
          const newVoters = hasVoted
            ? c.helpfulUserIds.filter(id => id !== currentUser.uid)
            : [...c.helpfulUserIds, currentUser.uid];
          
          if (!hasVoted) {
            soundEffects.playCoinChime();
            // If upvoted and not oneself, award +50 XP to critique author
            if (c.authorId === currentUser.uid) {
              awardXp(50, 'Received Helpful Vote on Critique', undefined, '🌟');
            }
          }

          return {
            ...c,
            helpfulVotes: newVoters.length,
            helpfulUserIds: newVoters
          };
        }
        return c;
      });
      return { ...prev, [critiqueRequestId]: updated };
    });
  };

  const replyToCritique = (
    critiqueRequestId: string,
    critiqueId: string,
    content: string,
    isArtistResponse: boolean = false
  ) => {
    if (!currentUser || !content.trim()) return;

    const newReply = {
      id: 'reply_' + Date.now(),
      critiqueId,
      authorId: currentUser.uid,
      authorUsername: currentUser.username,
      authorDisplayName: currentUser.displayName,
      authorAvatar: currentUser.avatarUrl,
      isArtistResponse,
      content: content.trim(),
      createdAt: new Date().toISOString()
    };

    setStructuredCritiques(prev => {
      const list = prev[critiqueRequestId] || [];
      const updated = list.map(c => {
        if (c.id === critiqueId) {
          return {
            ...c,
            replies: [...(c.replies || []), newReply]
          };
        }
        return c;
      });
      return { ...prev, [critiqueRequestId]: updated };
    });

    soundEffects.playSwoosh();
  };

  const requestArtemisCritiqueForRequest = async (critiqueRequestId: string): Promise<StructuredCritique | null> => {
    const req = critiqueRequests.find(r => r.id === critiqueRequestId);
    if (!req) return null;

    soundEffects.playArtemisBowRelease();

    try {
      const response = await fetch('/api/critique/artemis-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: req.title,
          description: req.description,
          category: req.category,
          feedbackAspects: req.feedbackAspects,
          specificQuestions: req.specificQuestions,
          imageUrl: req.imageUrl
        })
      });

      const data = await response.json();
      const resCritique = data.critique;

      const artemisCritique: StructuredCritique = {
        id: 'scrit_artemis_' + Date.now(),
        critiqueRequestId,
        authorId: 'artemis_ai',
        authorUsername: 'artemis_oracle',
        authorDisplayName: 'Artemis Goddess AI',
        authorAvatar: generateProceduralAvatarSvg('artemis_ai', 'Artemis AI'),
        authorLevel: 7,
        authorLevelTitle: 'Luminary AI Patron',
        isArtemisReview: true,
        whatWorks: resCritique.whatWorks,
        whatCouldImprove: resCritique.whatCouldImprove,
        suggestion: resCritique.suggestion,
        artemisNextStep: resCritique.artemisNextStep,
        aspectRatings: resCritique.aspectRatings,
        helpfulVotes: 5,
        helpfulUserIds: ['user_anya', 'user_2'],
        replies: [],
        createdAt: new Date().toISOString()
      };

      setStructuredCritiques(prev => ({
        ...prev,
        [critiqueRequestId]: [artemisCritique, ...(prev[critiqueRequestId] || [])]
      }));

      setCritiqueRequests(prev => prev.map(r => {
        if (r.id === critiqueRequestId) {
          return {
            ...r,
            artemisReviewed: true,
            critiquesCount: r.critiquesCount + 1,
            status: 'reviewed'
          };
        }
        return r;
      }));

      // Award +100 XP for Artemis Review
      awardXp(100, 'Completed Artemis Divine Review', req.title, '🤖');
      unlockAchievement('ach_artemis_approved');

      return artemisCritique;
    } catch (e) {
      console.warn('Failed to fetch Artemis critique:', e);
      return null;
    }
  };

  // ==========================================
  // ARSA GROWTH JOURNEY ACTIONS
  // ==========================================

  const addGrowthMilestone = (milestoneData: Omit<GrowthMilestone, 'id'>) => {
    const newMilestone: GrowthMilestone = {
      ...milestoneData,
      id: 'milestone_' + Date.now()
    };
    setGrowthMilestones(prev => [...prev, newMilestone]);
    awardXp(milestoneData.xpEarnedAtMilestone || 200, `Achieved Milestone: "${milestoneData.artworkTitle}"`, undefined, '🏆');
  };

  const refreshArtemisGrowthSynthesis = async (): Promise<ArtistGrowthSummary | null> => {
    soundEffects.playArtemisBowRelease();
    try {
      const response = await fetch('/api/artemis/growth-synthesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artistName: currentUser?.displayName || 'Creator',
          milestones: growthMilestones
        })
      });
      const data = await response.json();
      if (data.synthesis) {
        setArtistGrowthSummary(data.synthesis);
        soundEffects.playMoonChime();
        return data.synthesis;
      }
    } catch (err) {
      console.warn('Failed to refresh Artemis growth synthesis:', err);
    }
    return null;
  };

  const [artemisHistory, setArtemisHistory] = useState<ArtemisAnalysis[]>(
    Array.isArray(stored?.artemisHistory) ? stored.artemisHistory : []
  );
  const [multiImageComparisons, setMultiImageComparisons] = useState<ArtemisMultiImageComparison[]>(
    Array.isArray(stored?.multiImageComparisons) ? stored.multiImageComparisons : []
  );
  const [privacySettings, setPrivacySettings] = useState<{
    isPublic: boolean;
    allowAiAnalysis: boolean;
    allowSketchReference: boolean;
    showLevelBadge: boolean;
    emailDigests: boolean;
  }>(
    stored?.privacySettings || {
      isPublic: true,
      allowAiAnalysis: true,
      allowSketchReference: true,
      showLevelBadge: true,
      emailDigests: false,
    }
  );

  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | 'switch_account' | 'forgot_password'>('login');

  const openAuthModal = (mode: 'login' | 'signup' | 'switch_account' | 'forgot_password' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const saveArtemisAnalysis = (analysis: ArtemisAnalysis) => {
    setArtemisHistory((prev) => [analysis, ...prev.filter((a) => a.id !== analysis.id)].slice(0, 50));
    soundEffects.playArtemisHarp();
    awardXp(80, 'Completed Artemis Oracle Art Consultation', analysis.artworkTitle, '🏹');
  };

  const deleteArtemisAnalysis = (analysisId: string) => {
    setArtemisHistory((prev) => prev.filter((a) => a.id !== analysisId));
    soundEffects.playTrash();
  };

  const clearArtemisHistory = () => {
    setArtemisHistory([]);
    soundEffects.playTrash();
  };

  const saveMultiImageComparison = (comparison: ArtemisMultiImageComparison) => {
    setMultiImageComparisons((prev) => [comparison, ...prev].slice(0, 20));
    soundEffects.playMoonChime();
    awardXp(120, 'Synthesized Portfolio Growth Comparison', 'Multi-Artwork Study', '📜');
  };

  const updatePrivacySettings = (updates: Partial<typeof privacySettings>) => {
    setPrivacySettings((prev) => ({ ...prev, ...updates }));
    soundEffects.playTap(1.0);
  };

  const switchAccount = (targetUid: string): boolean => {
    const targetUser = users.find((u) => u.uid === targetUid);
    if (!targetUser) return false;

    setCurrentUser(targetUser);
    soundEffects.playMoonChime();
    setIsAuthModalOpen(false);
    return true;
  };

  const deleteAccount = (userId: string): boolean => {
    if (users.length <= 1) {
      return false; // Prevent deleting the very last account
    }

    const remainingUsers = users.filter((u) => u.uid !== userId);
    setUsers(remainingUsers);

    if (currentUser?.uid === userId) {
      setCurrentUser(remainingUsers[0] || null);
    }
    soundEffects.playTrash();
    return true;
  };

  // Auth actions
  const login = async (emailOrUsername: string, pass: string) => {
    const trimmed = emailOrUsername.trim().toLowerCase();
    const existing = users.find(
      (u) => u.email.toLowerCase() === trimmed || u.username.toLowerCase() === trimmed
    );
    if (existing) {
      setCurrentUser(existing);
      soundEffects.playMoonChime();
      setIsAuthModalOpen(false);
      return { success: true };
    }
    const newUid = 'user_' + Date.now();
    const newUser: User = {
      uid: newUid,
      username: trimmed.split('@')[0] || 'creator',
      displayName: trimmed.split('@')[0] || 'Creative Creator',
      email: trimmed.includes('@') ? trimmed : `${trimmed}@arsa.art`,
      bio: 'Creator on Arsa platform. Ready to share, learn, and grow under the moonlit sky.',
      avatarUrl: generateProceduralAvatarSvg(newUid, trimmed.split('@')[0] || 'Creator'),
      isExpert: false,
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      likesCount: 0,
      role: 'user',
      joinedAt: new Date().toISOString(),
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    soundEffects.playMoonChime();
    setIsAuthModalOpen(false);
    return { success: true };
  };

  const signup = async (username: string, email: string, pass: string, displayName?: string) => {
    const cleanUsername = username.trim().toLowerCase();
    if (users.some((u) => u.username.toLowerCase() === cleanUsername)) {
      return { success: false, error: 'Username is already taken by another artisan.' };
    }
    const newUid = 'user_' + Date.now();
    const newUser: User = {
      uid: newUid,
      username: cleanUsername,
      displayName: displayName?.trim() || username,
      email: email.trim().toLowerCase(),
      bio: 'Calligrapher, Illustrator & Visual Artist exploring the celestial studio on Arsa.',
      avatarUrl: generateProceduralAvatarSvg(cleanUsername, displayName?.trim() || username),
      isExpert: false,
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      likesCount: 0,
      role: 'user',
      joinedAt: new Date().toISOString(),
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    awardXp(150, 'Completed Profile & Account Setup', 'Welcome to Arsa', '🌙');
    soundEffects.playMoonChime();
    setIsAuthModalOpen(false);
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    soundEffects.playSwoosh();
    setFeedbackToast({
      show: true,
      coins: 0,
      message: '👋 Logged out successfully. Exploring Arsa in Guest Mode.',
      isMilestone: false
    });
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.uid === updated.uid ? updated : u)));
    awardXp(50, 'Updated Artist Profile & Bio', undefined, '✨');
  };

  const deletePost = (postId: string): { success: boolean; message?: string } => {
    const postToDelete = posts.find((p) => p.id === postId);
    if (!postToDelete) {
      return { success: false, message: 'Artwork not found.' };
    }

    // Ownership check: only the author or an admin can delete the artwork
    if (currentUser && currentUser.uid !== postToDelete.authorId && currentUser.role !== 'admin') {
      return {
        success: false,
        message: 'Security Restriction: You can only delete artwork that you authored.',
      };
    }

    setPosts((prev) => prev.filter((p) => p.id !== postId));
    soundEffects.playTrash();
    pushToast({
      message: `Deleted "${postToDelete.title}"`,
      undoLabel: 'Restore',
      variant: 'warning',
      onUndo: () => {
        setPosts((prev) => [postToDelete, ...prev]);
      }
    });
    return { success: true, message: 'Artwork deleted successfully.' };
  };

  // Interactions
  const toggleLikePost = (postId: string) => {
    if (!currentUser) return;
    const isLiked = likedPostIds.includes(postId);
    const newLiked = isLiked
      ? likedPostIds.filter(id => id !== postId)
      : [...likedPostIds, postId];
    setLikedPostIds(newLiked);

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          likesCount: isLiked ? Math.max(0, p.likesCount - 1) : p.likesCount + 1
        };
      }
      return p;
    }));

    if (!isLiked) {
      soundEffects.playHeartPop();
    }
  };

  const toggleSavePost = (postId: string) => {
    if (!currentUser) return;
    const isSaved = savedPostIds.includes(postId);
    const newSaved = isSaved
      ? savedPostIds.filter(id => id !== postId)
      : [...savedPostIds, postId];
    setSavedPostIds(newSaved);

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          savesCount: isSaved ? Math.max(0, p.savesCount - 1) : p.savesCount + 1
        };
      }
      return p;
    }));

    if (!isSaved) {
      soundEffects.playSwoosh();
    }
  };

  const toggleLikeBook = (bookId: string) => {
    if (!currentUser) return;
    const isLiked = likedBookIds.includes(bookId);
    setLikedBookIds(isLiked ? likedBookIds.filter(id => id !== bookId) : [...likedBookIds, bookId]);
    setBooks(prev => prev.map(b => b.id === bookId ? { ...b, likesCount: isLiked ? Math.max(0, b.likesCount - 1) : b.likesCount + 1 } : b));
  };

  const toggleSaveBook = (bookId: string) => {
    if (!currentUser) return;
    const isSaved = savedBookIds.includes(bookId);
    setSavedBookIds(isSaved ? savedBookIds.filter(id => id !== bookId) : [...savedBookIds, bookId]);
    setBooks(prev => prev.map(b => b.id === bookId ? { ...b, savesCount: isSaved ? Math.max(0, b.savesCount - 1) : b.savesCount + 1 } : b));
  };

  const toggleFollowUser = (targetUid: string) => {
    if (!currentUser || targetUid === currentUser.uid) return;
    const isFollowing = followingUserIds.includes(targetUid);
    setFollowingUserIds(isFollowing ? followingUserIds.filter(id => id !== targetUid) : [...followingUserIds, targetUid]);
    soundEffects.playTap(1.1);
  };

  const addPost = (postData: Omit<Post, 'id' | 'createdAt' | 'likesCount' | 'commentsCount' | 'savesCount' | 'authorId' | 'authorUsername' | 'authorDisplayName' | 'authorAvatar'>): Post => {
    const newPost: Post = {
      ...postData,
      id: 'post_' + Date.now(),
      authorId: currentUser?.uid || 'user_guest',
      authorUsername: currentUser?.username || 'creator',
      authorDisplayName: currentUser?.displayName || 'Creative Creator',
      authorAvatar: currentUser?.avatarUrl || generateProceduralAvatarSvg(currentUser?.uid || 'creator', currentUser?.displayName || 'Creator'),
      likesCount: 0,
      commentsCount: 0,
      savesCount: 0,
      createdAt: new Date().toISOString()
    };
    setPosts(prev => [newPost, ...prev]);

    // Automatically create a Critique Room request if feedback is requested
    if (postData.isFeedbackRequested) {
      submitCritiqueRequest({
        title: postData.title,
        description: postData.description,
        imageUrl: postData.imageUrl,
        category: postData.category,
        feedbackAspects: (postData.feedbackAspects as CritiqueAspect[]) || ['Composition', 'Lighting', 'Color'],
        specificQuestions: postData.feedbackQuestion || 'What can I improve in composition and lighting?',
        postId: newPost.id
      }, true);
    } else {
      awardXp(150, 'Uploaded New Artwork', postData.title, '🎨');
    }

    unlockAchievement('ach_first_light');

    // Check Saved Search alerts across active rules
    const matchingRules = savedSearches.filter((rule) => matchesSavedSearch(newPost, rule));
    if (matchingRules.length > 0 && currentUser) {
      const alertNotifs: AppNotification[] = matchingRules.map((rule) => ({
        id: `notif_ss_${rule.id}_${Date.now()}`,
        recipientId: currentUser.uid,
        actorId: newPost.authorId,
        actorUsername: newPost.authorUsername,
        actorAvatar: newPost.authorAvatar,
        type: 'saved_search',
        targetId: newPost.id,
        title: `Saved Alert: ${rule.label}`,
        targetTitle: newPost.title,
        targetType: 'post',
        message: `New listing "${newPost.title}" matches your saved filter "${rule.label}".`,
        isRead: false,
        createdAt: new Date().toISOString()
      }));
      setNotifications((prev) => [...alertNotifs, ...prev]);
    }

    if (!isOnline) {
      setOfflineQueue(
        enqueueOfflineAction({
          type: 'create_post',
          label: `Sync post "${newPost.title}"`,
          payload: newPost
        })
      );
    }

    trackEvent('post_created', { category: newPost.category, moonPhase: newPost.moonPhase || 'none' });

    return newPost;
  };

  const addBook = (bookData: Omit<ArtBook, 'id' | 'createdAt' | 'likesCount' | 'commentsCount' | 'savesCount' | 'authorId' | 'authorUsername' | 'authorDisplayName' | 'authorAvatar'>): ArtBook => {
    const newBook: ArtBook = {
      ...bookData,
      id: 'book_' + Date.now(),
      authorId: currentUser?.uid || 'user_guest',
      authorUsername: currentUser?.username || 'creator',
      authorDisplayName: currentUser?.displayName || 'Creative Creator',
      authorAvatar: currentUser?.avatarUrl || generateProceduralAvatarSvg(currentUser?.uid || 'creator', currentUser?.displayName || 'Creator'),
      likesCount: 0,
      commentsCount: 0,
      savesCount: 0,
      createdAt: new Date().toISOString()
    };
    setBooks(prev => [newBook, ...prev]);
    awardXp(250, 'Published New Art Book', bookData.title, '📖');
    return newBook;
  };

  const addComment = (targetId: string, targetType: 'post' | 'book', content: string) => {
    if (!currentUser || !content.trim()) return;

    const newComment: Comment = {
      id: 'c_' + Date.now(),
      targetId,
      targetType,
      authorId: currentUser.uid,
      authorUsername: currentUser.username,
      authorDisplayName: currentUser.displayName,
      authorAvatar: currentUser.avatarUrl,
      content: content.trim(),
      likesCount: 0,
      createdAt: new Date().toISOString()
    };

    setComments(prev => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), newComment]
    }));

    if (targetType === 'post') {
      setPosts(prev => prev.map(p => p.id === targetId ? { ...p, commentsCount: p.commentsCount + 1 } : p));
    } else {
      setBooks(prev => prev.map(b => b.id === targetId ? { ...b, commentsCount: b.commentsCount + 1 } : b));
    }
  };

  const deleteComment = (targetId: string, commentId: string) => {
    const removed = (comments[targetId] || []).find((c) => c.id === commentId);
    setComments(prev => ({
      ...prev,
      [targetId]: (prev[targetId] || []).filter(c => c.id !== commentId)
    }));
    if (removed) {
      pushToast({
        message: 'Comment removed',
        undoLabel: 'Undo',
        variant: 'info',
        onUndo: () => {
          setComments((prev) => ({
            ...prev,
            [targetId]: [...(prev[targetId] || []), removed]
          }));
        }
      });
    }
  };

  // Give Feedback with Coins and Daily Limits
  const giveFeedback = (
    postId: string,
    feedbackText: string,
    aspectRatings?: Record<string, number>
  ) => {
    if (!currentUser) {
      return {
        success: false,
        coinsAwarded: 0,
        newStreak: feedbackStreakProgress,
        message: 'Please login to give feedback and earn Arsa Coins.',
        isLimitReached: false
      };
    }

    if (dailyFeedbackCount >= DAILY_FEEDBACK_LIMIT) {
      return {
        success: false,
        coinsAwarded: 0,
        newStreak: feedbackStreakProgress,
        message: `Daily limit reached (${DAILY_FEEDBACK_LIMIT}/${DAILY_FEEDBACK_LIMIT} reviews today). Come back tomorrow to earn more coins!`,
        isLimitReached: true
      };
    }

    addComment(postId, 'post', feedbackText);

    const nextDaily = dailyFeedbackCount + 1;
    const nextTotal = totalFeedbacksGiven + 1;
    const nextStreak = feedbackStreakProgress + 1;

    setDailyFeedbackCount(nextDaily);
    setTotalFeedbacksGiven(nextTotal);

    if (nextStreak >= FEEDBACKS_PER_REWARD) {
      const rewardCoins = COINS_PER_10_FEEDBACKS;
      const newCoinsTotal = coinsBalance + rewardCoins;
      const newLifetimeCoins = totalCoinsEarned + rewardCoins;

      setCoinsBalance(newCoinsTotal);
      setTotalCoinsEarned(newLifetimeCoins);
      setFeedbackStreakProgress(0);

      const milestoneTx: CoinTransaction = {
        id: 'tx_' + Date.now(),
        userId: currentUser.uid,
        amount: rewardCoins,
        type: 'feedback_reward',
        title: 'Feedback Milestone Reward (+4 🪙)',
        description: `Earned +4 Arsa Coins for reviewing 10 artworks! (Lifetime reviews: ${nextTotal})`,
        timestamp: new Date().toISOString(),
        referenceId: postId
      };
      setTransactions(prev => [milestoneTx, ...prev]);

      const rewardMsg = `🎉 Milestone Reached! +${COINS_PER_10_FEEDBACKS} Arsa Coins added to your wallet!`;
      setFeedbackToast({
        show: true,
        coins: COINS_PER_10_FEEDBACKS,
        message: rewardMsg,
        isMilestone: true
      });

      return {
        success: true,
        coinsAwarded: COINS_PER_10_FEEDBACKS,
        newStreak: 0,
        message: rewardMsg,
        isLimitReached: false
      };
    } else {
      setFeedbackStreakProgress(nextStreak);
      const remaining = FEEDBACKS_PER_REWARD - nextStreak;
      const progressMsg = `Feedback shared! (${nextStreak}/${FEEDBACKS_PER_REWARD} towards +${COINS_PER_10_FEEDBACKS} 🪙 reward. ${remaining} more needed)`;
      
      setFeedbackToast({
        show: true,
        coins: 0,
        message: progressMsg,
        isMilestone: false
      });

      return {
        success: true,
        coinsAwarded: 0,
        newStreak: nextStreak,
        message: progressMsg,
        isLimitReached: false
      };
    }
  };

  const buyArtwork = (postId: string) => {
    if (!currentUser) return { success: false, message: 'Please log in to purchase artwork.' };
    const post = posts.find(p => p.id === postId);
    if (!post) return { success: false, message: 'Artwork not found.' };
    if (post.authorId === currentUser.uid) return { success: false, message: 'You already own your artwork!' };
    if (purchasedPostIds.includes(postId)) return { success: false, message: 'You have already purchased this artwork!' };

    const price = post.priceInCoins || 0;
    if (price <= 0) return { success: false, message: 'This artwork is not listed for sale.' };
    if (coinsBalance < price) {
      return { success: false, message: `Insufficient Arsa Coins. You need ${price} 🪙, but have ${coinsBalance} 🪙.` };
    }

    const newBalance = coinsBalance - price;
    setCoinsBalance(newBalance);
    setPurchasedPostIds(prev => [...prev, postId]);

    const buyerTx: CoinTransaction = {
      id: 'tx_buy_' + Date.now(),
      userId: currentUser.uid,
      amount: -price,
      type: 'art_purchase',
      title: `Purchased "${post.title}"`,
      description: `Unlocked original artwork from @${post.authorUsername}`,
      timestamp: new Date().toISOString(),
      referenceId: postId
    };
    setTransactions(prev => [buyerTx, ...prev]);

    return { success: true, message: `Artwork "${post.title}" unlocked successfully!` };
  };

  const redeemReward = (rewardId: string, upiId?: string) => {
    if (!currentUser) return { success: false, message: 'Please log in to redeem rewards.' };
    const reward = redeemRewardsList.find(r => r.id === rewardId);
    if (!reward) return { success: false, message: 'Reward not found.' };
    if (coinsBalance < reward.costInCoins) {
      return { success: false, message: `Insufficient coins. You need ${reward.costInCoins} 🪙.` };
    }

    const newBalance = coinsBalance - reward.costInCoins;
    setCoinsBalance(newBalance);

    const generatedCode = 'ARSA-' + Math.random().toString(36).substring(2, 7).toUpperCase() + '-' + Date.now().toString().slice(-4);
    const newClaim: ClaimedReward = {
      id: 'claim_' + Date.now(),
      rewardId: reward.id,
      title: reward.title,
      rewardValue: reward.rewardValue,
      costInCoins: reward.costInCoins,
      code: generatedCode,
      claimedAt: new Date().toISOString(),
      category: reward.category,
      status: 'completed',
      upiId: upiId || undefined,
      expiresAt: reward.expiresInDays ? new Date(Date.now() + reward.expiresInDays * 86400000).toISOString().split('T')[0] : undefined
    };

    setClaimedRewards(prev => [newClaim, ...prev]);

    const redeemTx: CoinTransaction = {
      id: 'tx_red_' + Date.now(),
      userId: currentUser.uid,
      amount: -reward.costInCoins,
      type: 'reward_redeem',
      title: `Redeemed: ${reward.title}`,
      description: reward.category === 'cash' ? `Real Cash payout to UPI: ${upiId}` : `Redeemed voucher code: ${generatedCode}`,
      timestamp: new Date().toISOString(),
      referenceId: newClaim.id
    };
    setTransactions(prev => [redeemTx, ...prev]);

    return {
      success: true,
      message: reward.category === 'cash'
        ? `₹${reward.costInCoins === 100 ? '10' : '50'} UPI transfer initiated. Ref: ${generatedCode}`
        : `Coupon redeemed successfully! Code: ${generatedCode}`,
      claim: newClaim
    };
  };

  const refreshDailyRewardStatus = async () => {
    if (!currentUser) {
      const now = Date.now();
      setDailyRewardStatus({
        lastClaimedAt: null,
        nextResetAt: getNextUtcMidnight(now),
        serverOffsetMs: 0,
        claimedToday: false,
        streak: 0,
        utcDayKey: getUtcDayKey(now),
        isLoading: false,
        isClaiming: false,
        error: null
      });
      return;
    }

    setDailyRewardStatus(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const res = await fetch(`/api/rewards/daily-status?userId=${encodeURIComponent(currentUser.uid)}`, {
        cache: 'no-store'
      });
      if (!res.ok) {
        throw new Error(`Status check failed (${res.status})`);
      }
      const data = await res.json();
      const clientNow = Date.now();
      const offsetMs = computeClockSkewOffset(data.serverNow, clientNow);
      const effectiveNow = clientNow + offsetMs;
      const serverUtcDay = typeof data.utcDayKey === 'string' ? data.utcDayKey : getUtcDayKey(effectiveNow);

      // Sync daily feedback counter rollover to authoritative UTC day
      if (serverUtcDay !== dailyFeedbackUtcDay) {
        setDailyFeedbackUtcDay(serverUtcDay);
        setDailyFeedbackCount(0);
      }

      setDailyRewardByUser(prev => ({
        ...prev,
        [currentUser.uid]: {
          lastClaimedAt: data.lastClaimedAt ?? prev[currentUser.uid]?.lastClaimedAt ?? null,
          streak: typeof data.streak === 'number' ? data.streak : (prev[currentUser.uid]?.streak ?? 0)
        }
      }));

      setDailyRewardStatus({
        lastClaimedAt: data.lastClaimedAt ?? null,
        nextResetAt: typeof data.nextResetAt === 'number' ? data.nextResetAt : getNextUtcMidnight(effectiveNow),
        serverOffsetMs: offsetMs,
        claimedToday: Boolean(data.claimedToday),
        streak: typeof data.streak === 'number' ? data.streak : 0,
        utcDayKey: serverUtcDay,
        isLoading: false,
        isClaiming: false,
        error: null
      });
    } catch {
      // Offline or transient network fallback: recompute deterministically in UTC from cached offset/claim
      const now = Date.now();
      setDailyRewardStatus(prev => {
        const effectiveNow = now + prev.serverOffsetMs;
        const localRec = dailyRewardByUser[currentUser.uid];
        const utcDayKey = getUtcDayKey(effectiveNow);
        if (utcDayKey !== dailyFeedbackUtcDay) {
          setDailyFeedbackUtcDay(utcDayKey);
          setDailyFeedbackCount(0);
        }
        return {
          ...prev,
          lastClaimedAt: localRec?.lastClaimedAt ?? prev.lastClaimedAt,
          nextResetAt: getNextUtcMidnight(effectiveNow),
          claimedToday: isClaimedForUtcDay(localRec?.lastClaimedAt ?? prev.lastClaimedAt, effectiveNow),
          utcDayKey,
          isLoading: false,
          error: 'Offline mode — showing UTC countdown; will resync when back online.'
        };
      });
    }
  };

  // Sync daily reward status on user change, window focus, tab visibility restore, and online reconnect
  useEffect(() => {
    refreshDailyRewardStatus();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        refreshDailyRewardStatus();
      }
    };
    const handleOnline = () => {
      refreshDailyRewardStatus();
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('online', handleOnline);
    };
  }, [currentUser?.uid]);

  const claimDailyBonus = async (): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) {
      return { success: false, message: 'Please log in to claim your Daily Moonlight Reward.' };
    }
    if (dailyRewardStatus.isClaiming) {
      return { success: false, message: 'Claim in progress...' };
    }

    setDailyRewardStatus(prev => ({ ...prev, isClaiming: true, error: null }));

    try {
      const res = await fetch('/api/rewards/daily-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.uid })
      });
      const data = await res.json();
      const clientNow = Date.now();
      const offsetMs = computeClockSkewOffset(data.serverNow, clientNow);
      const effectiveNow = clientNow + offsetMs;
      const serverUtcDay = typeof data.utcDayKey === 'string' ? data.utcDayKey : getUtcDayKey(effectiveNow);

      if (res.status === 409 || (!res.ok && data.code === 'ALREADY_CLAIMED_TODAY')) {
        setDailyRewardByUser(prev => ({
          ...prev,
          [currentUser.uid]: {
            lastClaimedAt: data.lastClaimedAt ?? prev[currentUser.uid]?.lastClaimedAt ?? null,
            streak: typeof data.streak === 'number' ? data.streak : (prev[currentUser.uid]?.streak ?? 0)
          }
        }));
        setDailyRewardStatus({
          lastClaimedAt: data.lastClaimedAt ?? null,
          nextResetAt: typeof data.nextResetAt === 'number' ? data.nextResetAt : getNextUtcMidnight(effectiveNow),
          serverOffsetMs: offsetMs,
          claimedToday: true,
          streak: typeof data.streak === 'number' ? data.streak : 0,
          utcDayKey: serverUtcDay,
          isLoading: false,
          isClaiming: false,
          error: null
        });
        const msg = data.message || 'Already claimed for this lunar cycle. Next moonrise at 00:00 UTC.';
        setFeedbackToast({
          show: true,
          coins: 0,
          message: msg,
          isMilestone: false
        });
        return { success: false, message: msg };
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to claim Daily Moonlight Reward.');
      }

      const bonus = typeof data.rewardCoins === 'number' ? data.rewardCoins : 10;
      const xpBonus = typeof data.rewardXp === 'number' ? data.rewardXp : 50;

      setCoinsBalance(c => c + bonus);
      setTotalCoinsEarned(t => t + bonus);
      awardXp(xpBonus, 'Daily Moonlight Reward', undefined, '🌙');

      const bonusTx: CoinTransaction = {
        id: 'tx_daily_' + Date.now(),
        userId: currentUser.uid,
        amount: bonus,
        type: 'daily_bonus',
        title: `Daily Moonlight Reward (+${bonus} 🪙 & +${xpBonus} XP)`,
        description: `Lunar streak day ${data.streak || 1} • Next moonrise 00:00 UTC.`,
        timestamp: data.lastClaimedAt || new Date(effectiveNow).toISOString()
      };
      setTransactions(prev => [bonusTx, ...prev]);

      setDailyRewardByUser(prev => ({
        ...prev,
        [currentUser.uid]: {
          lastClaimedAt: data.lastClaimedAt,
          streak: data.streak || 1
        }
      }));

      setDailyRewardStatus({
        lastClaimedAt: data.lastClaimedAt,
        nextResetAt: typeof data.nextResetAt === 'number' ? data.nextResetAt : getNextUtcMidnight(effectiveNow),
        serverOffsetMs: offsetMs,
        claimedToday: true,
        streak: data.streak || 1,
        utcDayKey: serverUtcDay,
        isLoading: false,
        isClaiming: false,
        error: null
      });

      const successMsg = `🌙 Daily Moonlight Reward claimed! +${bonus} Arsa Coins & +${xpBonus} XP added.`;
      setFeedbackToast({
        show: true,
        coins: bonus,
        message: successMsg,
        isMilestone: true
      });
      return { success: true, message: successMsg };
    } catch (err: any) {
      const msg = err?.message || 'Could not reach server. Please reconnect to claim your daily reward.';
      setDailyRewardStatus(prev => ({
        ...prev,
        isClaiming: false,
        error: msg
      }));
      return { success: false, message: msg };
    }
  };

  const addCustomCoins = (amount: number, reason: string) => {
    if (!currentUser) return;
    setCoinsBalance(c => c + amount);
    setTotalCoinsEarned(t => t + Math.max(0, amount));
    const tx: CoinTransaction = {
      id: 'tx_custom_' + Date.now(),
      userId: currentUser.uid,
      amount,
      type: 'daily_bonus',
      title: reason || 'Arsa Coin Deposit',
      description: `Account credited with ${amount} Arsa Coins.`,
      timestamp: new Date().toISOString()
    };
    setTransactions(prev => [tx, ...prev]);
  };

  const requestFeedback = (postId: string, question: string, aspects: string[]) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          isFeedbackRequested: true,
          feedbackQuestion: question,
          feedbackAspects: aspects
        };
      }
      return p;
    }));
  };

  const addExpertReview = (reviewData: Omit<ExpertReview, 'id' | 'createdAt'>) => {
    const newReview: ExpertReview = {
      ...reviewData,
      id: 'review_' + Date.now(),
      createdAt: new Date().toISOString()
    };
    setExpertReviews(prev => [newReview, ...prev]);
    setPosts(prev => prev.map(p => {
      if (p.id === reviewData.postId) {
        return {
          ...p,
          isExpertReviewed: true,
          avgExpertRating: 4.8
        };
      }
      return p;
    }));
  };

  const requestAiExpertFeedback = async (postId: string, question?: string, aspects?: string[]) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return null;

    try {
      const res = await fetch('/api/ai-expert-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: post.title,
          description: post.description,
          category: post.category,
          question: question || post.feedbackQuestion,
          aspects: aspects || post.feedbackAspects,
          imageUrl: post.imageUrl
        })
      });
      const data = await res.json();
      
      const review: Omit<ExpertReview, 'id' | 'createdAt'> = {
        postId,
        expertId: 'ai_expert_arsa',
        expertName: 'Arsa AI Senior Art Evaluator',
        expertAvatar: generateProceduralAvatarSvg('ai_expert_arsa', 'Artemis Oracle'),
        expertSpecialty: 'Multi-Discipline Art & Design',
        rating: data.rating || 4.7,
        strengths: data.strengths || ['Solid compositional balance and focal structure.'],
        weaknesses: data.weaknesses || ['Could push dynamic contrast range slightly further.'],
        suggestions: data.suggestions || ['Refine edge control near major depth layers.'],
        overallFeedback: data.overallFeedback || 'Exceptional creative piece with impressive technical execution.'
      };

      addExpertReview(review);
      return { ...review, id: 'ai_' + Date.now(), createdAt: new Date().toISOString() };
    } catch (e) {
      console.warn('AI feedback error:', e);
      return null;
    }
  };

  const reportContent = (targetId: string, targetType: 'post' | 'comment' | 'user', reason: Report['reason'], details?: string) => {
    const newReport: Report = {
      id: 'rep_' + Date.now(),
      targetId,
      targetType,
      reporterId: currentUser?.uid || 'guest',
      reporterUsername: currentUser?.username || 'guest',
      reason,
      details,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    setReports(prev => [newReport, ...prev]);
  };

  // Staff & Admin RBAC Session State
  const STAFF_SESSION_KEY = 'arsa_staff_admin_session';
  const [staffAdminSession, setStaffAdminSession] = useState<{
    token: string;
    user: {
      uid: string;
      username: string;
      displayName: string;
      email: string;
      role: Role;
      primaryRole: PrimaryRole;
      permissions: StaffPermission[];
      twoFactorEnabled?: boolean;
    };
    expiresAt: number;
  } | null>(() => {
    try {
      const s = localStorage.getItem(STAFF_SESSION_KEY);
      if (s) {
        const parsed = JSON.parse(s);
        if (parsed?.expiresAt && parsed.expiresAt > Date.now()) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse staff/admin session:', e);
    }
    return null;
  });

  const [isStaffAdminPortalOpen, setIsStaffAdminPortalOpen] = useState<boolean>(false);

  // User Reporting Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [reportModalTarget, setReportModalTarget] = useState<{
    targetId: string;
    targetType: 'post' | 'comment' | 'user' | 'marketplace';
    targetTitle?: string;
    targetPreviewUrl?: string;
    targetAuthorUsername?: string;
  } | null>(null);

  const openReportModal = (target: {
    targetId: string;
    targetType: 'post' | 'comment' | 'user' | 'marketplace';
    targetTitle?: string;
    targetPreviewUrl?: string;
    targetAuthorUsername?: string;
  }) => {
    setReportModalTarget(target);
    setIsReportModalOpen(true);
  };

  const closeReportModal = () => {
    setIsReportModalOpen(false);
    setReportModalTarget(null);
  };

  const isStaffOrAdmin = Boolean(
    staffAdminSession &&
      (staffAdminSession.user.primaryRole === 'ADMIN' || staffAdminSession.user.primaryRole === 'STAFF')
  );
  const isAdmin = Boolean(staffAdminSession && staffAdminSession.user.primaryRole === 'ADMIN');
  const isStaff = Boolean(staffAdminSession && staffAdminSession.user.primaryRole === 'STAFF');

  const hasStaffPermission = (permission: StaffPermission): boolean => {
    if (isAdmin) return true;
    if (isStaff && staffAdminSession?.user?.permissions?.includes(permission)) return true;
    return false;
  };

  const staffAdminLogin = async (identifier: string, password: string, twoFactorCode?: string) => {
    try {
      const res = await fetch('/api/auth/staff-admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, twoFactorCode })
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.message || data.error || 'Authentication failed' };
      }

      if (data.requires2FA) {
        return { success: false, requires2FA: true, user: { id: data.userId } };
      }

      if (data.success && data.token) {
        const sessionPayload = {
          token: data.token,
          user: data.user,
          expiresAt: data.expiresAt
        };
        setStaffAdminSession(sessionPayload);
        try {
          localStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(sessionPayload));
        } catch (e) {}

        return { success: true, user: data.user };
      }

      return { success: false, error: 'Unexpected login response' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Server connection error' };
    }
  };

  const staffAdminLogout = async () => {
    if (staffAdminSession?.token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${staffAdminSession.token}`
          }
        });
      } catch (e) {}
    }
    setStaffAdminSession(null);
    try {
      localStorage.removeItem(STAFF_SESSION_KEY);
    } catch (e) {}
  };

  const submitUserReport = async (data: {
    targetId: string;
    targetType: 'post' | 'comment' | 'user' | 'marketplace';
    targetTitle?: string;
    targetPreviewUrl?: string;
    targetAuthorUsername?: string;
    reason: ReportReason;
    details?: string;
  }) => {
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          reporterId: currentUser?.uid || 'guest',
          reporterUsername: currentUser?.username || 'guest'
        })
      });

      const resData = await res.json();
      if (res.ok && resData.success) {
        // Also update local reports state for immediate UI responsiveness
        const newLocalReport: Report = {
          id: resData.reportId || 'rep_' + Date.now(),
          reporterId: currentUser?.uid || 'guest',
          reporterUsername: currentUser?.username || 'guest',
          targetId: data.targetId,
          targetType: data.targetType,
          targetTitle: data.targetTitle,
          targetPreviewUrl: data.targetPreviewUrl,
          targetAuthorUsername: data.targetAuthorUsername,
          reason: data.reason,
          details: data.details,
          status: 'PENDING',
          createdAt: new Date().toISOString()
        };
        setReports(prev => [newLocalReport, ...prev]);

        return {
          success: true,
          reportId: resData.reportId,
          message: resData.message || 'Report submitted successfully.'
        };
      }

      return {
        success: false,
        message: resData.error || 'Failed to submit report.',
        error: resData.error
      };
    } catch (err: any) {
      return {
        success: false,
        message: 'Network error submitting report.',
        error: err?.message
      };
    }
  };

  const blockUser = (targetUid: string) => {
    setBlockedUserIds(prev => [...prev, targetUid]);
  };

  const verifyExpert = (userUid: string, specialty: string) => {
    setUsers(prev => prev.map(u => u.uid === userUid ? {
      ...u,
      isExpert: true,
      role: 'expert',
      expertSpecialty: specialty,
      expertYearsExp: u.expertYearsExp || 5,
      expertRating: u.expertRating || 4.8
    } : u));
  };

  const unreadNotificationsCount = notifications.filter(n => !n.isRead && n.recipientId === (currentUser?.uid || 'current_user')).length;

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  // ==========================================
  // 6. PROFESSIONAL UPGRADE ACTIONS & REAL-TIME SYNC
  // ==========================================

  const pushToast = (toast: Omit<UndoToastItem, 'id' | 'createdAt'>) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const item: UndoToastItem = { ...toast, id, createdAt: Date.now() };
    setUndoToasts((prev) => [item, ...prev].slice(0, 4));
    setTimeout(() => {
      setUndoToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6500);
  };

  const dismissToast = (id: string) => {
    setUndoToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const updateAdaptivePrefs = (updates: Partial<AdaptivePreferences>) => {
    const uid = currentUser?.uid || 'guest';
    setAdaptivePrefsByUser((prev) => {
      const merged = { ...defaultAdaptivePrefs, ...(prev[uid] || {}), ...updates };
      return { ...prev, [uid]: merged };
    });
    fetch(`/api/preferences/${encodeURIComponent(uid)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    }).catch(() => {});
  };

  const setThemeId = (themeId: ThemeId) => {
    updateAdaptivePrefs({ selectedThemeId: themeId, matchDeviceTheme: false });
    trackEvent('theme_changed', { themeId });
  };

  const saveCustomTheme = (input: CustomThemeInput): ThemeDefinition => {
    const created = buildCustomTheme(input);
    setCustomThemes((prev) => [created, ...prev]);
    updateAdaptivePrefs({ selectedThemeId: created.id, matchDeviceTheme: false });
    pushToast({ message: `Saved custom theme "${created.name}"`, variant: 'success' });
    trackEvent('custom_theme_saved', { themeName: created.name });
    return created;
  };

  const deleteCustomTheme = (themeId: string) => {
    const removed = customThemes.find((t) => t.id === themeId);
    setCustomThemes((prev) => prev.filter((t) => t.id !== themeId));
    if (adaptivePrefs.selectedThemeId === themeId) {
      updateAdaptivePrefs({ selectedThemeId: 'royal-night' });
    }
    if (removed) {
      pushToast({
        message: `Deleted theme "${removed.name}"`,
        undoLabel: 'Undo',
        onUndo: () => setCustomThemes((prev) => [removed, ...prev])
      });
    }
  };

  const t = (key: TranslationKey): string => translate(adaptivePrefs.language, key);

  const setLanguage = (lang: AppLanguage) => {
    updateAdaptivePrefs({ language: lang });
    trackEvent('language_changed', { lang });
  };

  const completeOnboardingIntake = (roleFocus: UserRoleFocus, interests: ArtworkCategory[]) => {
    updateAdaptivePrefs({ userRoleFocus: roleFocus, interests });
    const shouldGrant = !onboardingState.welcomeCoinsGranted;
    if (shouldGrant) {
      setCoinsBalance((c) => c + 100);
      setTotalCoinsEarned((tVal) => tVal + 100);
      setTransactions((prev) => [
        {
          id: `tx_welcome_${Date.now()}`,
          userId: activeUid,
          amount: 100,
          type: 'daily_bonus',
          title: 'Welcome Sanctuary Grant',
          description: '100 starting Arsa Coins awarded upon completing onboarding.',
          whyEarnedNote: 'Starting 100 Arsa Coins granted during Arsa 2.0 onboarding.',
          timestamp: new Date().toISOString()
        },
        ...prev
      ]);
    }
    setOnboardingState((prev) => ({
      ...prev,
      completedIntake: true,
      welcomeCoinsGranted: true
    }));
    soundEffects.playMoonChime();
    pushToast({
      message: `Studio tailored for ${roleFocus} · ${coinsBalance + (shouldGrant ? 100 : 0)} Arsa Coins ready`,
      variant: 'success'
    });
  };

  const reopenOnboarding = () => {
    setOnboardingState((prev) => ({ ...prev, completedIntake: false }));
  };

  const dismissFeatureTip = (tipId: string) => {
    setOnboardingState((prev) => ({
      ...prev,
      dismissedTips: prev.dismissedTips.includes(tipId) ? prev.dismissedTips : [...prev.dismissedTips, tipId]
    }));
  };

  const updateSmartNotifPrefs = (updates: Partial<SmartNotificationPreferences>) => {
    setSmartNotifPrefs((prev) => ({ ...prev, ...updates }));
  };

  const isQuietHoursActive = (() => {
    if (!smartNotifPrefs.quietHoursEnabled) return false;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const { quietStart, quietEnd } = smartNotifPrefs;
    if (quietStart <= quietEnd) {
      return hhmm >= quietStart && hhmm <= quietEnd;
    }
    return hhmm >= quietStart || hhmm <= quietEnd;
  })();

  const createSavedSearch = async (rule: Omit<SavedSearchRule, 'id' | 'userId' | 'createdAt'>): Promise<SavedSearchRule> => {
    const created: SavedSearchRule = {
      ...rule,
      id: `ss_${Date.now()}`,
      userId: activeUid,
      createdAt: new Date().toISOString()
    };
    setSavedSearches((prev) => [created, ...prev]);
    try {
      await fetch('/api/saved-searches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(created)
      });
    } catch {
      // keep locally
    }
    pushToast({ message: `Saved alert "${created.label}"`, variant: 'success' });
    return created;
  };

  const deleteSavedSearch = (id: string) => {
    const removed = savedSearches.find((s) => s.id === id);
    setSavedSearches((prev) => prev.filter((s) => s.id !== id));
    fetch(`/api/saved-searches/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
    if (removed) {
      pushToast({
        message: `Removed saved search "${removed.label}"`,
        undoLabel: 'Undo',
        onUndo: () => setSavedSearches((prev) => [removed, ...prev])
      });
    }
  };

  const toggleSavedSearchAlert = (id: string) => {
    setSavedSearches((prev) =>
      prev.map((s) => (s.id === id ? { ...s, alertsEnabled: !s.alertsEnabled } : s))
    );
  };

  const updateCreatorConfig = async (updates: Partial<CreatorPageConfig>) => {
    const nextConfig: CreatorPageConfig = { ...creatorConfig, ...updates, uid: activeUid };
    setCreatorConfigByUser((prev) => ({ ...prev, [activeUid]: nextConfig }));
    if (updates.profileThemeId && currentUser) {
      updateProfile({ profileThemeId: updates.profileThemeId });
    }
    try {
      await fetch(`/api/creator-pages/${encodeURIComponent(activeUid)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextConfig)
      });
    } catch {
      // local fallback
    }
    pushToast({ message: 'Creator page updated', variant: 'success' });
  };

  const submitCommissionRequest = async (
    data: Omit<CommissionRequest, 'id' | 'status' | 'createdAt' | 'clientUid'>
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch('/api/commissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, clientUid: activeUid })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, message: json.error || 'Could not send commission inquiry.' };
      }
      pushToast({ message: `Commission inquiry sent (${data.budgetCoins} coins)`, variant: 'success' });
      return { success: true, message: 'Commission request delivered to artist.' };
    } catch {
      return { success: false, message: 'Network error sending commission inquiry.' };
    }
  };

  const submitVerifiedCreatorApp = async (data: {
    portfolioUrl: string;
    socialHandle: string;
    statement: string;
  }): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch('/api/verified-creator/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: activeUid,
          username: currentUser?.username || 'creator',
          ...data
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, message: json.error || 'Verification submission failed.' };
      }
      setVerifiedApp(json.application);
      if (currentUser) {
        updateProfile({ verifiedCreator: true, verifiedBadgeAt: new Date().toISOString() });
      }
      pushToast({ message: 'Verified Creator badge activated!', variant: 'success' });
      return { success: true, message: 'Application approved — Verified Creator badge added.' };
    } catch {
      return { success: false, message: 'Network error submitting application.' };
    }
  };

  const createStudioTeam = async (data: {
    name: string;
    handle: string;
    tagline: string;
    accentThemeId?: ThemeId;
  }): Promise<{ success: boolean; team?: StudioTeam; error?: string }> => {
    try {
      const res = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          owner: currentUser
            ? {
                uid: currentUser.uid,
                username: currentUser.username,
                displayName: currentUser.displayName,
                avatarUrl: currentUser.avatarUrl
              }
            : undefined
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, error: json.error || 'Could not create studio team.' };
      }
      setTeams((prev) => [json.team, ...prev]);
      setActiveTeamId(json.team.id);
      pushToast({ message: `Created studio "${json.team.name}"`, variant: 'success' });
      return { success: true, team: json.team };
    } catch {
      return { success: false, error: 'Network error creating studio team.' };
    }
  };

  const inviteStudioMember = async (
    teamId: string,
    member: { username: string; displayName: string; role: TeamMemberRole }
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/teams/${encodeURIComponent(teamId)}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(member)
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, error: json.error || 'Invite failed.' };
      }
      setTeams((prev) => prev.map((tm) => (tm.id === teamId ? json.team : tm)));
      pushToast({ message: `Added @${member.username} as ${member.role}`, variant: 'success' });
      return { success: true };
    } catch {
      return { success: false, error: 'Network error adding team member.' };
    }
  };

  const sendChatMessage = async (threadId: string, text: string, imageUrl?: string) => {
    if (!text.trim() && !imageUrl) return;
    const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const optimistic: ChatMessage = {
      id: msgId,
      threadId,
      senderId: activeUid,
      senderName: currentUser?.displayName || 'Artist',
      senderAvatar: currentUser?.avatarUrl || '',
      text: text.trim(),
      imageUrl,
      readByIds: [activeUid],
      createdAt: new Date().toISOString(),
      pendingSync: !isOnline
    };

    setChatThreads((prev) =>
      prev.map((th) =>
        th.id === threadId
          ? {
              ...th,
              lastMessageAt: optimistic.createdAt,
              messages: th.messages.some((m) => m.id === msgId) ? th.messages : [...th.messages, optimistic]
            }
          : th
      )
    );

    if (!isOnline) {
      setOfflineQueue(
        enqueueOfflineAction({
          type: 'send_message',
          label: `Send message in chat`,
          payload: optimistic
        })
      );
      return;
    }

    try {
      await fetch('/api/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(optimistic)
      });
    } catch {
      setOfflineQueue(
        enqueueOfflineAction({
          type: 'send_message',
          label: `Retry queued message`,
          payload: optimistic
        })
      );
    }
  };

  const markThreadRead = async (threadId: string) => {
    setChatThreads((prev) =>
      prev.map((th) =>
        th.id === threadId
          ? {
              ...th,
              messages: th.messages.map((m) =>
                m.readByIds.includes(activeUid) ? m : { ...m, readByIds: [...m.readByIds, activeUid] }
              )
            }
          : th
      )
    );
    fetch('/api/messages/read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ threadId, userId: activeUid })
    }).catch(() => {});
  };

  const emitTyping = (threadId: string, isTyping: boolean) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'typing:update',
          threadId,
          payload: {
            userId: activeUid,
            userName: currentUser?.displayName || 'Artist',
            isTyping
          }
        })
      );
    }
  };

  const createChatThread = async (
    title: string,
    isGroup: boolean,
    participantIds: string[]
  ): Promise<ChatThread | null> => {
    try {
      const res = await fetch('/api/messages/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          isGroup,
          participantIds: Array.from(new Set([activeUid, ...participantIds]))
        })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setChatThreads((prev) => (prev.some((t) => t.id === json.thread.id) ? prev : [json.thread, ...prev]));
        return json.thread;
      }
      return null;
    } catch {
      return null;
    }
  };

  const flushOfflineQueue = async () => {
    const items = readOfflineQueue();
    if (items.length === 0) return;
    const remaining: OfflineQueuedAction[] = [];
    for (const item of items) {
      try {
        if (item.type === 'send_message') {
          const res = await fetch('/api/messages/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item.payload)
          });
          if (!res.ok) remaining.push(item);
        } else if (item.type === 'report_problem') {
          const res = await fetch('/api/help/report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item.payload)
          });
          if (!res.ok) remaining.push(item);
        }
      } catch {
        remaining.push(item);
      }
    }
    writeOfflineQueue(remaining);
    setOfflineQueue(remaining);
    if (remaining.length === 0 && items.length > 0) {
      pushToast({ message: `Synced ${items.length} queued offline item(s)`, variant: 'success' });
    }
  };

  const exportUserDataJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      user: currentUser,
      adaptivePreferences: adaptivePrefs,
      creatorConfig,
      savedSearches,
      userXp,
      coinsBalance,
      posts: posts.filter((p) => p.authorId === activeUid),
      notificationsCount: notifications.length
    };
    return JSON.stringify(payload, null, 2);
  };

  // Bootstrap server data (threads, teams, saved searches) + WebSocket listener + Online sync
  useEffect(() => {
    fetch('/api/messages/threads')
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && Array.isArray(d.threads)) {
          setChatThreads(d.threads);
        }
      })
      .catch(() => {});

    fetch('/api/teams')
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && Array.isArray(d.teams)) {
          setTeams(d.teams);
        }
      })
      .catch(() => {});

    const handleOnline = () => {
      setIsOnline(true);
      flushOfflineQueue();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    let ws: WebSocket | null = null;
    try {
      const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
      ws = new WebSocket(`${proto}://${window.location.host}/ws/chat`);
      wsRef.current = ws;

      ws.onopen = () => setWsConnected(true);
      ws.onclose = () => setWsConnected(false);
      ws.onmessage = (evt) => {
        try {
          const event = JSON.parse(evt.data);
          if (event?.type === 'message:new' && event.payload) {
            const msg: ChatMessage = event.payload;
            setChatThreads((prev) =>
              prev.map((th) =>
                th.id === msg.threadId
                  ? {
                      ...th,
                      lastMessageAt: msg.createdAt,
                      messages: th.messages.some((m) => m.id === msg.id) ? th.messages : [...th.messages, msg]
                    }
                  : th
              )
            );
          } else if (event?.type === 'receipt:read' && event.payload) {
            const { threadId, userId } = event.payload;
            setChatThreads((prev) =>
              prev.map((th) =>
                th.id === threadId
                  ? {
                      ...th,
                      messages: th.messages.map((m) =>
                        m.readByIds.includes(userId) ? m : { ...m, readByIds: [...m.readByIds, userId] }
                      )
                    }
                  : th
              )
            );
          } else if (event?.type === 'typing:update' && event.threadId && event.payload) {
            const { userName, isTyping } = event.payload;
            setTypingByThread((prev) => {
              const current = prev[event.threadId] || [];
              const next = isTyping
                ? Array.from(new Set([...current, userName]))
                : current.filter((n) => n !== userName);
              return { ...prev, [event.threadId]: next };
            });
          } else if (event?.type === 'thread:new' && event.payload) {
            setChatThreads((prev) =>
              prev.some((th) => th.id === event.payload.id) ? prev : [event.payload, ...prev]
            );
          }
        } catch {
          // ignore malformed event
        }
      };
    } catch {
      // WS unavailable in test or non-browser environments
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      ws?.close();
    };
  }, []);

  return (
    <ArsaContext.Provider
      value={{
        currentUser,
        users,
        posts,
        books,
        expertReviews,
        notifications,
        reports,
        savedPostIds,
        savedBookIds,
        likedPostIds,
        likedBookIds,
        followingUserIds,
        followedUserIds: followingUserIds,
        blockedUserIds,
        topArtists,
        trendingTags,
        
        activeTab,
        setActiveTab,
        feedFilter,
        setFeedFilter,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        viewingPost,
        setViewingPost,
        viewingBook,
        setViewingBook,
        viewingUserUid,
        setViewingUserUid,
        isCreateModalOpen,
        setIsCreateModalOpen,
        isOnboardingOpen,
        setIsOnboardingOpen,
        isDarkMode,
        setIsDarkMode,
        viewModeFrame,
        setViewModeFrame,

        // Arsa Coins & Rewards
        coinsBalance,
        feedbackStreakProgress,
        dailyFeedbackCount,
        dailyFeedbackLimit: DAILY_FEEDBACK_LIMIT,
        totalFeedbacksGiven,
        totalCoinsEarned,
        transactions,
        claimedRewards,
        redeemRewardsList,
        purchasedPostIds,
        feedbackToast,
        setFeedbackToast,
        giveFeedback,
        buyArtwork,
        redeemReward,
        dailyRewardStatus,
        refreshDailyRewardStatus,
        claimDailyBonus,
        addCustomCoins,
        addCoins: addCustomCoins,

        // 1. Artist Levels & XP
        userXp,
        artistLevelInfo,
        achievements,
        xpActivities,
        xpToast,
        setXpToast,
        awardXp,
        unlockAchievement,

        // 2. Critique Rooms
        critiqueRequests,
        structuredCritiques,
        selectedCritiqueRequestId,
        setSelectedCritiqueRequestId,
        submitCritiqueRequest,
        submitStructuredCritique,
        toggleHelpfulCritique,
        replyToCritique,
        requestArtemisCritiqueForRequest,

        // 3. Arsa Growth Journey
        growthMilestones,
        growthComparison,
        growthComparisons,
        artistGrowthSummary,
        artemisGrowthSummary: artistGrowthSummary?.artemisGrowthSynthesis || 'Consistent artistic trajectory with elevated depth and lighting clarity.',
        refreshArtemisGrowthSynthesis,
        generateArtemisGrowthSynthesis: refreshArtemisGrowthSynthesis,
        addGrowthMilestone,

        // 4. Artemis Analysis History & Multi-Image Comparison
        artemisHistory,
        saveArtemisAnalysis,
        deleteArtemisAnalysis,
        clearArtemisHistory,
        multiImageComparisons,
        saveMultiImageComparison,

        // 5. User Privacy & Multi-Account Authentication
        privacySettings,
        updatePrivacySettings,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        switchAccount,
        deleteAccount,

        login,
        signup,
        logout,
        updateProfile,
        toggleLikePost,
        toggleSavePost,
        toggleLikeBook,
        toggleSaveBook,
        toggleFollowUser,
        addPost,
        addBook,
        comments,
        addComment,
        deleteComment,
        requestFeedback,
        addExpertReview,
        requestAiExpertFeedback,
        reportContent,
        blockUser,
        deletePost,
        verifyExpert,
        unreadNotificationsCount,
        markNotificationRead,
        markNotificationsAsRead,

        // RBAC & Staff/Admin Security
        staffAdminSession,
        isStaffOrAdmin,
        isAdmin,
        isStaff,
        hasStaffPermission,
        isStaffAdminPortalOpen,
        setIsStaffAdminPortalOpen,
        staffAdminLogin,
        staffAdminLogout,

        // User Reporting Modal & System
        isReportModalOpen,
        setIsReportModalOpen,
        reportModalTarget,
        openReportModal,
        closeReportModal,
        submitUserReport,

        // Startup Splash Animation
        isStartupSplashOpen,
        setIsStartupSplashOpen,
        replayStartupAnimation,

        // 6. Professional Upgrade APIs
        featureFlags,
        activeTheme,
        builtInThemes: BUILT_IN_THEME_LIST,
        customThemes,
        adaptivePrefs,
        updateAdaptivePrefs,
        setThemeId,
        saveCustomTheme,
        deleteCustomTheme,
        viewingProfileThemeId,
        setViewingProfileThemeId,
        t,
        setLanguage,
        onboardingState,
        completeOnboardingIntake,
        reopenOnboarding,
        dismissFeatureTip,
        isOnline,
        offlineQueue,
        flushOfflineQueue,
        undoToasts,
        pushToast,
        dismissToast,
        smartNotifPrefs,
        updateSmartNotifPrefs,
        isQuietHoursActive,
        savedSearches,
        createSavedSearch,
        deleteSavedSearch,
        toggleSavedSearchAlert,
        creatorConfig,
        updateCreatorConfig,
        submitCommissionRequest,
        verifiedApp,
        submitVerifiedCreatorApp,
        teams,
        activeTeamId,
        setActiveTeamId,
        createStudioTeam,
        inviteStudioMember,
        chatThreads,
        typingByThread,
        wsConnected,
        sendChatMessage,
        markThreadRead,
        emitTyping,
        createChatThread,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        isShortcutsModalOpen,
        setIsShortcutsModalOpen,
        isActivityCentreOpen,
        setIsActivityCentreOpen,
        isGiftingModalOpen,
        setIsGiftingModalOpen,
        isDraftsModalOpen,
        setIsDraftsModalOpen,
        isSuggestIdeaModalOpen,
        setIsSuggestIdeaModalOpen,
        isDataControlModalOpen,
        setIsDataControlModalOpen,
        exportUserDataJson
      }}
    >
      {children}
    </ArsaContext.Provider>
  );
};

export const useArsa = () => {
  const context = useContext(ArsaContext);
  if (!context) {
    throw new Error('useArsa must be used within an ArsaProvider');
  }
  return context;
};
