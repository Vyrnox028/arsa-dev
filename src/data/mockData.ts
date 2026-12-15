import { User, Post, ArtBook, ExpertReview, AppNotification, Comment, RedeemReward, CoinTransaction, ClaimedReward } from '../types';
import {
  generateProceduralArtworkSvg,
  generateProceduralAvatarSvg,
  generateProceduralBookCoverSvg
} from '../utils/proceduralArt';

const moonHeroImg = generateProceduralArtworkSvg('moon-hero-calligraphy', 'calligraphy', 'Ink Symphony');
const uiMockupImg = generateProceduralArtworkSvg('arsa-ui-canvas', 'architectural', 'Lunar Canvas Architecture');
const calligraphyPlateImg = generateProceduralBookCoverSvg('sacred-moon-strokes', 'Sacred Moon Strokes', 'Calligraphy Vol. 1');

export interface CommunityGroup {
  id: string;
  name: string;
  category: string;
  memberCount: string;
  icon: string;
  description: string;
  joined: boolean;
  avatarBg: string;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}

export interface ChatConversation {
  id: string;
  userId: string;
  userDisplayName: string;
  userUsername: string;
  userAvatar: string;
  userRole: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  isOnline: boolean;
  messages: DirectMessage[];
}

export interface CreatorCollection {
  id: string;
  title: string;
  postCount: number;
  coverUrl: string;
  category: string;
}

export const INITIAL_COMMUNITY_GROUPS: CommunityGroup[] = [
  {
    id: 'grp_1',
    name: 'Art & Illustration',
    category: 'Visual Arts',
    memberCount: '12.4K',
    icon: '🎨',
    description: 'Share your sketches, digital artwork, lineart, and get gentle, constructive feedback from friendly fellow artists.',
    joined: true,
    avatarBg: 'from-pink-500 to-rose-400'
  },
  {
    id: 'grp_2',
    name: 'Writers Circle',
    category: 'Literature & Poetry',
    memberCount: '8.7K',
    icon: '✍️',
    description: 'For storytellers, poets, worldbuilders, and essayists looking to refine their narrative prose and poetic verse.',
    joined: true,
    avatarBg: 'from-purple-500 to-indigo-400'
  },
  {
    id: 'grp_3',
    name: 'Design & Graphics',
    category: 'Graphic & UI/UX',
    memberCount: '9.2K',
    icon: '💻',
    description: 'Explore typography, logo creation, branding guidelines, poster layouts, and UI/UX interface showcases.',
    joined: false,
    avatarBg: 'from-blue-500 to-cyan-400'
  },
  {
    id: 'grp_4',
    name: 'Learn Together',
    category: 'Workshops & Tips',
    memberCount: '6.1K',
    icon: '✨',
    description: 'Daily creative prompts, beginner tutorials, technique breakdowns, and collaborative weekly challenges.',
    joined: false,
    avatarBg: 'from-amber-500 to-orange-400'
  }
];

export const INITIAL_CHAT_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv_1',
    userId: 'user_anya',
    userDisplayName: 'Anya Art',
    userUsername: 'anya_art',
    userAvatar: generateProceduralAvatarSvg('user_anya', 'Anya Art'),
    userRole: 'Artist & Storyteller',
    lastMessage: 'Hey! Loved your recent sunset painting so much! ✨ Which brushes did you use for the clouds?',
    time: '12:45 PM',
    unreadCount: 2,
    isOnline: true,
    messages: [
      { id: 'm1', senderId: 'user_anya', text: 'Hey there! How has your creative week been going?', timestamp: '12:40 PM', isMe: false },
      { id: 'm2', senderId: 'me', text: 'Hello Anya! It has been great, working on some new color palettes today.', timestamp: '12:42 PM', isMe: true },
      { id: 'm3', senderId: 'user_anya', text: 'Loved your recent sunset painting so much! ✨ Which brushes did you use for the clouds?', timestamp: '12:45 PM', isMe: false }
    ]
  },
  {
    id: 'conv_2',
    userId: 'user_creative',
    userDisplayName: 'Creative Soul',
    userUsername: 'creative_soul',
    userAvatar: generateProceduralAvatarSvg('user_creative', 'Creative Soul'),
    userRole: 'Writer | Artist',
    lastMessage: 'That poem chapter is ready for the collaboration draft!',
    time: 'Yesterday',
    unreadCount: 0,
    isOnline: false,
    messages: [
      { id: 'm20', senderId: 'user_creative', text: 'That poem chapter is ready for the collaboration draft!', timestamp: 'Yesterday', isMe: false }
    ]
  },
  {
    id: 'conv_3',
    userId: 'user_dreamy',
    userDisplayName: 'Dreamy Writer',
    userUsername: 'dreamy_writer',
    userAvatar: generateProceduralAvatarSvg('user_dreamy', 'Dreamy Writer'),
    userRole: 'Poet | Dreamer',
    lastMessage: 'Let us connect on the next weekly story prompt! 📖',
    time: '2d ago',
    unreadCount: 0,
    isOnline: true,
    messages: [
      { id: 'm30', senderId: 'user_dreamy', text: 'Let us connect on the next weekly story prompt! 📖', timestamp: '2d ago', isMe: false }
    ]
  },
  {
    id: 'conv_4',
    userId: 'user_nature',
    userDisplayName: 'Nature Lover',
    userUsername: 'nature_lover',
    userAvatar: generateProceduralAvatarSvg('user_nature', 'Nature Lover'),
    userRole: 'Landscape Painter',
    lastMessage: 'The lighting reference photos are posted in the community feed.',
    time: '3d ago',
    unreadCount: 0,
    isOnline: false,
    messages: [
      { id: 'm40', senderId: 'user_nature', text: 'The lighting reference photos are posted in the community feed.', timestamp: '3d ago', isMe: false }
    ]
  }
];

export const INITIAL_COLLECTIONS: CreatorCollection[] = [
  {
    id: 'col_1',
    title: 'Nature Love 🌿',
    postCount: 14,
    coverUrl: generateProceduralArtworkSvg('col_nature', 'botanical', 'Nature Love'),
    category: 'Paintings & Photos'
  },
  {
    id: 'col_2',
    title: 'Sketchbook Diaries 📖',
    postCount: 22,
    coverUrl: generateProceduralArtworkSvg('col_sketch', 'portrait', 'Sketchbook Diaries'),
    category: 'Drawings & Inking'
  },
  {
    id: 'col_3',
    title: 'Dream World 🌌',
    postCount: 9,
    coverUrl: generateProceduralArtworkSvg('col_dream', 'cosmic', 'Dream World'),
    category: 'Fantasy & Digital'
  }
];

