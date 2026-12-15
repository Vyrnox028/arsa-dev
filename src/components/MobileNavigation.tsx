import React from 'react';
import { useArsa } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import {
  Home,
  Compass,
  Trophy,
  MessageCircle,
  User as UserIcon
} from 'lucide-react';

export const MobileNavigation: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    chatThreads,
    currentUser,
    t
  } = useArsa();

  const uid = currentUser?.uid || 'current_user';
  const unreadMessages = chatThreads.reduce(
    (sum, th) => sum + th.messages.filter((m) => !m.readByIds.includes(uid)).length,
    0
  );

  const navItems = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'explore', label: t('nav.explore'), icon: Compass },
    { id: 'leaderboard', label: t('nav.leaderboard'), icon: Trophy },
    { id: 'messages', label: t('nav.messages'), icon: MessageCircle, badge: unreadMessages },
    { id: 'profile', label: t('nav.profile'), icon: UserIcon }
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 w-full overflow-hidden bg-[var(--bg-elevated)]/95 backdrop-blur-xl border-t border-[var(--border-subtle)] pt-1 pb-[max(0.4rem,env(safe-area-inset-bottom))] px-2 shadow-lg"
    >
      <div className="grid grid-cols-5 items-center w-full max-w-md mx-auto relative">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                soundEffects.playTap(1.0);
                setActiveTab(item.id as any);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[48px] py-1 px-0.5 transition-all relative focus:outline-none tactile-btn w-full ${
                isActive
                  ? 'text-[var(--accent-primary)] font-bold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <div className="relative w-6 h-6 flex items-center justify-center shrink-0">
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    isActive ? 'scale-110 stroke-[2.4]' : 'stroke-[1.8]'
                  }`}
                />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1 -right-2 px-1 min-w-[15px] h-3.5 flex items-center justify-center bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-[8px] font-black rounded-full shadow-sm leading-none pointer-events-none">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] select-none truncate max-w-full text-center leading-tight mt-1 font-medium ${
                isActive ? 'font-bold' : ''
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

