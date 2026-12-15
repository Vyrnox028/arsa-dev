import { NavTab } from '../types';
import type { TranslationKey } from '../utils/i18n';

export interface RouteDefinition {
  id: NavTab;
  labelKey: TranslationKey;
  fallbackLabel: string;
  group: 'primary' | 'studio' | 'social' | 'system';
  shortcut?: string;
  description: string;
}

export const ROUTES: RouteDefinition[] = [
  { id: 'home', labelKey: 'nav.home', fallbackLabel: 'Home', group: 'primary', shortcut: 'G H', description: 'Personalized art feed and studio highlights' },
  { id: 'explore', labelKey: 'nav.explore', fallbackLabel: 'Explore', group: 'primary', shortcut: 'G E', description: 'Browse artworks by category and moon phase' },
  { id: 'leaderboard', labelKey: 'nav.leaderboard', fallbackLabel: 'Leaderboard', group: 'primary', shortcut: 'G L', description: 'Royal creators, patrons, and mentor rankings' },
  { id: 'artemis', labelKey: 'nav.artemis', fallbackLabel: 'Artemis AI', group: 'primary', shortcut: 'G A', description: 'AI critique studio and structural overlays' },
  { id: 'critique_rooms', labelKey: 'nav.critique', fallbackLabel: 'Critique Rooms', group: 'primary', shortcut: 'G C', description: 'Structured peer & mentor art feedback' },
  { id: 'growth_journey', labelKey: 'nav.growth', fallbackLabel: 'Growth Journey', group: 'primary', description: 'Skill progression and milestone timeline' },
  { id: 'messages', labelKey: 'nav.messages', fallbackLabel: 'Messages', group: 'social', shortcut: 'G M', description: 'Direct messages & studio group chats' },
  { id: 'saved_searches', labelKey: 'nav.savedSearches', fallbackLabel: 'Saved Alerts', group: 'social', description: 'Saved search filters and listing alerts' },
  { id: 'teams', labelKey: 'nav.teams', fallbackLabel: 'Team Studio', group: 'social', description: 'Manage shared studio brands and team roles' },
  { id: 'community', labelKey: 'nav.community', fallbackLabel: 'Community', group: 'social', description: 'Guilds, challenges, and creator circles' },
  { id: 'rewards', labelKey: 'nav.rewards', fallbackLabel: 'Rewards', group: 'studio', shortcut: 'G R', description: 'Daily Lunar bonus & coin reward catalog' },
  { id: 'calligraphy', labelKey: 'nav.calligraphy', fallbackLabel: 'Ink Studio', group: 'studio', description: 'Calligraphy showcase and practice' },
  { id: 'books', labelKey: 'nav.books', fallbackLabel: 'Art Books', group: 'studio', description: 'Digital zines, sketches, and lore books' },
  { id: 'experts', labelKey: 'nav.experts', fallbackLabel: 'Mentors', group: 'studio', description: 'Verified master reviewers & mentors' },
  { id: 'saved', labelKey: 'nav.saved', fallbackLabel: 'Saved', group: 'studio', description: 'Bookmarked artworks and books' },
  { id: 'notifications', labelKey: 'nav.notifications', fallbackLabel: 'Notifications', group: 'system', shortcut: 'G N', description: 'Grouped alerts with quiet hours' },
  { id: 'profile', labelKey: 'nav.profile', fallbackLabel: 'Creator Page', group: 'system', shortcut: 'G P', description: 'Public portfolio, links, commissions & theme' },
  { id: 'settings', labelKey: 'nav.settings', fallbackLabel: 'Settings', group: 'system', shortcut: 'G S', description: 'Themes, accessibility, privacy & export' },
  { id: 'help', labelKey: 'nav.help', fallbackLabel: 'Help Centre', group: 'system', description: 'Search guides and report an issue' },
  { id: 'legal', labelKey: 'nav.legal', fallbackLabel: 'Legal & Trust', group: 'system', description: 'Terms, Privacy, Guidelines & Contact' }
];