export const INITIAL_USERS: User[] = [
  {
    uid: 'user_aarav',
    username: 'aarav.creates',
    displayName: 'Aarav Creative',
    email: 'aarav@arsa.art',
    bio: 'Dreamer ✨ Creator 🎨 Storyteller ✍️ | I create because imagination has no limits. Welcome to my creative sanctuary.',
    avatarUrl: generateProceduralAvatarSvg('user_aarav', 'Aarav Creative'),
    bannerUrl: generateProceduralArtworkSvg('banner_aarav', 'banner'),
    isExpert: true,
    expertSpecialty: 'Digital Painting & Storytelling',
    expertYearsExp: 6,
    expertRating: 4.9,
    expertReviewCount: 128,
    followersCount: 2340,
    followingCount: 186,
    postsCount: 32,
    likesCount: 8700,
    role: 'creator',
    joinedAt: '2024-01-15'
  },
  {
    uid: 'user_anya',
    username: 'anya_art',
    displayName: 'Anya Art',
    email: 'anya@arsa.art',
    bio: 'Bringing thoughts to life through colors and stories ✨ Dreamer | Artist | Storyteller 💜 Let us build magical worlds.',
    avatarUrl: generateProceduralAvatarSvg('user_anya', 'Anya Art'),
    bannerUrl: generateProceduralArtworkSvg('banner_anya', 'banner'),
    isExpert: true,
    expertSpecialty: 'Illustration & Painting',
    expertYearsExp: 7,
    expertRating: 5.0,
    expertReviewCount: 154,
    followersCount: 4210,
    followingCount: 230,
    postsCount: 45,
    likesCount: 14200,
    role: 'expert',
    joinedAt: '2024-02-10'
  },
  {
    uid: 'user_1',
    username: 'calligraphy_master',
    displayName: 'Amir Al-Khat',
    email: 'amir@arsa.art',
    bio: 'Master Calligrapher & Typography Artist. Exploring traditional Arabic & Latin brush lettering.',
    avatarUrl: generateProceduralAvatarSvg('user_1', 'Amir Al-Khat'),
    bannerUrl: generateProceduralArtworkSvg('banner_amir', 'banner'),
    isExpert: true,
    expertSpecialty: 'Calligraphy & Typography',
    expertYearsExp: 12,
    expertRating: 4.9,
    expertReviewCount: 142,
    followersCount: 3840,
    followingCount: 190,
    postsCount: 24,
    likesCount: 18900,
    role: 'expert',
    joinedAt: '2024-01-15'
  },
  {
    uid: 'user_2',
    username: 'cyber_illustrator',
    displayName: 'Elena Vance',
    email: 'elena@arsa.art',
    bio: 'Concept Artist & Character Designer. Digital painting lover. Lead artist @ Apex Studios.',
    avatarUrl: generateProceduralAvatarSvg('user_2', 'Elena Vance'),
    bannerUrl: generateProceduralArtworkSvg('banner_elena', 'banner'),
    isExpert: true,
    expertSpecialty: 'Character Design & Concept Art',
    expertYearsExp: 8,
    expertRating: 4.8,
    expertReviewCount: 98,
    followersCount: 5210,
    followingCount: 320,
    postsCount: 38,
    likesCount: 29400,
    role: 'expert',
    joinedAt: '2024-02-10'
  },
  {
    uid: 'user_3',
    username: 'minimal_type',
    displayName: 'Lucas Brandt',
    email: 'lucas@arsa.art',
    bio: 'Graphic Designer & Branding Specialist. Focus on grid systems, posters, and Swiss typography.',
    avatarUrl: generateProceduralAvatarSvg('user_3', 'Lucas Brandt'),
    bannerUrl: generateProceduralArtworkSvg('banner_lucas', 'banner'),
    isExpert: false,
    followersCount: 1420,
    followingCount: 210,
    postsCount: 15,
    likesCount: 6800,
    role: 'user',
    joinedAt: '2024-03-01'
  },
  {
    uid: 'admin_1',
    username: 'arsa_admin',
    displayName: 'Arsa Curatorial Team',
    email: 'jaryan10034@gmail.com',
    bio: 'Official Arsa Curator & Community Moderation Lead.',
    avatarUrl: generateProceduralAvatarSvg('admin_1', 'Arsa Curatorial'),
    isExpert: true,
    expertSpecialty: 'Curator & Design Direction',
    expertYearsExp: 15,
    expertRating: 5.0,
    expertReviewCount: 310,
    followersCount: 12500,
    followingCount: 50,
    postsCount: 5,
    likesCount: 45000,
    role: 'admin',
    joinedAt: '2023-11-01'
  }
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post_sunset',
    authorId: 'user_anya',
    authorUsername: 'anya_art',
    authorDisplayName: 'Anya Art',
    authorAvatar: generateProceduralAvatarSvg('user_anya', 'Anya Art'),
    authorIsExpert: true,
    title: 'Sunset Serenity',
    description: "There's something magical about sunsets... the sky turns into a masterpiece for a few moments before the stars take over. ✨ Hope this brings you peace like it did for me while painting this. 💜 #sunset #nature #landscape #digitalpainting #peace",
    category: 'Painting',
    moonPhase: 'full',
    tags: ['sunset', 'nature', 'landscape', 'digitalpainting', 'peace'],
    imageUrl: generateProceduralArtworkSvg('post_sunset', 'lunar', 'Sunset Serenity'),
    likesCount: 328,
    commentsCount: 24,
    savesCount: 142,
    isFeedbackRequested: true,
    feedbackAspects: ['Color', 'Lighting', 'Composition'],
    feedbackQuestion: 'How does the color temperature feel across the horizon line?',
    isExpertReviewed: true,
    avgExpertRating: 4.9,
    isForSale: true,
    priceInCoins: 40,
    salesCount: 8,
    commercialLicense: true,
    createdAt: '2026-08-14T10:30:00Z'
  },
  {
    id: 'post_lost_kingdom',
    authorId: 'user_aarav',
    authorUsername: 'aarav.creates',
    authorDisplayName: 'Aarav Creative',
    authorAvatar: generateProceduralAvatarSvg('user_aarav', 'Aarav Creative'),
    authorIsExpert: true,
    title: 'The Lost Kingdom',
    description: 'Deep inside the whispering emerald valley, the ancient citadel echoes with forgotten songs. Chapter 1: Where the river meets the mist.',
    category: 'Story',
    moonPhase: 'full',
    tags: ['story', 'fantasy', 'adventure', 'writing', 'worldbuilding'],
    imageUrl: generateProceduralArtworkSvg('post_lost_kingdom', 'architectural', 'The Lost Kingdom'),
    likesCount: 512,
    commentsCount: 64,
    savesCount: 290,
    isFeedbackRequested: true,
    feedbackAspects: ['Narrative', 'Pacing', 'Emotion'],
    feedbackQuestion: 'Does the opening paragraph draw you into the fantasy universe?',
    isExpertReviewed: true,
    avgExpertRating: 4.8,
    isForSale: true,
    priceInCoins: 50,
    salesCount: 14,
    commercialLicense: false,
    createdAt: '2026-08-13T16:20:00Z'
  },
  {
    id: 'post_silent_beauty',
    authorId: 'user_2',
    authorUsername: 'cyber_illustrator',
    authorDisplayName: 'Elena Vance',
    authorAvatar: generateProceduralAvatarSvg('user_2', 'Elena Vance'),
    authorIsExpert: true,
    title: 'Silent Beauty',
    description: 'Graphite pencil drawing and soft digital chalk shading. The delicate quietude of morning blossoms in the garden.',
    category: 'Drawing',
    moonPhase: 'new',
    tags: ['drawing', 'sketch', 'pencil', 'portrait', 'botanical'],
    imageUrl: generateProceduralArtworkSvg('post_silent_beauty', 'botanical', 'Silent Beauty'),
    likesCount: 432,
    commentsCount: 38,
    savesCount: 210,
    isFeedbackRequested: false,
    isExpertReviewed: true,
    avgExpertRating: 5.0,
    isForSale: true,
    priceInCoins: 30,
    salesCount: 19,
    commercialLicense: true,
    createdAt: '2026-08-13T12:00:00Z'
  },
  {
    id: 'post_future_city',
    authorId: 'user_3',
    authorUsername: 'minimal_type',
    authorDisplayName: 'Lucas Brandt',
    authorAvatar: generateProceduralAvatarSvg('user_3', 'Lucas Brandt'),
    title: 'Future City - Kinetic Typography & Layout',
    description: 'Posters and isometric grid exploration for a futuristic transit identity. High-contrast neon cyan and magenta accents.',
    category: 'Graphic Design',
    moonPhase: 'eclipse',
    tags: ['graphicdesign', 'poster', 'futuristic', 'typography', 'branding'],
    imageUrl: generateProceduralArtworkSvg('post_future_city', 'architectural', 'Future City'),
    likesCount: 398,
    commentsCount: 27,
    savesCount: 180,
    isFeedbackRequested: true,
    feedbackAspects: ['Composition', 'Typography', 'Color'],
    feedbackQuestion: 'How is the typographic balance across the headline layers?',
    isExpertReviewed: false,
    isForSale: true,
    priceInCoins: 60,
    salesCount: 5,
    commercialLicense: true,
    createdAt: '2026-08-12T18:40:00Z'
  },
  {
    id: 'post_sky_speaks',
    authorId: 'user_anya',
    authorUsername: 'anya_art',
    authorDisplayName: 'Anya Art',
    authorAvatar: generateProceduralAvatarSvg('user_anya', 'Anya Art'),
    authorIsExpert: true,
    title: 'The Sky Speaks',
    description: 'A poetic short story paired with cloud watercolor textures: "Look up when words fail you; the clouds are already writing your unspoken thoughts."',
    category: 'Story',
    moonPhase: 'full',
    tags: ['poetry', 'story', 'clouds', 'mindfulness', 'inspiration'],
    imageUrl: generateProceduralArtworkSvg('post_sky_speaks', 'cosmic', 'The Sky Speaks'),
    likesCount: 245,
    commentsCount: 32,
    savesCount: 110,
    isFeedbackRequested: false,
    isExpertReviewed: true,
    avgExpertRating: 4.9,
    createdAt: '2026-08-12T09:15:00Z'
  },
  {
    id: 'post_color_dreams',
    authorId: 'user_aarav',
    authorUsername: 'aarav.creates',
    authorDisplayName: 'Aarav Creative',
    authorAvatar: generateProceduralAvatarSvg('user_aarav', 'Aarav Creative'),
    authorIsExpert: true,
    title: 'Color of Dreams',
    description: 'Expressive dreamscape character illustration experimenting with pastel gouache digital overlays and glowing starlight.',
    category: 'Drawing',
    moonPhase: 'crescent',
    tags: ['illustration', 'drawing', 'dreamscape', 'characterart', 'fantasy'],
    imageUrl: generateProceduralArtworkSvg('post_color_dreams', 'abstract', 'Color of Dreams'),
    likesCount: 312,
    commentsCount: 48,
    savesCount: 165,
    isFeedbackRequested: true,
    feedbackAspects: ['Color', 'Lighting'],
    feedbackQuestion: 'Does the starlight effect stand out enough without overpowering the face?',
    isExpertReviewed: true,
    avgExpertRating: 4.8,
    createdAt: '2026-08-11T20:30:00Z'
  },
  {
    id: 'post_1',
    authorId: 'user_1',
    authorUsername: 'calligraphy_master',
    authorDisplayName: 'Amir Al-Khat',
    authorAvatar: generateProceduralAvatarSvg('user_1', 'Amir Al-Khat'),
    authorIsExpert: true,
    title: 'The Ink Symphony - Modern Moonlit Calligraphy',
    description: 'Gold and silver ink on heavy midnight indigo cotton paper. Exploring fluid curve transitions and rhythmic spacing inspired by classical Naskh and modern abstract forms.',
    category: 'Calligraphy',
    calligraphySubcategory: 'Arabic',
    moonPhase: 'crescent',
    tags: ['calligraphy', 'ink', 'arabic', 'typography', 'traditional', 'moon'],
    imageUrl: moonHeroImg,
    likesCount: 842,
    commentsCount: 36,
    savesCount: 215,
    isFeedbackRequested: true,
    feedbackAspects: ['Composition', 'Typography', 'Lighting'],
    feedbackQuestion: 'How is the balance between the gold ink density and negative space?',
    isExpertReviewed: true,
    avgExpertRating: 4.9,
    createdAt: '2026-08-11T14:20:00Z'
  },
  {
    id: 'post_dream_explorer',
    authorId: 'user_2',
    authorUsername: 'cyber_illustrator',
    authorDisplayName: 'Elena Vance',
    authorAvatar: generateProceduralAvatarSvg('user_2', 'Elena Vance'),
    authorIsExpert: true,
    title: 'Dream Explorer - 2D Frame Animation Loop',
    description: 'Animated 24fps keyframe study of an astronaut stargazing across celestial crystal formations. Rendered in Procreate Dreams and After Effects.',
    category: 'Animation',
    moonPhase: 'eclipse',
    tags: ['animation', 'motion', 'loop', 'scifi', '2danimation'],
    imageUrl: generateProceduralArtworkSvg('post_dream_explorer', 'cosmic', 'Dream Explorer'),
    likesCount: 620,
    commentsCount: 51,
    savesCount: 340,
    isFeedbackRequested: true,
    feedbackAspects: ['Motion', 'Lighting', 'Color'],
    feedbackQuestion: 'How is the ease-in curve on the floating crystal rotation?',
    isExpertReviewed: true,
    avgExpertRating: 4.9,
    createdAt: '2026-08-10T11:20:00Z'
  },
  {
    id: 'post_5',
    authorId: 'admin_1',
    authorUsername: 'arsa_admin',
    authorDisplayName: 'Arsa Curatorial Team',
    authorAvatar: generateProceduralAvatarSvg('admin_1', 'Arsa Curatorial'),
    authorIsExpert: true,
    title: 'Arsa Moon Edition - UI & Canvas Architecture',
    description: 'A dark mode interface design for Arsa Sanctuary, featuring midnight glass cards, sky blue highlights, and celestial critique badges.',
    category: 'UI/UX',
    moonPhase: 'new',
    tags: ['ui', 'ux', 'darkmode', 'moon', 'arsa', 'designsystem'],
    imageUrl: uiMockupImg,
    likesCount: 1540,
    commentsCount: 42,
    savesCount: 520,
    isFeedbackRequested: true,
    feedbackAspects: ['Composition', 'Branding', 'Lighting'],
    feedbackQuestion: 'How is the contrast between the midnight canvas and sky-blue action buttons?',
    isExpertReviewed: true,
    avgExpertRating: 5.0,
    createdAt: '2026-08-12T11:00:00Z'
  }
];

