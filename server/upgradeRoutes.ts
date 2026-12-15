import { Router } from 'express';

type BroadcastFn = (event: { type: string; threadId?: string; payload: any }) => void;

let broadcastChatEvent: BroadcastFn = () => {};

export function registerChatBroadcaster(fn: BroadcastFn) {
  broadcastChatEvent = fn;
}

const router = Router();

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ==========================================
// IN-MEMORY FULL-STACK STORE (synced with client & WS)
// ==========================================

const userPreferencesStore: Record<string, any> = {};

const threadsStore: Array<any> = [
  {
    id: 'thread_moon_guild',
    title: 'Lunar Ink Collective',
    isGroup: true,
    participantIds: ['current_user', 'user_2', 'user_anya'],
    participantNames: {
      current_user: 'Ariana Moon',
      user_2: 'Elena Vance',
      user_anya: 'Anya Petrova'
    },
    participantAvatars: {
      current_user: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      user_2: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      user_anya: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80'
    },
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    messages: [
      {
        id: 'msg_seed_1',
        threadId: 'thread_moon_guild',
        senderId: 'user_2',
        senderName: 'Elena Vance',
        senderAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        text: 'Welcome to the Eclipse Prompt Sprint! Share your twilight thumbnails here before Friday.',
        readByIds: ['user_2', 'user_anya', 'current_user'],
        createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString()
      },
      {
        id: 'msg_seed_2',
        threadId: 'thread_moon_guild',
        senderId: 'user_anya',
        senderName: 'Anya Petrova',
        senderAvatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80',
        text: 'Just finished a silver gouache ink wash study — uploading my high-res pass shortly.',
        readByIds: ['user_anya', 'current_user'],
        createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString()
      }
    ]
  },
  {
    id: 'thread_dm_elena',
    title: 'Elena Vance',
    isGroup: false,
    participantIds: ['current_user', 'user_2'],
    participantNames: {
      current_user: 'Ariana Moon',
      user_2: 'Elena Vance'
    },
    participantAvatars: {
      current_user: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      user_2: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
    },
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
    messages: [
      {
        id: 'msg_seed_3',
        threadId: 'thread_dm_elena',
        senderId: 'user_2',
        senderName: 'Elena Vance',
        senderAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        text: 'Loved the gold chiaroscuro rim lighting on your latest piece. Open for a collaborative zine?',
        readByIds: ['user_2'],
        createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString()
      }
    ]
  }
];

const savedSearchesStore: Array<any> = [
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
];

const creatorPagesStore: Record<string, any> = {
  current_user: {
    uid: 'current_user',
    customSlug: 'ariana-moon',
    headline: 'Celestial Illustrator, Calligrapher & Visual Storyteller',
    pinnedPostId: 'post_sunset',
    profileThemeId: 'moonlight',
    hireMeEnabled: true,
    commissionStartingCoins: 120,
    turnaroundDays: 5,
    links: [
      { id: 'lnk_1', label: 'Portfolio Archive', url: 'https://arsa.art/u/ariana-moon' },
      { id: 'lnk_2', label: 'Commission Sheet & Terms', url: 'https://arsa.art/commissions/ariana' }
    ]
  }
};

const commissionsStore: Array<any> = [];
const verifiedApplicationsStore: Record<string, any> = {};

const teamsStore: Array<any> = [
  {
    id: 'team_nocturne',
    name: 'Nocturne Atelier Studio',
    handle: 'nocturne_atelier',
    tagline: 'Collaborative editorial illustration, calligraphy zines, and worldbuilding.',
    accentThemeId: 'royal-night',
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    members: [
      {
        uid: 'current_user',
        username: 'ariana_moon',
        displayName: 'Ariana Moon',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        role: 'Owner',
        joinedAt: new Date(Date.now() - 86400000 * 14).toISOString()
      },
      {
        uid: 'user_2',
        username: 'cyber_illustrator',
        displayName: 'Elena Vance',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        role: 'Admin',
        joinedAt: new Date(Date.now() - 86400000 * 10).toISOString()
      }
    ]
  }
];

const helpReportsStore: Array<any> = [];
const legalContactsStore: Array<any> = [];

// ==========================================
// PREFERENCES & THEMES
// ==========================================
router.get('/preferences/:uid', (req, res) => {
  const { uid } = req.params;
  res.json({ success: true, preferences: userPreferencesStore[uid] || null });
});

