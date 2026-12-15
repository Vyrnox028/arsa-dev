import React, { useState, useRef, useEffect } from 'react';
import { useArsa } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import { getCurrentMoonPhase } from '../utils/lunarCycle';
import { MoonPhaseModal } from './MoonPhaseModal';
import { ArtistLevelsModal } from './levels/ArtistLevelsModal';
import { ArtistLevelBadge } from './levels/ArtistLevelBadge';
import { StaffAdminAuthModal } from './StaffAdminAuthModal';
import { BrandLogo } from './BrandLogo';
import { ROUTES } from '../config/routes';
import {
  Search,
  Bell,
  PlusCircle,
  Smartphone,
  Monitor,
  ShieldAlert,
  Volume2,
  VolumeX,
  Menu,
  X,
  LogIn,
  UserPlus,
  ShieldCheck,
  Users,
  Sparkles,
  Settings,
  Bookmark,
  MessageCircle,
  Keyboard,
  Globe,
  HelpCircle,
  Scale,
  Building2,
  BellRing,
  Gift,
  Coins,
  Trophy,
  TrendingUp,
  MessageSquare
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    activeTab,
    setActiveTab,
    unreadNotificationsCount,
    viewModeFrame,
    setViewModeFrame,
    setIsCreateModalOpen,
    coinsBalance,
    userXp,
    artistLevelInfo,
    openAuthModal,
    logout,
    staffAdminSession,
    isStaffOrAdmin,
    isAdmin,
    isStaffAdminPortalOpen,
    setIsStaffAdminPortalOpen,
    setIsCommandPaletteOpen,
    setIsShortcutsModalOpen,
    adaptivePrefs,
    setLanguage,
    t,
    chatThreads,
    setIsActivityCentreOpen,
    setIsGiftingModalOpen
  } = useArsa();

  const [isAudioMuted, setIsAudioMuted] = useState(soundEffects.getIsMuted());
  const [isMoonModalOpen, setIsMoonModalOpen] = useState(false);
  const [isLevelsModalOpen, setIsLevelsModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const lunar = getCurrentMoonPhase();

  const uid = currentUser?.uid || 'current_user';
  const unreadMessagesCount = chatThreads.reduce(
    (sum, th) => sum + th.messages.filter((m) => !m.readByIds.includes(uid)).length,
    0
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleAudio = () => {
    const isUnmuted = soundEffects.toggleMute();
    setIsAudioMuted(!isUnmuted);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full max-w-full bg-[var(--bg-elevated)]/92 backdrop-blur-xl border-b border-[var(--border-subtle)] px-3 sm:px-4 py-2 transition-all shadow-sm text-[var(--text-primary)]">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Mobile Drawer Trigger + Brand + Moon Ephemeris */}
          <div className="flex items-center gap-2 lg:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap(1.0);
                setIsMobileMenuOpen(!isMobileMenuOpen);
              }}
              aria-label="Open navigation menu"
              className="w-9 h-9 flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] md:hidden tactile-btn shrink-0 cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEffects.playMoonChime();
                setActiveTab('home');
              }}
              aria-label="Go to Arsa home studio"
              className="flex items-center text-left group cursor-pointer focus:outline-none tactile-btn shrink-0 pr-1.5 h-9"
            >
              <BrandLogo size="sm" showWordmark showEditionTag={false} />
            </button>

            {/* Live Moon Ephemeris Quick Pill */}
            <button
              type="button"
              onClick={() => {
                soundEffects.playMoonChime();
                setIsMoonModalOpen(true);
              }}
              title="View Live Moon Ephemeris & Prompts"
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-subtle)] hover:border-[var(--border-hover)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold transition-all tactile-btn shrink-0 cursor-pointer"
            >
              <span>{lunar.emoji}</span>
              <span className="text-[11px] text-[var(--accent-primary)]">{lunar.phaseName.split(' ')[0]}</span>
            </button>
          </div>

          {/* Center: Command Palette Bar (Ctrl/Cmd + K) */}
          <button
            type="button"
            onClick={() => setIsCommandPaletteOpen(true)}
            aria-label="Open command palette"
            className="hidden sm:flex flex-1 max-w-md items-center justify-between gap-2 px-3 py-1.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-hover)] text-xs text-[var(--text-muted)] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
              <span className="truncate">{t('action.commandPalette')}</span>
            </span>
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] shrink-0">
              ⌘K
            </kbd>
          </button>

          {/* Right: Compact Utility Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Runtime Language Switch (EN / HI) */}
            <button
              type="button"
              onClick={() => setLanguage(adaptivePrefs.language === 'en' ? 'hi' : 'en')}
              title="Switch Language (English / Hindi)"
              aria-label="Toggle language between English and Hindi"
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-hover)] text-[11px] font-bold text-[var(--text-primary)] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>{adaptivePrefs.language === 'en' ? 'EN' : 'हि'}</span>
            </button>

            {/* Keyboard Shortcuts Trigger */}
            <button
              type="button"
              onClick={() => setIsShortcutsModalOpen(true)}
              title="Keyboard Shortcuts (?)"
              aria-label="Open keyboard shortcuts"
              className="hidden lg:flex p-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Keyboard className="w-3.5 h-3.5" />
            </button>

            {/* Audio Toggle */}
            <button
              type="button"
              onClick={handleToggleAudio}
              title={isAudioMuted ? 'Unmute sound effects' : 'Mute sound effects'}
              aria-label={isAudioMuted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="hidden md:flex p-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {!isAudioMuted ? (
                <Volume2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              )}
            </button>

            {/* Artist Level & XP Pill */}
            <button
              type="button"
              onClick={() => {
                soundEffects.playMoonChime();
                setIsLevelsModalOpen(true);
              }}
              title="View Artist Levels & XP"
              className="h-8 px-2 flex items-center justify-center gap-1 rounded-full bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold tactile-btn shrink-0 cursor-pointer"
            >
              <ArtistLevelBadge levelNumber={artistLevelInfo.currentLevel.level} size="xs" />
              <span className="text-[10px] text-[var(--gold-accent)] font-mono font-black hidden md:inline">
                {userXp} XP
              </span>
            </button>

            {/* Coins Pill */}
            <button
              type="button"
              onClick={() => {
                soundEffects.playCoinChime();
                setActiveTab('rewards');
              }}
              title="Lunar Coins Wallet"
              className="h-8 px-2.5 flex items-center justify-center gap-1 rounded-full bg-[var(--gold-accent)]/15 border border-[var(--gold-accent)]/40 text-[var(--text-primary)] font-bold text-xs tactile-btn shrink-0 cursor-pointer"
            >
              <span className="text-xs leading-none">🌙</span>
              <span className="font-extrabold text-xs leading-none tabular-nums">{coinsBalance}</span>
            </button>

            {/* Activity Centre Button */}
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap(1.0);
                setIsActivityCentreOpen(true);
              }}
              title="Activity Centre & Timeline"
              aria-label="Open activity centre"
              className="h-8 w-8 flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] tactile-btn shrink-0 cursor-pointer relative"
            >
              <Bell className="w-4 h-4 text-[var(--accent-primary)]" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            </button>

            {/* Creator Gifting Button */}
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap(1.0);
                setIsGiftingModalOpen(true);
              }}
              title="Send Creator Gift"
              aria-label="Send creator gift"
              className="h-8 w-8 hidden sm:flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] tactile-btn shrink-0 cursor-pointer"
            >
              <Gift className="w-4 h-4 text-pink-400" />
            </button>

            {/* Mobile/Desktop Frame Preview Toggle */}
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap(1.05);
                setViewModeFrame(viewModeFrame === 'mobile' ? 'responsive' : 'mobile');
              }}
              title={viewModeFrame === 'mobile' ? 'Switch to Full Screen View' : 'Switch to Mobile Preview Frame'}
              aria-label="Toggle mobile preview frame"
              className="hidden xl:flex p-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {viewModeFrame === 'mobile' ? (
                <Smartphone className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              ) : (
                <Monitor className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Messages Quick Button */}
            <button
              type="button"
              onClick={() => setActiveTab('messages')}
              aria-label="Open messages"
              title="Messages"
              className="relative hidden sm:flex p-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              {unreadMessagesCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-[9px] font-black rounded-full flex items-center justify-center">
                  {unreadMessagesCount}
                </span>
              )}
            </button>

            {/* Notifications */}
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap(1.1);
                setActiveTab('notifications');
              }}
              aria-label="Open notifications"
              title="Notifications"
              className="relative hidden sm:flex p-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-[9px] font-black rounded-full flex items-center justify-center">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Create Post CTA */}
            <button
              type="button"
              onClick={() => {
                soundEffects.playSwoosh();
                setIsCreateModalOpen(true);
              }}
              title={t('action.post')}
              aria-label={t('action.post')}
              className="w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 rounded-full sm:rounded-[var(--radius-control)] lunar-silver-btn text-xs font-black flex items-center justify-center gap-1.5 shadow-sm tactile-btn shrink-0 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 sm:w-3.5 sm:h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">{t('action.post')}</span>
            </button>

            {/* Staff/Admin Quick Portal */}
            {isStaffOrAdmin ? (
              <button
                type="button"
                onClick={() => setActiveTab(isAdmin ? 'admin' : 'staff')}
                className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-[var(--radius-control)] bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/40 text-[var(--accent-primary)] text-xs font-bold cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isAdmin ? 'Admin' : 'Staff'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsStaffAdminPortalOpen(true)}
                title="Staff & Admin Portal"
                aria-label="Open staff portal login"
                className="hidden lg:flex p-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
              </button>
            )}

            {/* User Profile Avatar Menu */}
            {currentUser ? (
              <div className="relative shrink-0" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playTap(1.0);
                    setIsUserMenuOpen(!isUserMenuOpen);
                  }}
                  aria-label="Open account menu"
                  className="p-0.5 rounded-full border-2 border-[var(--border-hover)] transition-all cursor-pointer tactile-btn block"
                >
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.displayName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover"
                  />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 p-2.5 arsa-card shadow-2xl z-50 space-y-2">
                    <div className="p-2.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-2.5">
                      <img
                        src={currentUser.avatarUrl}
                        alt={currentUser.displayName}
                        className="w-9 h-9 rounded-full object-cover border border-[var(--border-hover)]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[var(--text-primary)] truncate">{currentUser.displayName}</div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">@{currentUser.username}</div>
                      </div>
                      <ArtistLevelBadge levelNumber={artistLevelInfo.currentLevel.level} size="xs" showTitle={false} />
                    </div>

                    <div className="space-y-0.5 text-xs">
                      {[
                        { id: 'profile', label: 'Creator Page & Portfolio', icon: Users },
                        { id: 'messages', label: 'Messages & Studio Chats', icon: MessageCircle },
                        { id: 'saved_searches', label: 'Saved Searches & Alerts', icon: BellRing },
                        { id: 'teams', label: 'Team & Studio Accounts', icon: Building2 },
                        { id: 'artemis', label: 'Artemis AI Studio', icon: Sparkles },
                        { id: 'growth_journey', label: 'Growth Journey', icon: TrendingUp },
                        { id: 'critique_rooms', label: 'Critique Rooms', icon: MessageSquare },
                        { id: 'rewards', label: 'Lunar Wallet & Shop', icon: Coins },
                        { id: 'saved', label: 'Saved Artworks', icon: Bookmark },
                        { id: 'settings', label: 'Settings & Themes', icon: Settings },
                        { id: 'help', label: 'Help Centre', icon: HelpCircle },
                        { id: 'legal', label: 'Terms, Privacy & Legal', icon: Scale }
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            type="button"
                            key={item.id}
                            onClick={() => {
                              setActiveTab(item.id as any);
                              setIsUserMenuOpen(false);
                            }}
                            className={`w-full px-3 py-2 rounded-[var(--radius-control)] flex items-center gap-2.5 font-medium transition-colors cursor-pointer ${
                              activeTab === item.id
                                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-bold'
                                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </button>
                        );
                      })}

                      <div className="pt-2 border-t border-[var(--border-subtle)] my-1 space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsLevelsModalOpen(true);
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full px-3 py-2 rounded-[var(--radius-control)] flex items-center justify-between text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Trophy className="w-4 h-4 text-[var(--gold-accent)]" />
                            <span>Artist Levels</span>
                          </span>
                          <span className="text-[10px] font-mono">{userXp} XP</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (isStaffOrAdmin) setActiveTab(isAdmin ? 'admin' : 'staff');
                            else setIsStaffAdminPortalOpen(true);
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full px-3 py-2 rounded-[var(--radius-control)] flex items-center justify-between text-[var(--accent-primary)] hover:bg-[var(--surface-subtle)] font-semibold cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4" />
                            <span>{isStaffOrAdmin ? (isAdmin ? 'Admin Console' : 'Staff Console') : 'Staff & Admin Portal'}</span>
                          </span>
                          {staffAdminSession?.user?.primaryRole && (
                            <span className="text-[9px] font-mono">{staffAdminSession.user.primaryRole}</span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            openAuthModal('switch_account');
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full px-3 py-2 rounded-[var(--radius-control)] flex items-center gap-2.5 text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] font-semibold cursor-pointer"
                        >
                          <Users className="w-4 h-4" />
                          <span>Switch Account</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full px-3 py-2 rounded-[var(--radius-control)] flex items-center gap-2.5 text-[var(--status-danger)] hover:bg-[var(--status-danger)]/10 font-medium cursor-pointer"
                        >
                          <span>Log Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="px-3 py-1.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] text-[var(--text-primary)] text-xs font-bold border border-[var(--border-subtle)] flex items-center gap-1.5 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Log In</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="px-3 py-1.5 rounded-[var(--radius-control)] lunar-silver-btn text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Join</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Full Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-[var(--border-subtle)] space-y-2.5 pb-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsCommandPaletteOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex-1 px-3 py-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex items-center gap-2"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Quick Search (⌘K)</span>
              </button>
              <button
                type="button"
                onClick={() => setLanguage(adaptivePrefs.language === 'en' ? 'hi' : 'en')}
                className="px-3 py-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-xs font-bold"
              >
                {adaptivePrefs.language === 'en' ? 'हिन्दी' : 'English'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {ROUTES.map((route) => (
                <button
                  type="button"
                  key={route.id}
                  onClick={() => {
                    setActiveTab(route.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`px-3 py-2.5 rounded-[var(--radius-control)] text-xs font-semibold text-left truncate border ${
                    activeTab === route.id
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent font-bold'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {t(route.labelKey)}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {isMoonModalOpen && (
        <MoonPhaseModal
          onClose={() => setIsMoonModalOpen(false)}
          onOpenCalligraphy={() => {
            setIsMoonModalOpen(false);
            setActiveTab('calligraphy');
          }}
        />
      )}

      {isLevelsModalOpen && <ArtistLevelsModal onClose={() => setIsLevelsModalOpen(false)} />}

      <StaffAdminAuthModal
        isOpen={isStaffAdminPortalOpen}
        onClose={() => setIsStaffAdminPortalOpen(false)}
      />
    </>
  );
};