export const INITIAL_BOOKS: ArtBook[] = [
  {
    id: 'book_1',
    authorId: 'user_1',
    authorUsername: 'calligraphy_master',
    authorDisplayName: 'Amir Al-Khat',
    authorAvatar: generateProceduralAvatarSvg('user_1', 'Amir Al-Khat'),
    title: 'The Art of Sacred Moon Strokes - Vol. 1',
    description: 'A curated collection of 12 master calligraphy studies spanning classical Arabic scripts, Gothic blackletter, and modern experimental brushwork.',
    coverUrl: calligraphyPlateImg,
    category: 'Calligraphy',
    tags: ['calligraphybook', 'sketchbook', 'lettering', 'artbook'],
    pagesCount: 4,
    likesCount: 650,
    savesCount: 280,
    commentsCount: 22,
    isPublished: true,
    createdAt: '2026-08-05T12:00:00Z',
    pages: [
      {
        id: 'bp_1',
        bookId: 'book_1',
        pageIndex: 0,
        title: 'Cover & Preface',
        imageUrl: calligraphyPlateImg,
        caption: 'The intersection of ancient line weight and modern spatial dynamic.'
      },
      {
        id: 'bp_2',
        bookId: 'book_1',
        pageIndex: 1,
        title: 'Plate 01: Naskh Moon Flow',
        imageUrl: moonHeroImg,
        caption: 'Fluid horizontal emphasis with elevated diacritical markings.'
      },
      {
        id: 'bp_3',
        bookId: 'book_1',
        pageIndex: 2,
        title: 'Plate 02: Gothic Interlocking',
        imageUrl: generateProceduralArtworkSvg('bp_3', 'calligraphy', 'Gothic Interlocking'),
        caption: 'Strict verticality with angled hairline flourishes.'
      },
      {
        id: 'bp_4',
        bookId: 'book_1',
        pageIndex: 3,
        title: 'Plate 03: Brush Abstraction',
        imageUrl: generateProceduralArtworkSvg('bp_4', 'abstract', 'Brush Abstraction'),
        caption: 'Broad sumi brush strokes with dry-edge grain texture.'
      }
    ]
  },
  {
    id: 'book_2',
    authorId: 'user_2',
    authorUsername: 'cyber_illustrator',
    authorDisplayName: 'Elena Vance',
    authorAvatar: generateProceduralAvatarSvg('user_2', 'Elena Vance'),
    title: 'Neon Odyssey - Worldbuilding Artbook',
    description: 'Character turnarounds, environment moodboards, and vehicle blueprints for sci-fi universe building.',
    coverUrl: generateProceduralBookCoverSvg('book_2', 'Neon Odyssey', 'Concept Art'),
    category: 'Concept Art',
    tags: ['conceptartbook', 'scifi', 'characterdesign', 'worldbuilding'],
    pagesCount: 3,
    likesCount: 920,
    savesCount: 410,
    commentsCount: 31,
    isPublished: true,
    createdAt: '2026-08-01T15:30:00Z',
    pages: [
      {
        id: 'bp_21',
        bookId: 'book_2',
        pageIndex: 0,
        title: 'Protagonist Keyframe',
        imageUrl: generateProceduralArtworkSvg('bp_21', 'cosmic', 'Protagonist Keyframe'),
        caption: 'Main heroine in high-orbit atmospheric entry gear.'
      },
      {
        id: 'bp_22',
        bookId: 'book_2',
        pageIndex: 1,
        title: 'Cyber District Environment',
        imageUrl: generateProceduralArtworkSvg('bp_22', 'architectural', 'Cyber District'),
        caption: 'Atmospheric light bounce in rain-slicked neon alleys.'
      },
      {
        id: 'bp_23',
        bookId: 'book_2',
        pageIndex: 2,
        title: 'Weapon & Gear Specs',
        imageUrl: generateProceduralArtworkSvg('bp_23', 'abstract', 'Gear Specs'),
        caption: 'Holographic sight and kinetic energy dampener diagrams.'
      }
    ]
  }
];