router.post('/preferences/:uid', (req, res) => {
  const { uid } = req.params;
  userPreferencesStore[uid] = { ...(userPreferencesStore[uid] || {}), ...req.body, updatedAt: new Date().toISOString() };
  res.json({ success: true, preferences: userPreferencesStore[uid] });
});

// ==========================================
// MESSAGING (REST + WS BROADCAST)
// ==========================================
router.get('/messages/threads', (_req, res) => {
  res.json({ success: true, threads: threadsStore });
});

router.post('/messages/threads', (req, res) => {
  const { title, isGroup, participantIds = [], participantNames = {}, participantAvatars = {} } = req.body || {};
  if (!title || typeof title !== 'string') {
    return res.status(400).json({ success: false, error: 'Thread title is required.' });
  }
  const newThread = {
    id: `thread_${Date.now()}`,
    title: title.trim(),
    isGroup: Boolean(isGroup),
    participantIds,
    participantNames,
    participantAvatars,
    lastMessageAt: new Date().toISOString(),
    messages: []
  };
  threadsStore.unshift(newThread);
  broadcastChatEvent({ type: 'thread:new', threadId: newThread.id, payload: newThread });
  res.json({ success: true, thread: newThread });
});

router.post('/messages/send', (req, res) => {
  const { id, threadId, senderId, senderName, senderAvatar, text, imageUrl } = req.body || {};
  const thread = threadsStore.find((t) => t.id === threadId);
  if (!thread) {
    return res.status(404).json({ success: false, error: 'Conversation not found.' });
  }
  if (!text?.trim() && !imageUrl) {
    return res.status(400).json({ success: false, error: 'Message text or image is required.' });
  }

  const msgId = id || `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  // Idempotent guard
  const existing = thread.messages.find((m: any) => m.id === msgId);
  if (existing) {
    return res.json({ success: true, message: existing });
  }

  const message = {
    id: msgId,
    threadId,
    senderId: senderId || 'current_user',
    senderName: senderName || 'Artist',
    senderAvatar: senderAvatar || '',
    text: (text || '').trim(),
    imageUrl: imageUrl || undefined,
    readByIds: [senderId || 'current_user'],
    createdAt: new Date().toISOString()
  };

  thread.messages.push(message);
  thread.lastMessageAt = message.createdAt;
  broadcastChatEvent({ type: 'message:new', threadId, payload: message });
  res.json({ success: true, message });
});

router.post('/messages/read', (req, res) => {
  const { threadId, userId } = req.body || {};
  const thread = threadsStore.find((t) => t.id === threadId);
  if (!thread || !userId) {
    return res.status(400).json({ success: false, error: 'Invalid threadId or userId' });
  }
  thread.messages.forEach((m: any) => {
    if (!Array.isArray(m.readByIds)) m.readByIds = [];
    if (!m.readByIds.includes(userId)) m.readByIds.push(userId);
  });
  broadcastChatEvent({ type: 'receipt:read', threadId, payload: { threadId, userId } });
  res.json({ success: true });
});

// ==========================================
// SAVED SEARCHES & ALERTS
// ==========================================
router.get('/saved-searches', (req, res) => {
  const uid = typeof req.query.uid === 'string' ? req.query.uid : undefined;
  const list = uid ? savedSearchesStore.filter((s) => s.userId === uid) : savedSearchesStore;
  res.json({ success: true, savedSearches: list });
});

router.post('/saved-searches', (req, res) => {
  const { id, userId = 'current_user', label, query = '', category = 'All', moonPhase = 'all', maxCoins, alertsEnabled = true } = req.body || {};
  if (!label || !String(label).trim()) {
    return res.status(400).json({ success: false, error: 'Search label is required.' });
  }
  const rule = {
    id: id || `ss_${Date.now()}`,
    userId,
    label: String(label).trim(),
    query: String(query).trim(),
    category,
    moonPhase,
    maxCoins: typeof maxCoins === 'number' ? maxCoins : undefined,
    alertsEnabled: Boolean(alertsEnabled),
    createdAt: new Date().toISOString()
  };
  savedSearchesStore.unshift(rule);
  res.json({ success: true, savedSearch: rule });
});

router.delete('/saved-searches/:id', (req, res) => {
  const idx = savedSearchesStore.findIndex((s) => s.id === req.params.id);
  if (idx >= 0) savedSearchesStore.splice(idx, 1);
  res.json({ success: true });
});

// ==========================================
// CREATOR PAGES, COMMISSIONS & VERIFIED BADGE
// ==========================================
router.get('/creator-pages/:uid', (req, res) => {
  res.json({ success: true, config: creatorPagesStore[req.params.uid] || null });
});

router.post('/creator-pages/:uid', (req, res) => {
  const { uid } = req.params;
  creatorPagesStore[uid] = {
    ...(creatorPagesStore[uid] || { uid }),
    ...req.body,
    uid,
    updatedAt: new Date().toISOString()
  };
  res.json({ success: true, config: creatorPagesStore[uid] });
});

router.post('/commissions', (req, res) => {
  const { creatorUid, clientUid, clientName, clientEmail, projectTitle, brief, budgetCoins } = req.body || {};
  if (!projectTitle?.trim() || !brief?.trim()) {
    return res.status(400).json({ success: false, error: 'Project title and brief are required.' });
  }
  const item = {
    id: `comm_${Date.now()}`,
    creatorUid,
    clientUid,
    clientName: clientName || 'Collector',
    clientEmail: clientEmail || '',
    projectTitle: projectTitle.trim(),
    brief: brief.trim(),
    budgetCoins: Number(budgetCoins) || 100,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  commissionsStore.unshift(item);
  res.json({ success: true, commission: item });
});

router.get('/verified-creator/:uid', (req, res) => {
  res.json({ success: true, application: verifiedApplicationsStore[req.params.uid] || null });
});

router.post('/verified-creator/apply', (req, res) => {
  const { uid, username, portfolioUrl, socialHandle, statement } = req.body || {};
  if (!uid || !portfolioUrl?.trim() || !statement?.trim()) {
    return res.status(400).json({ success: false, error: 'Portfolio URL and creator statement are required.' });
  }
  const application = {
    id: `ver_${Date.now()}`,
    uid,
    username: username || 'creator',
    portfolioUrl: portfolioUrl.trim(),
    socialHandle: (socialHandle || '').trim(),
    statement: statement.trim(),
    status: 'approved', // Instant approval in studio sandbox for immediate UX confirmation
    submittedAt: new Date().toISOString()
  };
  verifiedApplicationsStore[uid] = application;
  res.json({ success: true, application });
});

// ==========================================
// TEAM & STUDIO ACCOUNTS
// ==========================================
router.get('/teams', (_req, res) => {
  res.json({ success: true, teams: teamsStore });
});

router.post('/teams', (req, res) => {
  const { name, handle, tagline, accentThemeId = 'moonlight', owner } = req.body || {};
  if (!name?.trim() || !handle?.trim()) {
    return res.status(400).json({ success: false, error: 'Studio name and handle are required.' });
  }
  const team = {
    id: `team_${Date.now()}`,
    name: name.trim(),
    handle: handle.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'),
    tagline: (tagline || 'Collaborative creative studio on Arsa').trim(),
    accentThemeId,
    createdAt: new Date().toISOString(),
    members: owner
      ? [{ ...owner, role: 'Owner', joinedAt: new Date().toISOString() }]
      : []
  };
  teamsStore.unshift(team);
  res.json({ success: true, team });
});

router.post('/teams/:id/members', (req, res) => {
  const team = teamsStore.find((t) => t.id === req.params.id);
  if (!team) {
    return res.status(404).json({ success: false, error: 'Studio team not found.' });
  }
  const { uid, username, displayName, avatarUrl, role = 'Contributor' } = req.body || {};
  if (!username?.trim()) {
    return res.status(400).json({ success: false, error: 'Member username is required.' });
  }
  const existing = team.members.find((m: any) => m.username === username.trim());
  if (existing) {
    existing.role = role;
  } else {
    team.members.push({
      uid: uid || `mem_${Date.now()}`,
      username: username.trim(),
      displayName: displayName || username.trim(),
      avatarUrl: avatarUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      role,
      joinedAt: new Date().toISOString()
    });
  }
  res.json({ success: true, team });
});

// ==========================================
// HELP CENTRE & LEGAL CONTACT
// ==========================================
router.post('/help/report', (req, res) => {
  const { uid, category, subject, description } = req.body || {};
  if (!subject?.trim() || !description?.trim()) {
    return res.status(400).json({ success: false, error: 'Subject and description are required.' });
  }
  const ticket = {
    id: `help_${Date.now()}`,
    uid: uid || 'guest',
    category: category || 'Bug Report',
    subject: subject.trim(),
    description: description.trim(),
    status: 'received',
    createdAt: new Date().toISOString()
  };
  helpReportsStore.unshift(ticket);
  res.json({ success: true, ticket });
});

router.post('/legal/contact', (req, res) => {
  const { name, email, topic, message } = req.body || {};
  if (!email?.trim() || !message?.trim()) {
    return res.status(400).json({ success: false, error: 'Email and message are required.' });
  }
  const entry = {
    id: `contact_${Date.now()}`,
    name: (name || 'Artist').trim(),
    email: email.trim(),
    topic: topic || 'General Inquiry',
    message: message.trim(),
    createdAt: new Date().toISOString()
  };
  legalContactsStore.unshift(entry);
  res.json({ success: true, entry });
});

// ==========================================
// PUBLIC API-STYLE SHARE CARDS (SVG OG IMAGES)
// ==========================================
router.get('/share-card/post/:id.svg', (req, res) => {
  const title = escapeXml(typeof req.query.title === 'string' ? req.query.title : `Artwork ${req.params.id}`);
  const author = escapeXml(typeof req.query.author === 'string' ? req.query.author : 'Arsa Creator');
  const category = escapeXml(typeof req.query.category === 'string' ? req.query.category : 'Digital Art');
  const bg = escapeXml(typeof req.query.bg === 'string' ? req.query.bg : '#05070f');
  const cardBg = escapeXml(typeof req.query.card === 'string' ? req.query.card : '#0f162c');
  const accent = escapeXml(typeof req.query.accent === 'string' ? req.query.accent : '#9fb4ff');
  const text = escapeXml(typeof req.query.text === 'string' ? req.query.text : '#e8ecf5');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${cardBg}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <circle cx="1020" cy="120" r="180" fill="${accent}" fill-opacity="0.14"/>
  <rect x="64" y="64" width="1072" height="502" rx="28" fill="${cardBg}" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
  <text x="116" y="142" fill="${accent}" font-family="system-ui, sans-serif" font-size="22" font-weight="700" letter-spacing="3">ARSA STUDIO • ${category.toUpperCase()}</text>
  <text x="116" y="290" fill="${text}" font-family="Georgia, serif" font-size="60" font-weight="700">${title.slice(0, 32)}</text>
  <text x="116" y="365" fill="${text}" fill-opacity="0.78" font-family="system-ui, sans-serif" font-size="30">Created by @${author}</text>
  <rect x="116" y="450" width="290" height="54" rx="14" fill="${accent}"/>
  <text x="148" y="485" fill="${bg}" font-family="system-ui, sans-serif" font-size="22" font-weight="800">View on Arsa Gallery</text>
</svg>`;

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.send(svg);
});

