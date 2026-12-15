import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { NotificationType } from '../types';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import {
  Bell,
  Heart,
  MessageCircle,
  Award,
  BellOff,
  CheckCheck,
  BellRing,
  SlidersHorizontal
} from 'lucide-react';

export const NotificationsView: React.FC = () => {
  const {
    notifications,
    markNotificationRead,
    markNotificationsAsRead,
    smartNotifPrefs,
    updateSmartNotifPrefs,
    isQuietHoursActive,
    setActiveTab
  } = useArsa();

  const [filter, setFilter] = useState<'all' | 'likes' | 'comments' | 'reviews' | 'saved_search'>('all');
  const [showControls, setShowControls] = useState(false);

  const safeNotifications = Array.isArray(notifications) ? notifications : [];

  const filteredNotifications = safeNotifications.filter((n) => {
    if (smartNotifPrefs.enabledTypes[n.type] === false) return false;
    if (filter === 'all') return true;
    if (filter === 'likes') return n.type === 'like';
    if (filter === 'comments') return n.type === 'comment' || n.type === 'reply';
    if (filter === 'reviews') return n.type === 'expert_review';
    if (filter === 'saved_search') return n.type === 'saved_search';
    return true;
  });

  const todayCutoff = Date.now() - 24 * 60 * 60 * 1000;
  const todayNotifs = filteredNotifications.filter((n) => new Date(n.createdAt).getTime() >= todayCutoff);
  const earlierNotifs = filteredNotifications.filter((n) => new Date(n.createdAt).getTime() < todayCutoff);

  const toggleType = (type: NotificationType) => {
    updateSmartNotifPrefs({
      enabledTypes: {
        ...smartNotifPrefs.enabledTypes,
        [type]: !smartNotifPrefs.enabledTypes[type]
      }
    });
  };

  const renderItem = (notif: (typeof safeNotifications)[number]) => (
    <button
      type="button"
      key={notif.id}
      onClick={() => markNotificationRead(notif.id)}
      className={`w-full text-left arsa-card p-4 flex items-start justify-between gap-3.5 cursor-pointer transition-all ${
        notif.isRead ? 'opacity-80' : 'ring-1 ring-[var(--accent-primary)]'
      }`}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div className="w-10 h-10 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
          {notif.type === 'expert_review' ? (
            <Award className="w-5 h-5 text-[var(--gold-accent)]" />
          ) : notif.type === 'like' ? (
            <Heart className="w-5 h-5 text-[var(--status-danger)]" />
          ) : notif.type === 'saved_search' ? (
            <BellRing className="w-5 h-5 text-[var(--accent-primary)]" />
          ) : (
            <MessageCircle className="w-5 h-5 text-[var(--accent-primary)]" />
          )}
        </div>
        <div className="space-y-0.5 flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-bold text-xs sm:text-sm text-[var(--text-primary)] truncate">
              {notif.title || notif.targetTitle || `@${notif.actorUsername}`}
            </h4>
            <span className="text-[10px] text-[var(--text-muted)] shrink-0">
              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{notif.message}</p>
        </div>
      </div>
      {!notif.isRead && (
        <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)] shrink-0 mt-1" />
      )}
    </button>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fadeIn pb-24">
      {/* Header Banner */}
      <div className="lunar-crater-surface p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="accent">
                <Bell className="w-3 h-3" />
                Smart Notifications
              </Badge>
              {isQuietHoursActive && (
                <Badge variant="warning">
                  <BellOff className="w-3 h-3" />
                  Quiet Hours Active
                </Badge>
              )}
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-primary)]">
              Notifications & Alert Rules
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Grouped alerts with quiet hours and per-category controls.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              onClick={() => setShowControls((s) => !s)}
            >
              Quiet Hours & Types
            </Button>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<CheckCheck className="w-3.5 h-3.5" />}
              onClick={markNotificationsAsRead}
            >
              Mark All Read
            </Button>
          </div>
        </div>

        {/* Quiet Hours & Per-Type Controls Drawer */}
        {showControls && (
          <div className="p-4 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold text-[var(--text-primary)]">Quiet Hours Schedule</h3>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Silence sound cues and group notifications while resting.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  aria-label="Quiet hours start"
                  value={smartNotifPrefs.quietStart}
                  onChange={(e) => updateSmartNotifPrefs({ quietStart: e.target.value })}
                  className="arsa-input px-2 py-1 text-xs"
                />
                <span className="text-xs text-[var(--text-muted)]">to</span>
                <input
                  type="time"
                  aria-label="Quiet hours end"
                  value={smartNotifPrefs.quietEnd}
                  onChange={(e) => updateSmartNotifPrefs({ quietEnd: e.target.value })}
                  className="arsa-input px-2 py-1 text-xs"
                />
                <Button
                  size="sm"
                  variant={smartNotifPrefs.quietHoursEnabled ? 'primary' : 'secondary'}
                  onClick={() =>
                    updateSmartNotifPrefs({ quietHoursEnabled: !smartNotifPrefs.quietHoursEnabled })
                  }
                >
                  {smartNotifPrefs.quietHoursEnabled ? 'Enabled' : 'Disabled'}
                </Button>
              </div>
            </div>

            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <div className="text-xs font-bold text-[var(--text-primary)]">Notification Types</div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'like', label: 'Likes' },
                    { id: 'comment', label: 'Comments' },
                    { id: 'expert_review', label: 'Critiques' },
                    { id: 'saved_search', label: 'Saved Search Alerts' },
                    { id: 'follow', label: 'Follows' },
                    { id: 'message', label: 'Messages' }
                  ] as Array<{ id: NotificationType; label: string }>
                ).map((item) => {
                  const enabled = smartNotifPrefs.enabledTypes[item.id] !== false;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => toggleType(item.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                        enabled
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'all', label: `All (${filteredNotifications.length})` },
          { id: 'likes', label: 'Likes' },
          { id: 'comments', label: 'Comments' },
          { id: 'reviews', label: 'Critiques' },
          { id: 'saved_search', label: 'Saved Alerts' }
        ].map((tab) => (
          <button
            type="button"
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
              filter === tab.id
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent'
                : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grouped Notifications or Smart Empty State */}
      {filteredNotifications.length === 0 ? (
        <div className="arsa-card p-8 text-center space-y-3">
          <Bell className="w-8 h-8 text-[var(--accent-primary)] mx-auto" />
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            You are all caught up
          </h3>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
            Set up Saved Search Alerts so Arsa notifies you whenever matching art is listed.
          </p>
          <Button onClick={() => setActiveTab('saved_searches')}>Manage Saved Alerts</Button>
        </div>
      ) : (
        <div className="space-y-5">
          {todayNotifs.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Today ({todayNotifs.length})
              </h2>
              <div className="space-y-2.5">{todayNotifs.map(renderItem)}</div>
            </section>
          )}

          {earlierNotifs.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Earlier ({earlierNotifs.length})
              </h2>
              <div className="space-y-2.5">{earlierNotifs.map(renderItem)}</div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