export const INITIAL_EXPERT_REVIEWS: ExpertReview[] = [
  {
    id: 'review_1',
    postId: 'post_sunset',
    expertId: 'admin_1',
    expertName: 'Arsa Curatorial Team',
    expertAvatar: generateProceduralAvatarSvg('admin_1', 'Arsa Curatorial'),
    expertSpecialty: 'Curator & Design Direction',
    rating: 4.9,
    strengths: [
      'Luminous sunset glow with harmonious warm-to-cool palette transitions',
      'Gentle depth layering across the distant mountain silhouette',
      'Evocative emotional tone and peaceful atmospheric mood'
    ],
    weaknesses: [
      'Could refine foreground foliage contrast for even greater dimension'
    ],
    suggestions: [
      'Add a soft rim light on the foreground flowers to accentuate the sunset glow'
    ],
    overallFeedback: 'A breathtakingly serene creation. The warmth and tranquility evoke immediate emotional connection.',
    createdAt: '2026-08-14T11:00:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_1',
    recipientId: 'current_user',
    actorId: 'user_anya',
    actorUsername: 'anya_art',
    actorAvatar: generateProceduralAvatarSvg('user_anya', 'Anya Art'),
    type: 'like',
    targetId: 'post_sunset',
    targetTitle: 'Sunset Serenity',
    targetType: 'post',
    message: 'liked your artwork.',
    isRead: false,
    createdAt: '2026-08-14T10:45:00Z'
  },
  {
    id: 'notif_2',
    recipientId: 'current_user',
    actorId: 'user_aarav',
    actorUsername: 'aarav.creates',
    actorAvatar: generateProceduralAvatarSvg('user_aarav', 'Aarav Creative'),
    type: 'comment',
    targetId: 'post_sunset',
    targetTitle: 'Sunset Serenity',
    targetType: 'post',
    message: 'commented: "The brushwork on the sunset clouds is truly magical!"',
    isRead: false,
    createdAt: '2026-08-14T10:50:00Z'
  },
  {
    id: 'notif_3',
    recipientId: 'current_user',
    actorId: 'user_2',
    actorUsername: 'cyber_illustrator',
    actorAvatar: generateProceduralAvatarSvg('user_2', 'Elena Vance'),
    type: 'follow',
    targetId: 'current_user',
    targetType: 'user',
    message: 'started following your creative journey.',
    isRead: false,
    createdAt: '2026-08-14T09:30:00Z'
  },
  {
    id: 'notif_4',
    recipientId: 'current_user',
    actorId: 'admin_1',
    actorUsername: 'arsa_admin',
    actorAvatar: generateProceduralAvatarSvg('admin_1', 'Arsa Curatorial'),
    type: 'expert_review',
    targetId: 'post_sunset',
    targetTitle: 'Sunset Serenity',
    targetType: 'post',
    message: 'reviewed your artwork with a 4.9 rating! 🏆',
    isRead: false,
    createdAt: '2026-08-14T11:05:00Z'
  },
  {
    id: 'notif_5',
    recipientId: 'current_user',
    actorId: 'user_3',
    actorUsername: 'minimal_type',
    actorAvatar: generateProceduralAvatarSvg('user_3', 'Lucas Brandt'),
    type: 'like',
    targetId: 'post_lost_kingdom',
    targetTitle: 'The Lost Kingdom',
    targetType: 'post',
    message: 'saved your story to their collection.',
    isRead: false,
    createdAt: '2026-08-13T17:10:00Z'
  }
];

export const CATEGORY_LIST = [
  'Story Writing',
  'Drawings',
  'Graphic Design',
  'Animation',
  'Painting',
  'Others',
  'Calligraphy',
  'Digital Art',
  'Illustration',
  'Character Design',
  'UI/UX'
] as const;

export const CALLIGRAPHY_SUBCATEGORIES = [
  'Modern',
  'Brush',
  'Gothic',
  'Copperplate',
  'Blackletter',
  'Arabic',
  'Devanagari',
  'Latin',
  'Experimental',
  'Traditional'
] as const;

export const mockCommunityGroups = [
  {
    id: 'g1',
    name: 'Art & Illustration',
    description: 'Share your sketches, digital artwork, lineart, and get gentle, constructive feedback.',
    iconEmoji: '🎨',
    membersCount: 12400,
    postsCount: 3420
  },
  {
    id: 'g2',
    name: 'Writers Circle',
    description: 'For storytellers, poets, and essayists looking to refine their narrative prose.',
    iconEmoji: '📖',
    membersCount: 8700,
    postsCount: 1940
  },
  {
    id: 'g3',
    name: 'Design & Graphics',
    description: 'Explore typography, logo creation, branding guidelines, and poster layouts.',
    iconEmoji: '💻',
    membersCount: 9200,
    postsCount: 2150
  },
  {
    id: 'g4',
    name: 'Learn Together',
    description: 'Daily creative prompts, beginner tutorials, and technique breakdowns.',
    iconEmoji: '✨',
    membersCount: 6100,
    postsCount: 890
  }
];

export const mockChatConversations = [
  {
    id: 'c1',
    participantName: 'Anya Art',
    participantAvatar: generateProceduralAvatarSvg('user_anya', 'Anya Art'),
    lastMessage: 'Loved your recent sunset painting so much! ✨ Which brushes did you use for the clouds?',
    lastMessageTime: '12:45 PM',
    unreadCount: 2,
    messages: [
      {
        id: 'm1',
        senderId: 'anya',
        text: 'Hey there! How has your creative week been going?',
        timestamp: '12:40 PM'
      },
      {
        id: 'm2',
        senderId: 'current-user',
        text: 'Hello Anya! It has been great, working on some new color palettes today.',
        timestamp: '12:42 PM'
      },
      {
        id: 'm3',
        senderId: 'anya',
        text: 'Loved your recent sunset painting so much! ✨ Which brushes did you use for the clouds?',
        timestamp: '12:45 PM'
      }
    ]
  },
  {
    id: 'c2',
    participantName: 'Aarav Creative',
    participantAvatar: generateProceduralAvatarSvg('user_aarav', 'Aarav Creative'),
    lastMessage: 'That fantasy worldbuilding chapter is ready for review!',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    messages: [
      {
        id: 'm4',
        senderId: 'aarav',
        text: 'That fantasy worldbuilding chapter is ready for review!',
        timestamp: 'Yesterday'
      }
    ]
  },
  {
    id: 'c3',
    participantName: 'Elena Vance',
    participantAvatar: generateProceduralAvatarSvg('user_2', 'Elena Vance'),
    lastMessage: 'Let us connect on the next character design challenge 🎨',
    lastMessageTime: '2d ago',
    unreadCount: 0,
    messages: [
      {
        id: 'm5',
        senderId: 'elena',
        text: 'Let us connect on the next character design challenge 🎨',
        timestamp: '2d ago'
      }
    ]
  }
];

export const mockCreatorCollections = [
  {
    id: 'col_1',
    title: 'Nature Love 🌿',
    description: 'Botanical studies, landscapes, and sunset skies.',
    itemCount: 14,
    coverUrl: generateProceduralArtworkSvg('col_nature', 'botanical', 'Nature Love')
  },
  {
    id: 'col_2',
    title: 'Sketchbook Diaries 📖',
    description: 'Graphite sketches, pencil studies, and character turnarounds.',
    itemCount: 22,
    coverUrl: generateProceduralArtworkSvg('col_sketch', 'portrait', 'Sketchbook Diaries')
  },
  {
    id: 'col_3',
    title: 'Dream World 🌌',
    description: 'Luminous twilight concept art and sci-fi landscapes.',
    itemCount: 9,
    coverUrl: generateProceduralArtworkSvg('col_dream', 'cosmic', 'Dream World')
  }
];