router.get('/share-card/profile/:uid.svg', (req, res) => {
  const name = escapeXml(typeof req.query.name === 'string' ? req.query.name : 'Arsa Artist');
  const handle = escapeXml(typeof req.query.handle === 'string' ? req.query.handle : req.params.uid);
  const headline = escapeXml(typeof req.query.headline === 'string' ? req.query.headline : 'Illustrator & Visual Creator');
  const bg = escapeXml(typeof req.query.bg === 'string' ? req.query.bg : '#05070f');
  const accent = escapeXml(typeof req.query.accent === 'string' ? req.query.accent : '#9fb4ff');
  const text = escapeXml(typeof req.query.text === 'string' ? req.query.text : '#e8ecf5');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${bg}"/>
  <circle cx="960" cy="315" r="220" fill="${accent}" fill-opacity="0.12"/>
  <rect x="64" y="64" width="1072" height="502" rx="30" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="2.5"/>
  <text x="116" y="150" fill="${accent}" font-family="system-ui, sans-serif" font-size="22" font-weight="700" letter-spacing="3">CREATOR PROFILE • ARSA</text>
  <text x="116" y="278" fill="${text}" font-family="Georgia, serif" font-size="66" font-weight="700">${name.slice(0, 28)}</text>
  <text x="116" y="340" fill="${accent}" font-family="system-ui, sans-serif" font-size="30" font-weight="700">@${handle}</text>
  <text x="116" y="405" fill="${text}" fill-opacity="0.82" font-family="system-ui, sans-serif" font-size="24">${headline.slice(0, 60)}</text>
  <text x="116" y="502" fill="${text}" fill-opacity="0.65" font-family="system-ui, sans-serif" font-size="20">arsa.art/u/${handle}</text>
</svg>`;

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.send(svg);
});

export default router;
