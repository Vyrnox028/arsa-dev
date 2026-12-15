import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import { ArtistLevelBadge } from './levels/ArtistLevelBadge';
import { XpProgressBar } from './levels/XpProgressBar';
import { ThemeAtelierSection } from '../features/themes/ThemeAtelierSection';
import { DensityMode, TextScale } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';
import {
  Settings,
  User,
  Volume2,
  Shield,
  Palette,
  Coins,
  Sparkles,
  Download,
  Globe,
  Eye,
  Bell,
  Save,
  Zap
} from 'lucide-react';

type SettingsTab = 'themes' | 'accessibility' | 'profile' | 'notifications' | 'privacy' | 'acoustics' | 'economy';

export const SettingsView: React.FC = () => {
  const {
    currentUser,
    users,
    updateProfile,
    privacySettings,
    updatePrivacySettings,
    openAuthModal,
    deleteAccount,
    clearArtemisHistory,
    viewModeFrame,
    setViewModeFrame,
    coinsBalance,
    addCustomCoins,
    userXp,
    artistLevelInfo,
    awardXp,
    replayStartupAnimation,
    activeTheme,
    adaptivePrefs,
    updateAdaptivePrefs,
    setLanguage,
    smartNotifPrefs,
    updateSmartNotifPrefs,
    exportUserDataJson,
    pushToast,
    t
  } = useArsa();

  const [activeSubTab, setActiveSubTab] = useState<SettingsTab>('themes');

  // Profile form state
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [username, setUsername] = useState(currentUser?.username || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [website, setWebsite] = useState(currentUser?.website || 'https://arsa.art');
  const [profileError, setProfileError] = useState('');

  // Audio state
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(soundEffects.getIsMuted());
  const [audioVolume, setAudioVolume] = useState<number>(0.4);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !username.trim()) {
      setProfileError('Display name and username cannot be empty.');
      return;
    }
    setProfileError('');
    updateProfile({
      displayName: displayName.trim(),
      username: username.trim().toLowerCase(),
      bio: bio.trim(),
      website: website.trim()
    });
    pushToast({ message: 'Account details saved (+50 XP)', variant: 'success' });
  };

  const handleDownloadExport = () => {
    const json = exportUserDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arsa-export-${currentUser?.username || 'studio'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ message: 'Studio data exported as JSON', variant: 'success' });
  };

  const navTabs: Array<{ id: SettingsTab; label: string; icon: any }> = [
    { id: 'themes', label: t('settings.themes'), icon: Palette },
    { id: 'accessibility', label: t('settings.accessibility'), icon: Eye },
    { id: 'profile', label: 'Account & Identity', icon: User },
    { id: 'notifications', label: 'Notifications & Quiet Hours', icon: Bell },
    { id: 'privacy', label: 'Privacy & Data Export', icon: Shield },
    { id: 'acoustics', label: 'Sound Controls', icon: Volume2 },
    { id: 'economy', label: 'Wallet & Sandbox', icon: Coins }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fadeIn pb-28">
      {/* Header Banner */}
      <div className="lunar-crater-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-[var(--radius-control)] bg-[var(--accent-primary)] text-[var(--accent-contrast)] flex items-center justify-center shrink-0">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <Badge variant="accent">Studio Settings</Badge>
            <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] mt-1">
              Themes, Accessibility & Account
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Changes apply instantly without reload and persist per user.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-[var(--surface-subtle)] px-4 py-2.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] shrink-0">
          <ArtistLevelBadge levelNumber={artistLevelInfo.currentLevel.level} size="sm" />
          <div className="text-right">
            <div className="text-[10px] uppercase font-mono text-[var(--text-muted)]">Active Theme</div>
            <div className="text-xs font-bold text-[var(--text-primary)]">{activeTheme.name}</div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 arsa-card p-3 space-y-1">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => {
                  soundEffects.playTap(1.0);
                  setActiveSubTab(tab.id);
                }}
                className={`w-full px-3.5 py-2.5 rounded-[var(--radius-control)] text-xs font-bold flex items-center gap-2.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 space-y-6">
          {/* TAB 1: THEMES + CUSTOM THEME BUILDER */}
          {activeSubTab === 'themes' && <ThemeAtelierSection />}

          {/* TAB 2: ACCESSIBILITY, DENSITY & LANGUAGE */}
          {activeSubTab === 'accessibility' && (
            <div className="arsa-card p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-3">
                Adaptive Experience & Accessibility
              </h2>

              {/* Language Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-[var(--accent-primary)]" />
                    <span>{t('settings.language')}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Switch app labels instantly between English and Hindi.</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={adaptivePrefs.language === 'en' ? 'primary' : 'secondary'}
                    onClick={() => setLanguage('en')}
                  >
                    English
                  </Button>
                  <Button
                    size="sm"
                    variant={adaptivePrefs.language === 'hi' ? 'primary' : 'secondary'}
                    onClick={() => setLanguage('hi')}
                  >
                    हिन्दी (Hindi)
                  </Button>
                </div>
              </div>

              {/* Density */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">{t('settings.density')}</div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Choose Comfortable breathing room or Compact card spacing.</p>
                </div>
                <div className="flex gap-2">
                  {(['comfortable', 'compact'] as DensityMode[]).map((d) => (
                    <Button
                      key={d}
                      size="sm"
                      variant={adaptivePrefs.density === d ? 'primary' : 'secondary'}
                      onClick={() => updateAdaptivePrefs({ density: d })}
                    >
                      {d === 'comfortable' ? 'Comfortable' : 'Compact'}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Text Size */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">Text Size</div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Scale typography across feeds, menus, and modals.</p>
                </div>
                <div className="flex gap-2">
                  {([
                    { id: 'sm', label: 'Small' },
                    { id: 'md', label: 'Default' },
                    { id: 'lg', label: 'Large' }
                  ] as Array<{ id: TextScale; label: string }>).map((sz) => (
                    <Button
                      key={sz.id}
                      size="sm"
                      variant={adaptivePrefs.textScale === sz.id ? 'primary' : 'secondary'}
                      onClick={() => updateAdaptivePrefs({ textScale: sz.id })}
                    >
                      {sz.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Reduced Motion */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">Reduce Motion & Theme Transitions</div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Disables animated transitions, starfield shimmer, and bounce physics.</p>
                </div>
                <Button
                  size="sm"
                  variant={adaptivePrefs.reduceMotion ? 'primary' : 'secondary'}
                  onClick={() => updateAdaptivePrefs({ reduceMotion: !adaptivePrefs.reduceMotion })}
                >
                  {adaptivePrefs.reduceMotion ? 'Reduced Motion ON' : 'Animations ON'}
                </Button>
              </div>

              {/* Device Frame & Startup Splash */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">Viewport Preview & Startup Splash</div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Preview phone bezel mode or replay the Arsa shooting-star intro.</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setViewModeFrame(viewModeFrame === 'mobile' ? 'responsive' : 'mobile')}
                  >
                    {viewModeFrame === 'mobile' ? 'Exit Phone Frame' : 'Phone Frame'}
                  </Button>
                  <Button size="sm" leftIcon={<Sparkles className="w-3.5 h-3.5" />} onClick={replayStartupAnimation}>
                    Play Intro
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ACCOUNT & IDENTITY */}
          {activeSubTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="arsa-card p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-3">
                Account & Creator Identity
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                <Input label="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
              </div>
              <Input label="Website / Portfolio" type="url" value={website} onChange={(e) => setWebsite(e.target.value)} />
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-primary)]">Artist Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full arsa-input p-3 text-xs resize-none"
                />
              </div>
              {profileError && <p className="text-xs font-semibold text-[var(--status-danger)]">{profileError}</p>}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => openAuthModal('switch_account')}>
                  Switch Account ({users.length} saved)
                </Button>
                <Button type="submit" leftIcon={<Save className="w-4 h-4" />}>
                  {t('action.save')}
                </Button>
              </div>
            </form>
          )}

          {/* TAB 4: NOTIFICATIONS & QUIET HOURS */}
          {activeSubTab === 'notifications' && (
            <div className="arsa-card p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-3">
                Smart Notification Preferences
              </h2>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">Quiet Hours</div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Mute notification chimes between your chosen hours.</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={smartNotifPrefs.quietStart}
                    onChange={(e) => updateSmartNotifPrefs({ quietStart: e.target.value })}
                    className="arsa-input px-2 py-1 text-xs"
                  />
                  <span className="text-xs text-[var(--text-muted)]">to</span>
                  <input
                    type="time"
                    value={smartNotifPrefs.quietEnd}
                    onChange={(e) => updateSmartNotifPrefs({ quietEnd: e.target.value })}
                    className="arsa-input px-2 py-1 text-xs"
                  />
                  <Button
                    size="sm"
                    variant={smartNotifPrefs.quietHoursEnabled ? 'primary' : 'secondary'}
                    onClick={() => updateSmartNotifPrefs({ quietHoursEnabled: !smartNotifPrefs.quietHoursEnabled })}
                  >
                    {smartNotifPrefs.quietHoursEnabled ? 'ON' : 'OFF'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PRIVACY & DATA EXPORT */}
          {activeSubTab === 'privacy' && (
            <div className="arsa-card p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-3">
                Privacy, AI Guard & Data Export
              </h2>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">Public Creator Profile</div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Allow visitors in Explore to discover your profile and artworks.</p>
                </div>
                <Button
                  size="sm"
                  variant={privacySettings.isPublic ? 'primary' : 'secondary'}
                  onClick={() => updatePrivacySettings({ isPublic: !privacySettings.isPublic })}
                >
                  {privacySettings.isPublic ? 'Public' : 'Private'}
                </Button>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">Export My Studio Data</div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Download a JSON copy of your profile, artworks, preferences, and saved searches.</p>
                </div>
                <Button size="sm" leftIcon={<Download className="w-3.5 h-3.5" />} onClick={handleDownloadExport}>
                  Export JSON
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    clearArtemisHistory();
                    pushToast({ message: 'Cleared Artemis history', variant: 'info' });
                  }}
                >
                  Clear Artemis History
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => currentUser && deleteAccount(currentUser.uid)}
                >
                  Delete Account
                </Button>
              </div>
            </div>
          )}

          {/* TAB 6: SOUND CONTROLS */}
          {activeSubTab === 'acoustics' && (
            <div className="arsa-card p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-3">
                Sound Effects & Tactile Acoustics
              </h2>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">Studio Sound Effects</div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Subtle acoustic taps, coin chimes, and lunar transitions.</p>
                </div>
                <Button
                  size="sm"
                  variant={!isAudioMuted ? 'primary' : 'secondary'}
                  onClick={() => {
                    const unmuted = soundEffects.toggleMute();
                    setIsAudioMuted(!unmuted);
                    updateAdaptivePrefs({ soundEnabled: unmuted });
                  }}
                >
                  {!isAudioMuted ? 'Sound ON' : 'Muted'}
                </Button>
              </div>
              {!isAudioMuted && (
                <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Volume</span>
                    <span>{Math.round(audioVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="1"
                    step="0.05"
                    value={audioVolume}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setAudioVolume(val);
                      soundEffects.setVolume(val);
                    }}
                    className="w-full cursor-pointer"
                  />
                </div>
              )}
            </div>
          )}

          {/* TAB 7: WALLET & SANDBOX */}
          {activeSubTab === 'economy' && (
            <div className="arsa-card p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-3">
                Lunar Economy & XP Progress
              </h2>
              <div className="p-4 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">Current Rank • {userXp} XP</div>
                    <div className="text-base font-bold text-[var(--text-primary)]">{artistLevelInfo.currentLevel.title}</div>
                  </div>
                  <div className="text-sm font-bold text-[var(--gold-accent)]">🌙 {coinsBalance} Coins</div>
                </div>
                <XpProgressBar />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="gold" leftIcon={<Coins className="w-3.5 h-3.5" />} onClick={() => addCustomCoins(100, 'Studio Grant')}>
                  +100 Test Coins
                </Button>
                <Button size="sm" leftIcon={<Zap className="w-3.5 h-3.5" />} onClick={() => awardXp(300, 'Studio XP Boost', 'Practice')}>
                  +300 Test XP
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