export const INITIAL_TOP_ARTISTS = [
  {
    id: 'user_aarav',
    name: 'Aarav Creative',
    username: 'aarav.creates',
    avatarUrl: generateProceduralAvatarSvg('user_aarav', 'Aarav Creative'),
    specialty: 'Digital Painting & Storytelling',
    followersCount: 2340,
    isExpert: true
  },
  {
    id: 'user_anya',
    name: 'Anya Art',
    username: 'anya_art',
    avatarUrl: generateProceduralAvatarSvg('user_anya', 'Anya Art'),
    specialty: 'Character Illustration',
    followersCount: 1890,
    isExpert: false
  },
  {
    id: 'user_2',
    name: 'Elena Vance',
    username: 'cyber_illustrator',
    avatarUrl: generateProceduralAvatarSvg('user_2', 'Elena Vance'),
    specialty: 'Cyberpunk & 3D Lighting',
    followersCount: 3120,
    isExpert: true
  },
  {
    id: 'user_3',
    name: 'Liam Vance',
    username: 'minimal_type',
    avatarUrl: generateProceduralAvatarSvg('user_3', 'Liam Vance'),
    specialty: 'Swiss Grid & Custom Type',
    followersCount: 1450,
    isExpert: false
  }
];

export const INITIAL_TRENDING_TAGS = [
  'calligraphy',
  'digitalart',
  'characterdesign',
  'storywriting',
  'typography',
  '3dart',
  'watercolors'
];

export const INITIAL_REDEEM_REWARDS: RedeemReward[] = [
  {
    id: 'reward_cash_10',
    title: '₹10 Instant Cash / UPI',
    description: 'Direct transfer to your Google Pay, PhonePe, Paytm or any UPI ID.',
    costInCoins: 100,
    category: 'cash',
    rewardValue: '₹10.00 UPI Cash',
    icon: '💸',
    partnerName: 'Arsa Creator Payouts',
    codePrefix: 'UPI-CASH',
    badgeColor: 'emerald',
    isPopular: true
  },
  {
    id: 'reward_coupon_art_25',
    title: '25% Off Art Supplies & Canvas',
    description: 'Redeemable on brushes, gouache palettes, sketchbooks & canvases at partner stores.',
    costInCoins: 100,
    category: 'coupon',
    rewardValue: '25% Discount Coupon',
    icon: '🎨',
    partnerName: 'ArtCraft Collective',
    codePrefix: 'ARSA-CRAFT25',
    badgeColor: 'purple',
    isPopular: true
  },
  {
    id: 'reward_cash_50',
    title: '₹50 Real Cash / UPI Transfer',
    description: 'Instant creator payout transferred directly to your bank UPI address.',
    costInCoins: 500,
    category: 'cash',
    rewardValue: '₹50.00 UPI Cash',
    icon: '💰',
    partnerName: 'Arsa Creator Payouts',
    codePrefix: 'UPI-CASH50',
    badgeColor: 'emerald',
    isPopular: false
  },
  {
    id: 'reward_book_voucher_50',
    title: '₹50 Art Book & Print Voucher',
    description: 'Get ₹50 off printed art books, zines, and custom calligraphy posters.',
    costInCoins: 200,
    category: 'coupon',
    rewardValue: '₹50 Store Voucher',
    icon: '📖',
    partnerName: 'Arsa Publishing House',
    codePrefix: 'BOOK-VOUCHER50',
    badgeColor: 'indigo',
    isPopular: false
  },
  {
    id: 'reward_pro_badge_150',
    title: 'Verified Pro Creator Badge (30 Days)',
    description: 'Golden spotlight avatar ring, verified checkmark, and 2x feed visibility for 30 days.',
    costInCoins: 150,
    category: 'badge',
    rewardValue: 'Pro Badge (30 Days)',
    icon: '👑',
    partnerName: 'ARSA Community',
    codePrefix: 'PRO-BADGE30',
    badgeColor: 'amber',
    isPopular: true
  },
  {
    id: 'reward_giftcard_100',
    title: '₹100 Amazon / Flipkart E-Gift Card',
    description: 'Instant digital gift card code sent to your registered email or copyable in app.',
    costInCoins: 1000,
    category: 'giftcard',
    rewardValue: '₹100 E-Gift Card',
    icon: '🎁',
    partnerName: 'Amazon / Flipkart',
    codePrefix: 'AMZN-ARSA100',
    badgeColor: 'sky',
    isPopular: false
  }
];

export const INITIAL_TRANSACTIONS: CoinTransaction[] = [
  {
    id: 'tx_1',
    userId: 'user_aarav',
    amount: 100,
    type: 'daily_bonus',
    title: 'Welcome Sanctuary Grant',
    description: '100 starting Arsa Coins awarded upon joining Arsa 2.0.',
    whyEarnedNote: 'Starting 100 Arsa Coins granted during Arsa 2.0 onboarding.',
    timestamp: '2026-08-14T08:00:00Z'
  }
];

export const INITIAL_CLAIMED_REWARDS: ClaimedReward[] = [
  {
    id: 'claim_1',
    rewardId: 'reward_coupon_art_25',
    title: '25% Off Art Supplies & Canvas',
    rewardValue: '25% Discount Coupon',
    costInCoins: 100,
    code: 'ARSA-CRAFT25-9812',
    claimedAt: '2026-08-15T16:00:00Z',
    category: 'coupon',
    status: 'completed',
    expiresAt: '2026-09-15'
  }
];

// ==========================================
// 1. ARTIST LEVELS & XP CONFIG & DATA
// ==========================================

import {
  ArtistLevel,
  Achievement,
  XpActivity,
  CritiqueRequest,
  StructuredCritique,
  GrowthMilestone,
  GrowthComparison,
  ArtistGrowthSummary
} from '../types';

export const ARTIST_LEVELS: ArtistLevel[] = [
  {
    level: 1,
    title: 'New Artist',
    minXp: 0,
    maxXp: 500,
    icon: '🌙',
    badgeColor: 'from-slate-500 to-slate-400',
    description: 'The beginning of your artistic odyssey under the moonlit sky. Learn foundations and share your initial creations.',
    perks: ['Upload up to 5 artworks / day', 'Join Community Guilds', 'Basic Artemis Art Review']
  },
  {
    level: 2,
    title: 'Apprentice',
    minXp: 500,
    maxXp: 1200,
    icon: '✨',
    badgeColor: 'from-sky-500 to-blue-400',
    description: 'Honing creative discipline, experimenting with diverse mediums, and engaging with structured peer critiques.',
    perks: ['Post in Critique Rooms', 'Create Art Books', 'Custom Profile Badge', 'Earn +10% Coins']
  },
  {
    level: 3,
    title: 'Creator',
    minXp: 1200,
    maxXp: 2200,
    icon: '🎨',
    badgeColor: 'from-purple-500 to-indigo-400',
    description: 'A confident creator with a recognizable visual signature. Unlocks monetization and advanced AI blueprints.',
    perks: ['Sell Artworks in Marketplace', 'Unlock High-Res Download Downloads', 'Detailed Artemis Blueprint Generation']
  },
  {
    level: 4,
    title: 'Artisan',
    minXp: 2200,
    maxXp: 3500,
    icon: '🛠️',
    badgeColor: 'from-pink-500 to-rose-400',
    description: 'Demonstrating technical command over color, lighting, and composition. Actively mentors newer artists.',
    perks: ['Featured in Community Spotlight', 'Host Critique Sessions', 'Custom Banner Themes', 'Earn 2x Daily Streak XP']
  },
  {
    level: 5,
    title: 'Skilled Artist',
    minXp: 3500,
    maxXp: 5200,
    icon: '🌟',
    badgeColor: 'from-amber-500 to-orange-400',
    description: 'High acclaim within the realm of Arsa. Recognized for consistent creative output and insightful critiques.',
    perks: ['Official Verified Artist Checkmark', 'Priority Artemis Mentorship', 'Direct Commission Inquiries']
  },
  {
    level: 6,
    title: 'Master',
    minXp: 5200,
    maxXp: 7500,
    icon: '👑',
    badgeColor: 'from-emerald-500 to-teal-400',
    description: 'A visionary master shaping artistic trends, leading masterclasses, and guiding the future of creative expression.',
    perks: ['Host Masterclasses & Workshops', 'Jury for Arsa Art Challenges', 'Custom Profile Domain / Handle']
  },
  {
    level: 7,
    title: 'Luminary',
    minXp: 7500,
    maxXp: 10500,
    icon: '🌌',
    badgeColor: 'from-fuchsia-600 via-purple-600 to-sky-400',
    description: 'The pinnacle of creative excellence. A revered luminary whose works define celestial perfection in the Arsa cosmos.',
    perks: ['Celestial Hall of Fame Entry', 'Exclusive Golden Bow Artemis Status', 'Platform-wide Creator Royalties']
  }
];

