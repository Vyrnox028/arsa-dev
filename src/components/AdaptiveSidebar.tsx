import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { NavTab } from '../types';
import {
  Home,
  Compass,
  Sparkles,
  MessageSquare,
  TrendingUp,
  MessageCircle,
  BellRing,
  Building2,
  Coins,
  Feather,
  BookOpen,
  Bookmark,
  HelpCircle,
  Scale,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Award,
  Users,
  Trophy
} from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

export const AdaptiveSidebar: React.FC = () => {
  const { activeTab, setActiveTab, t, coinsBalance, offlineQueue, chatThreads, currentUser } = useArsa();
  const [collapsed, setCollapsed] = useState(false);

  const unreadMsgCount = chatThreads.reduce((acc, th) => {
    const uid = currentUser?.uid || 'current_user';
    const unread = th.messages.filter((m) => !m.readByIds.includes(uid)).length;
    return acc + unread;
  }, 0);

  const sections: Array<{
    title: string;
    items: Array<{ id: NavTab; label: string; icon: any; badge?: string | number }>;
  }> = [
    {
      title: 'Discover & Create',
      items: [
        { id: 'home', label: t('nav.home'), icon: Home },
        { id: 'explore', label: t('nav.explore'), icon: Compass },
        { id: 'leaderboard', label: t('nav.leaderboard'), icon: Trophy },
        { id: 'artemis', label: t('nav.artemis'), icon: Sparkles },
        { id: 'critique_rooms', label: t('nav.critique'), icon: MessageSquare },
        { id: 'growth_journey', label: t('nav.growth'), icon: TrendingUp }
      ]
    },
    {
      title: 'Connect & Studio',
      items: [
        { id: 'messages', label: t('nav.messages'), icon: MessageCircle, badge: unreadMsgCount > 0 ? unreadMsgCount : undefined },
        { id: 'saved_searches', label: t('nav.savedSearches'), icon: BellRing },
        { id: 'teams', label: t('nav.teams'), icon: Building2 },
        { id: 'community', label: t('nav.community'), icon: Users },
        { id: 'rewards', label: t('nav.rewards'), icon: Coins, badge: coinsBalance }
      ]
    },
    {
      title: 'Library & Support',
      items: [
        { id: 'calligraphy', label: t('nav.calligraphy'), icon: Feather },
        { id: 'books', label: t('nav.books'), icon: BookOpen },
        { id: 'experts', label: t('nav.experts'), icon: Award },
        { id: 'saved', label: t('nav.saved'), icon: Bookmark },
        { id: 'settings', label: t('nav.settings'), icon: Settings },
        { id: 'help', label: t('nav.help'), icon: HelpCircle },
        { id: 'legal', label: t('nav.legal'), icon: Scale }
      ]
    }
  ];

  return (
    <aside
      aria-label="Workspace navigation"
      className={`hidden md:flex flex-col shrink-0 sticky top-[57px] h-[calc(100vh-57px)] border-r border-[var(--border-subtle)] bg-[var(--bg-elevated)]/85 backdrop-blur-xl transition-all duration-200 z-30 ${
        collapsed ? 'w-[72px]' : 'w-[72px] lg:w-[236px]'
      }`}
    >
      {/* Collapse Toggle (Desktop) */}
      <div className="hidden lg:flex items-center justify-between px-3 py-2.5 border-b border-[var(--border-subtle)]">
        {!collapsed && (
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Studio
          </span>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="p-1.5 rounded-[var(--radius-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] ml-auto cursor-pointer"
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {sections.map((section) => (
          <div key={section.title} className="space-y-1">
            {!collapsed && (
              <div className="hidden lg:block px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {section.title}
              </div>
            )}
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    soundEffects.playTap(1.0);
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center justify-center lg:justify-start gap-2.5 px-2.5 py-2 rounded-[var(--radius-control)] text-xs font-semibold transition-all cursor-pointer min-h-[40px] ${
                    isActive
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-bold shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && (
                    <span className="hidden lg:inline truncate flex-1 text-left">{item.label}</span>
                  )}
                  {!collapsed && item.badge !== undefined && (
                    <span
                      className={`hidden lg:inline-flex text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold ${
                        isActive
                          ? 'bg-black/15 text-current'
                          : 'bg-[var(--surface-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {offlineQueue.length > 0 && !collapsed && (
        <div className="hidden lg:block m-2 p-2.5 rounded-[var(--radius-control)] bg-[var(--status-warning)]/15 border border-[var(--status-warning)]/35 text-[11px] font-semibold text-[var(--text-primary)]">
          {offlineQueue.length} item(s) queued for sync
        </div>
      )}
    </aside>
  );
};