export function getArtistLevelInfo(xp: number = 0): {
  currentLevel: ArtistLevel;
  nextLevel: ArtistLevel | null;
  progressPercent: number;
  xpInCurrentLevel: number;
  xpNeededForNextLevel: number;
  xpToNextLevel: number;
  xpRemainingInLevel: number;
  levelSpan: number;
} {
  const safeXp = typeof xp === 'number' && !isNaN(xp) ? Math.max(0, xp) : 0;
  const currentLevel = [...ARTIST_LEVELS]
    .reverse()
    .find(l => safeXp >= l.minXp) || ARTIST_LEVELS[0];

  const currentIndex = ARTIST_LEVELS.findIndex(l => l.level === currentLevel.level);
  const nextLevel = currentIndex < ARTIST_LEVELS.length - 1 ? ARTIST_LEVELS[currentIndex + 1] : null;

  if (!nextLevel) {
    return {
      currentLevel,
      nextLevel: null,
      progressPercent: 100,
      xpInCurrentLevel: safeXp - currentLevel.minXp,
      xpNeededForNextLevel: 0,
      xpToNextLevel: 0,
      xpRemainingInLevel: 0,
      levelSpan: 1000
    };
  }

  const xpNeeded = Math.max(1, nextLevel.minXp - currentLevel.minXp);
  const xpCurrent = Math.max(0, safeXp - currentLevel.minXp);
  const progressPercent = Math.min(100, Math.max(0, Math.round((xpCurrent / xpNeeded) * 100)));
  const xpToNext = Math.max(0, nextLevel.minXp - safeXp);

  return {
    currentLevel,
    nextLevel,
    progressPercent,
    xpInCurrentLevel: xpCurrent,
    xpNeededForNextLevel: xpNeeded,
    xpToNextLevel: xpToNext,
    xpRemainingInLevel: xpToNext,
    levelSpan: xpNeeded
  };
}

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach_first_light',
    title: 'First Light',
    description: 'Upload your first artwork to the moonlit gallery.',
    icon: '🌙',
    unlocked: true,
    unlockedAt: '2026-08-14T08:30:00Z',
    currentProgress: 1,
    maxProgress: 1,
    xpReward: 150,
    rarity: 'common'
  },
  {
    id: 'ach_rising_star',
    title: 'Rising Star',
    description: 'Accumulate experience and ascend to Level 3 (Creator).',
    icon: '✨',
    unlocked: true,
    unlockedAt: '2026-08-15T10:00:00Z',
    currentProgress: 3,
    maxProgress: 3,
    xpReward: 300,
    rarity: 'rare'
  },
  {
    id: 'ach_art_explorer',
    title: 'Art Explorer',
    description: 'Upload artworks across 3 distinct creative categories.',
    icon: '🎨',
    unlocked: true,
    unlockedAt: '2026-08-16T12:00:00Z',
    currentProgress: 3,
    maxProgress: 3,
    xpReward: 250,
    rarity: 'rare'
  },
  {
    id: 'ach_helpful_artist',
    title: 'Helpful Artist',
    description: 'Give high-quality structured feedback in Critique Rooms.',
    icon: '💬',
    unlocked: false,
    currentProgress: 4,
    maxProgress: 5,
    xpReward: 200,
    rarity: 'rare'
  },
  {
    id: 'ach_challenger',
    title: 'Challenger',
    description: 'Submit an entry and complete your first community art challenge.',
    icon: '🏆',
    unlocked: true,
    unlockedAt: '2026-08-17T15:20:00Z',
    currentProgress: 1,
    maxProgress: 1,
    xpReward: 350,
    rarity: 'epic'
  },
  {
    id: 'ach_artemis_approved',
    title: 'Artemis Approved',
    description: 'Complete a full divine Artemis AI artwork critique and sketch overlay.',
    icon: '🤖',
    unlocked: true,
    unlockedAt: '2026-08-18T19:00:00Z',
    currentProgress: 1,
    maxProgress: 1,
    xpReward: 300,
    rarity: 'epic'
  },
  {
    id: 'ach_master_of_light',
    title: 'Master of Light',
    description: 'Receive 5 or more "Helpful" votes from fellow peers on your critiques.',
    icon: '🌟',
    unlocked: false,
    currentProgress: 3,
    maxProgress: 5,
    xpReward: 400,
    rarity: 'epic'
  },
  {
    id: 'ach_ink_virtuoso',
    title: 'Ink Virtuoso',
    description: 'Create and publish an expressive calligraphy or brush stroke plate.',
    icon: '📜',
    unlocked: true,
    unlockedAt: '2026-08-18T20:10:00Z',
    currentProgress: 1,
    maxProgress: 1,
    xpReward: 250,
    rarity: 'rare'
  },
  {
    id: 'ach_luminary',
    title: 'Luminary',
    description: 'Reach the highest available celestial level (Level 7).',
    icon: '🌌',
    unlocked: false,
    currentProgress: 2450,
    maxProgress: 7500,
    xpReward: 1000,
    rarity: 'celestial'
  }
];

export const INITIAL_XP_ACTIVITIES: XpActivity[] = [
  {
    id: 'xp_act_1',
    action: 'Completed Artemis Divine Review',
    xpGained: 100,
    timestamp: '2026-08-19T07:15:00Z',
    targetTitle: 'Sunset Silhouette Oil Study',
    icon: '🤖'
  },
  {
    id: 'xp_act_2',
    action: 'Received Helpful Vote on Critique',
    xpGained: 50,
    timestamp: '2026-08-18T21:40:00Z',
    targetTitle: 'Critique on "Neon Cyberscape"',
    icon: '🌟'
  },
  {
    id: 'xp_act_3',
    action: 'Constructive Critique Given',
    xpGained: 75,
    timestamp: '2026-08-18T18:25:00Z',
    targetTitle: 'Moonlit Mountain Lake Study',
    icon: '💬'
  },
  {
    id: 'xp_act_4',
    action: 'Uploaded Masterpiece Artwork',
    xpGained: 150,
    timestamp: '2026-08-17T14:10:00Z',
    targetTitle: 'Celestial Bloom & Constellations',
    icon: '🎨'
  },
  {
    id: 'xp_act_5',
    action: 'Maintained 3-Day Creative Streak',
    xpGained: 50,
    timestamp: '2026-08-17T09:00:00Z',
    targetTitle: 'Daily Creative Practice',
    icon: '🔥'
  },
  {
    id: 'xp_act_6',
    action: 'Completed Profile & Creator Bio',
    xpGained: 100,
    timestamp: '2026-08-14T08:10:00Z',
    targetTitle: 'Creator Onboarding',
    icon: '🌙'
  }
];

// ==========================================
// 2. CRITIQUE ROOMS MOCK DATA
// ==========================================

export const INITIAL_CRITIQUE_REQUESTS: CritiqueRequest[] = [
  {
    id: 'crit_req_1',
    postId: 'post_sunset',
    title: 'Sunset Over Distant Peaks',
    description: 'Experimenting with dramatic warm-to-cool value transitions and soft atmospheric perspective. Wondering if the silhouette trees in the foreground are too heavy or if the horizon line feels grounded.',
    imageUrl: generateProceduralArtworkSvg('crit_req_1', 'lunar', 'Sunset Over Peaks'),
    category: 'Digital Art',
    artistId: 'user_aarav',
    artistUsername: 'aarav_art',
    artistDisplayName: 'Aarav Sharma',
    artistAvatar: generateProceduralAvatarSvg('user_aarav', 'Aarav Sharma'),
    artistLevel: 4,
    artistLevelTitle: 'Artisan',
    feedbackAspects: ['Lighting', 'Composition', 'Color', 'Background'],
    specificQuestions: 'How can I push the specular radiance at the sun horizon without washing out cloud volume? Does the foreground framing help or distract?',
    status: 'open',
    critiquesCount: 3,
    artemisReviewed: true,
    createdAt: '2026-08-19T06:30:00Z'
  },
  {
    id: 'crit_req_2',
    postId: 'post_lost_kingdom',
    title: 'The Lost Kingdom of Aethelgard',
    description: 'An architectural fantasy concept piece. Focused on massive monolithic scale, but I feel the atmospheric fog might be flattening the middle ground towers.',
    imageUrl: generateProceduralArtworkSvg('crit_req_2', 'architectural', 'Aethelgard'),
    category: 'Concept Art',
    artistId: 'user_anya',
    artistUsername: 'anya_art',
    artistDisplayName: 'Anya Art',
    artistAvatar: generateProceduralAvatarSvg('user_anya', 'Anya Art'),
    artistLevel: 5,
    artistLevelTitle: 'Skilled Artist',
    feedbackAspects: ['Perspective', 'Lighting', 'Composition', 'Background'],
    specificQuestions: 'Are the perspective convergence lines pulling the eye effectively to the central citadel? Any tips on value separation in hazy landscapes?',
    status: 'open',
    critiquesCount: 2,
    artemisReviewed: true,
    createdAt: '2026-08-18T22:15:00Z'
  },
  {
    id: 'crit_req_3',
    title: 'Cyberpunk Geisha: Ink & Neon Study',
    description: 'Combining traditional East Asian calligraphy brushwork with bold neon cyberpunk lighting accents. Need thoughts on visual balance between analog ink and digital glow.',
    imageUrl: generateProceduralArtworkSvg('crit_req_3', 'portrait', 'Ink & Neon Study'),
    category: 'Character Design',
    artistId: 'user_2',
    artistUsername: 'cyber_illustrator',
    artistDisplayName: 'Elena Vance',
    artistAvatar: generateProceduralAvatarSvg('user_2', 'Elena Vance'),
    artistLevel: 4,
    artistLevelTitle: 'Artisan',
    feedbackAspects: ['Character design', 'Anatomy', 'Color', 'Lighting'],
    specificQuestions: 'Is the shoulder anatomy accurate under the dynamic neon rim light? Does the high-contrast magenta clash with the cyan highlights?',
    status: 'open',
    critiquesCount: 1,
    artemisReviewed: false,
    createdAt: '2026-08-18T16:40:00Z'
  },
  {
    id: 'crit_req_4',
    title: 'Celestial Calligraphy Plate: "Serenity"',
    description: 'Devanagari experimental brush lettering with gold foil leafing accents. Seeking critique on stroke rhythm, negative space balance, and letter consistency.',
    imageUrl: generateProceduralArtworkSvg('crit_req_4', 'calligraphy', 'Serenity Plate'),
    category: 'Calligraphy',
    artistId: 'user_priya',
    artistUsername: 'priya_inks',
    artistDisplayName: 'Priya Patel',
    artistAvatar: generateProceduralAvatarSvg('user_priya', 'Priya Patel'),
    artistLevel: 3,
    artistLevelTitle: 'Creator',
    feedbackAspects: ['Typography', 'Composition', 'Overall impression'],
    specificQuestions: 'Are the terminal flourishes distracting from letterform legibility? Is the gold shimmer well-distributed across the central axis?',
    status: 'open',
    critiquesCount: 4,
    artemisReviewed: true,
    createdAt: '2026-08-17T11:00:00Z'
  }
];

export const INITIAL_STRUCTURED_CRITIQUES: Record<string, StructuredCritique[]> = {
  'crit_req_1': [
    {
      id: 'scrit_artemis_1',
      critiqueRequestId: 'crit_req_1',
      authorId: 'artemis_ai',
      authorUsername: 'artemis_oracle',
      authorDisplayName: 'Artemis Goddess AI',
      authorAvatar: generateProceduralAvatarSvg('artemis_ai', 'Artemis AI'),
      authorLevel: 7,
      authorLevelTitle: 'Luminary AI Patron',
      isArtemisReview: true,
      whatWorks: 'The luminous color gradient across the celestial upper sky is masterfully handled. The warm cadmium and cool violet tones evoke a genuine twilight radiance that instantly arrests the eye.',
      whatCouldImprove: 'The silhouette tree clusters on the right flank carry slightly too much uniform black value weight, which locks the viewer\'s eye from sweeping naturally toward the golden horizon.',
      suggestion: 'Introduce a gentle atmospheric haze scrim (~15% opacity sky tone) over the lower base of the trees to separate them into distinct foreground and midground planes.',
      artemisNextStep: 'Step 1: Soften background silhouette transitions with a subtle airbrush glaze. Step 2: Reinforce the primary specular light source trajectory (35° moonbeam angle).',
      aspectRatings: {
        'Lighting': 4.8,
        'Composition': 4.6,
        'Color': 4.9,
        'Background': 4.5
      },
      helpfulVotes: 14,
      helpfulUserIds: ['user_anya', 'user_2', 'user_priya'],
      replies: [
        {
          id: 'reply_1_1',
          critiqueId: 'scrit_artemis_1',
          authorId: 'user_aarav',
          authorUsername: 'aarav_art',
          authorDisplayName: 'Aarav Sharma',
          authorAvatar: generateProceduralAvatarSvg('user_aarav', 'Aarav Sharma'),
          isArtistResponse: true,
          content: 'Thank you, Artemis! Glazing that 15% atmospheric haze over the right foreground made an instant difference in depth!',
          createdAt: '2026-08-19T07:45:00Z'
        }
      ],
      createdAt: '2026-08-19T06:35:00Z'
    },
    {
      id: 'scrit_peer_1',
      critiqueRequestId: 'crit_req_1',
      authorId: 'user_anya',
      authorUsername: 'anya_art',
      authorDisplayName: 'Anya Art',
      authorAvatar: generateProceduralAvatarSvg('user_anya', 'Anya Art'),
      authorLevel: 5,
      authorLevelTitle: 'Skilled Artist',
      isArtemisReview: false,
      whatWorks: 'The brush texture on the mountain ridge peaks is super crisp and confident. The contrast against the warm peach horizon creates a really lovely sense of scale.',
      whatCouldImprove: 'The cloud shapes near the top left feel a bit repetitive in brush stroke size. Giving one large dominant cloud anchor would balance the composition nicely.',
      suggestion: 'Try merging two of the upper left cloud ribbons into a single volumetric cumulus body with a warm underbelly highlight.',
      aspectRatings: {
        'Lighting': 4.5,
        'Composition': 4.3,
        'Color': 4.8
      },
      helpfulVotes: 6,
      helpfulUserIds: ['user_2'],
      replies: [],
      createdAt: '2026-08-19T07:10:00Z'
    }
  ],
  'crit_req_2': [
    {
      id: 'scrit_artemis_2',
      critiqueRequestId: 'crit_req_2',
      authorId: 'artemis_ai',
      authorUsername: 'artemis_oracle',
      authorDisplayName: 'Artemis Goddess AI',
      authorAvatar: generateProceduralAvatarSvg('artemis_ai', 'Artemis AI'),
      authorLevel: 7,
      authorLevelTitle: 'Luminary AI Patron',
      isArtemisReview: true,
      whatWorks: 'Magnificent architectural grandeur and imposing vertical scale. The monolithic arches echo ancient Olympian temples with undeniable atmospheric weight.',
      whatCouldImprove: 'Atmospheric perspective density increases too abruptly between the foreground bridge and the second tier battlements, creating a slight "cardboard cutout" stepping effect.',
      suggestion: 'Utilize continuous depth gradients rather than discrete atmospheric value steps. Keep the core focal gate as the sharpest contrast anchor (10% black to 90% specular glow).',
      artemisNextStep: 'Anchor the lowest foundation arches in deep rich ambient occlusion shadows while letting the high spires dissolve into moonlit haze.',
      aspectRatings: {
        'Perspective': 4.7,
        'Lighting': 4.6,
        'Composition': 4.8,
        'Background': 4.4
      },
      helpfulVotes: 9,
      helpfulUserIds: ['user_aarav'],
      replies: [],
      createdAt: '2026-08-18T22:30:00Z'
    }
  ]
};

// ==========================================
// 3. ARSA GROWTH JOURNEY MOCK DATA
// ==========================================

export const INITIAL_GROWTH_MILESTONES: GrowthMilestone[] = [
  {
    id: 'milestone_1',
    date: '2026-01-15T10:00:00Z',
    monthLabel: 'January',
    artworkId: 'post_portrait_study',
    artworkTitle: 'First Portrait Study',
    artworkImageUrl: generateProceduralArtworkSvg('milestone_1', 'portrait', 'First Portrait'),
    category: 'Drawing',
    artistLevelAtTime: 1,
    artistLevelTitleAtTime: 'New Artist',
    xpEarnedAtMilestone: 150,
    feedbackSummary: 'Peers noted expressive eyes, but suggested working on head volume and consistent light direction.',
    artemisInsight: 'Initial foundation with passionate emotional mark-making; anatomy showed minor plane distortion.',
    keyImprovements: [
      'Grounded head volume balance',
      'Established first daily sketchbook habit'
    ],
    aspectScores: [
      { aspect: 'Composition', score: 3.2 },
      { aspect: 'Lighting', score: 3.0 },
      { aspect: 'Anatomy', score: 3.4 },
      { aspect: 'Color', score: 3.1 }
    ]
  },
  {
    id: 'milestone_2',
    date: '2026-03-22T14:30:00Z',
    monthLabel: 'March',
    artworkId: 'post_monochrome_study',
    artworkTitle: 'Monochrome Value Study',
    artworkImageUrl: generateProceduralArtworkSvg('milestone_2', 'lunar', 'Monochrome Study'),
    category: 'Traditional Art',
    artistLevelAtTime: 2,
    artistLevelTitleAtTime: 'Apprentice',
    xpEarnedAtMilestone: 450,
    feedbackSummary: 'Major leap in value hierarchy. Strong chiaroscuro lighting praised across 8 peer reviews.',
    artemisInsight: 'Confidence in 5-step value scales elevated facial structure by ~35%. Clean edge transitions.',
    keyImprovements: [
      'Improved composition & rule of thirds',
      'Clear separation between direct light and ambient bounce'
    ],
    aspectScores: [
      { aspect: 'Composition', score: 4.0 },
      { aspect: 'Lighting', score: 4.2 },
      { aspect: 'Anatomy', score: 3.9 },
      { aspect: 'Color', score: 3.6 }
    ]
  },
  {
    id: 'milestone_3',
    date: '2026-06-10T16:45:00Z',
    monthLabel: 'June',
    artworkId: 'post_lighting_experiment',
    artworkTitle: 'Luminous Color & Lighting Experiment',
    artworkImageUrl: generateProceduralArtworkSvg('milestone_3', 'cosmic', 'Luminous Study'),
    category: 'Digital Art',
    artistLevelAtTime: 3,
    artistLevelTitleAtTime: 'Creator',
    xpEarnedAtMilestone: 1200,
    feedbackSummary: 'Vibrant color harmony and glowing dusk atmosphere. Received 15+ helpful critique responses.',
    artemisInsight: 'Harmonious split-complementary color palette. Brushstroke velocity has matured significantly.',
    keyImprovements: [
      'Mastery of warm/cool color temperature shifts',
      'Dynamic atmospheric depth and aerial perspective'
    ],
    aspectScores: [
      { aspect: 'Composition', score: 4.5 },
      { aspect: 'Lighting', score: 4.7 },
      { aspect: 'Anatomy', score: 4.2 },
      { aspect: 'Color', score: 4.8 }
    ]
  },
  {
    id: 'milestone_4',
    date: '2026-09-05T18:00:00Z',
    monthLabel: 'September',
    artworkId: 'post_lost_kingdom',
    artworkTitle: 'The Lost Kingdom: Final Masterpiece',
    artworkImageUrl: generateProceduralArtworkSvg('milestone_4', 'architectural', 'Lost Kingdom'),
    category: 'Concept Art',
    artistLevelAtTime: 4,
    artistLevelTitleAtTime: 'Artisan',
    xpEarnedAtMilestone: 2450,
    feedbackSummary: 'Featured in Arsa Spotlight! Celebrated by community and Artemis AI for cinematic composition.',
    artemisInsight: 'Exemplary synthesis of golden spiral composition, luminous chiaroscuro, and poetic narrative depth.',
    keyImprovements: [
      'Cinematic focal point alignment with Golden Spiral',
      'Sophisticated subtle textures without noise overload',
      'Consistent master standard across whole portfolio'
    ],
    aspectScores: [
      { aspect: 'Composition', score: 4.9 },
      { aspect: 'Lighting', score: 4.8 },
      { aspect: 'Anatomy', score: 4.6 },
      { aspect: 'Color', score: 4.9 }
    ]
  }
];

export const INITIAL_GROWTH_COMPARISONS: GrowthComparison[] = [
  {
    id: 'comp_1',
    aspectName: 'Chiaroscuro & Value Depth',
    timeframeLabel: '8-Month Evolution',
    beforeTitle: 'First Portrait Value Study',
    beforeDate: 'Jan 2026',
    beforeImageUrl: generateProceduralArtworkSvg('milestone_1', 'portrait', 'First Portrait'),
    afterTitle: 'The Lost Kingdom Masterpiece',
    afterDate: 'Sep 2026',
    afterImageUrl: generateProceduralArtworkSvg('milestone_4', 'architectural', 'Lost Kingdom'),
    artemisInsight: 'Progress from tentative flat values to commanding dynamic contrast (+60% depth enhancement), showing exceptional mastery of rim lighting and dark-to-light focal directing.',
    keyDifferences: [
      'Expanded from 3-tone flat values to rich 7-tone chiaroscuro depth',
      'Unified atmospheric perspective with warm focal highlights',
      'Disciplined edge control distinguishing soft skin from crisp cloth silhouettes'
    ],
    olderArtwork: {
      id: 'milestone_1',
      title: 'First Portrait Study (January)',
      imageUrl: generateProceduralArtworkSvg('milestone_1', 'portrait', 'First Portrait'),
      date: 'Jan 2026',
      level: 'Level 1 — New Artist'
    },
    newerArtwork: {
      id: 'milestone_4',
      title: 'The Lost Kingdom Masterpiece (September)',
      imageUrl: generateProceduralArtworkSvg('milestone_4', 'architectural', 'Lost Kingdom'),
      date: 'Sep 2026',
      level: 'Level 4 — Artisan'
    },
    growthIndicators: [
      {
        name: 'Composition & Flow',
        change: '+53% Growth',
        positive: true,
        note: 'Advanced from flat centered framing to dynamic golden spiral multi-plane depth.'
      },
      {
        name: 'Luminance & Chiaroscuro',
        change: '+60% Radiance',
        positive: true,
        note: 'Mastered 5-step value hierarchies and atmospheric lighting trajectories.'
      },
      {
        name: 'Color Harmony & Temperature',
        change: '+55% Harmony',
        positive: true,
        note: 'Transitioned from raw local colors to unified split-complementary mood palettes.'
      },
      {
        name: 'Technique & Stroke Confidence',
        change: '+45% Precision',
        positive: true,
        note: 'Replaced tentative searching lines with intentional, expressive gestural strokes.'
      },
      {
        name: 'Creative Consistency',
        change: 'Active 24+ Days',
        positive: true,
        note: 'Maintained steady weekly uploads and active critique room collaboration.'
      }
    ]
  },
  {
    id: 'comp_2',
    aspectName: 'Color Harmony & Atmosphere',
    timeframeLabel: '6-Month Leap',
    beforeTitle: 'Raw Chroma Sketch',
    beforeDate: 'Mar 2026',
    beforeImageUrl: generateProceduralArtworkSvg('milestone_2', 'lunar', 'Monochrome Study'),
    afterTitle: 'Luminous Color & Lighting Experiment',
    afterDate: 'Aug 2026',
    afterImageUrl: generateProceduralArtworkSvg('milestone_3', 'cosmic', 'Luminous Study'),
    artemisInsight: 'Replaced saturated raw primary tones with unified chromatic temperature shifts and luminous aerial haze.',
    keyDifferences: [
      'Split-complementary balance between cool ambient shadows and gold highlights',
      'Atmospheric depth clearly separating foreground from background planes',
      'Confidently placed gestural strokes with textured edges'
    ]
  }
];

export const INITIAL_GROWTH_COMPARISON: GrowthComparison = INITIAL_GROWTH_COMPARISONS[0];

export const INITIAL_ARTIST_GROWTH_SUMMARY: ArtistGrowthSummary = {
  strongestImprovement: 'Atmospheric Lighting & Value Contrast (+60% depth enhancement since January)',
  mostConsistentStrength: 'Expressive gestural energy and emotive storytelling mark-making',
  currentFocus: 'Complex multi-figure anatomy balance and peripheral silhouette edge softening',
  recommendedNextStep: 'Experiment with panoramic 21:9 environmental canvases and deeper foreground framing elements.',
  artemisGrowthSynthesis: 'Your journey from January to September demonstrates exceptional creative discipline. Your brushwork has evolved from tentative exploration into confident visual poetry. By continuing to soften peripheral boundaries and honoring primary lighting trajectories, you are on the threshold of Master level artistry.'
};




