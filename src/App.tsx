import React from 'react';
import { ArsaProvider, useArsa } from './context/ArsaContext';
import { Navbar } from './components/Navbar';
import { AdaptiveSidebar } from './components/AdaptiveSidebar';
import { MobileNavigation } from './components/MobileNavigation';
import { HomeFeed } from './components/HomeFeed';
import { OfflineBanner } from './components/OfflineBanner';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { XpToast } from './components/levels/XpToast';
import { ArtworkDetailModal } from './components/ArtworkDetailModal';
import { BookReaderModal } from './components/BookReaderModal';
import { CreateModal } from './components/CreateModal';
import { AuthModal } from './components/AuthModal';
import { ReportModal } from './components/ReportModal';
import { ArsaStartupSplash } from './components/ArsaStartupSplash';
import { ErrorBoundary, Toast } from './components/ui';
import { useTactileFeedback } from './hooks/useTactileFeedback';
import { Post, ArtBook } from './types';

import { ExploreView } from './components/ExploreView';
import { CritiqueRoomsView } from './components/critique/CritiqueRoomsView';
import { GrowthJourneyView } from './components/growth/GrowthJourneyView';
import { CommunityView } from './components/CommunityView';
import { SavedView } from './components/SavedView';
import { SettingsView } from './components/SettingsView';
import { CalligraphySection } from './components/CalligraphySection';
import { BooksView } from './components/BooksView';
import { ExpertsView } from './components/ExpertsView';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { AdminDashboard } from './components/AdminDashboard';
import { StaffDashboard } from './components/StaffDashboard';
import { RewardsView } from './components/RewardsView';
import { ArtemisView } from './components/ArtemisView';
import { AndroidCodeExplorer } from './components/AndroidCodeExplorer';
import { MessagesView } from './components/MessagesView';
import { SavedSearchesView } from './components/SavedSearchesView';
import { TeamsView } from './components/TeamsView';
import { HelpCentreView } from './components/HelpCentreView';
import { LegalPagesView } from './components/LegalPagesView';
import { LeaderboardView } from './components/LeaderboardView';
import { SavedHubView } from './components/SavedHubView';
import { ActivityCentreModal } from './components/ActivityCentreModal';
import { GiftingModal } from './components/GiftingModal';
import { DraftsScheduleModal } from './components/DraftsScheduleModal';
import { SuggestIdeaModal } from './components/SuggestIdeaModal';
import { DataControlModal } from './components/DataControlModal';
import { BadgeShelfView } from './components/BadgeShelfView';
import { CreatorSpotlightView } from './components/CreatorSpotlightView';

const MainAppContent: React.FC = () => {
  // Global obsessive tactile audio feedback and liquid haptic interactions
  useTactileFeedback();

  const {
    activeTab,
    viewingPost,
    setViewingPost,
    viewingBook,
    setViewingBook,
    isCreateModalOpen,
    setIsCreateModalOpen,
    viewModeFrame,
    isStartupSplashOpen,
    setIsStartupSplashOpen,
    undoToasts,
    dismissToast,
    isActivityCentreOpen,
    setIsActivityCentreOpen,
    isGiftingModalOpen,
    setIsGiftingModalOpen,
    isDraftsModalOpen,
    setIsDraftsModalOpen,
    isSuggestIdeaModalOpen,
    setIsSuggestIdeaModalOpen,
    isDataControlModalOpen,
    setIsDataControlModalOpen
  } = useArsa();

  const handleOpenPostDetail = (post: Post) => {
    setViewingPost(post);
  };

  const handleOpenBookReader = (book: ArtBook) => {
    setViewingBook(book);
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomeFeed onOpenPostDetail={handleOpenPostDetail} />;
      case 'explore':
        return (
          <ExploreView
            onOpenPostDetail={handleOpenPostDetail}
            onOpenBookReader={handleOpenBookReader}
          />
        );
      case 'leaderboard':
        return <LeaderboardView />;
      case 'critique_rooms':
        return <CritiqueRoomsView />;
      case 'growth_journey':
        return <GrowthJourneyView />;
      case 'community':
        return <CommunityView />;
      case 'saved':
        return <SavedHubView onOpenPostDetail={handleOpenPostDetail} />;
      case 'rewards':
        return <RewardsView />;
      case 'notifications':
        return <NotificationsView />;
      case 'profile':
        return (
          <ProfileView
            onOpenPostDetail={handleOpenPostDetail}
            onOpenBookReader={handleOpenBookReader}
          />
        );
      case 'settings':
        return <SettingsView />;
      case 'calligraphy':
        return <CalligraphySection onOpenPostDetail={handleOpenPostDetail} />;
      case 'artemis':
        return <ArtemisView />;
      case 'books':
        return <BooksView onOpenBookReader={handleOpenBookReader} />;
      case 'experts':
        return <ExpertsView />;
      case 'messages':
        return <MessagesView />;
      case 'saved_searches':
        return <SavedSearchesView />;
      case 'teams':
        return <TeamsView />;
      case 'help':
        return <HelpCentreView />;
      case 'legal':
        return <LegalPagesView />;
      case 'admin':
        return <AdminDashboard />;
      case 'staff':
        return <StaffDashboard />;
      case 'android_code':
        return <AndroidCodeExplorer />;
      default:
        return <HomeFeed onOpenPostDetail={handleOpenPostDetail} />;
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] font-sans antialiased flex flex-col selection:bg-[var(--accent-primary)]/30 selection:text-[var(--text-primary)] relative">
      {/* Subtle Lunar Starfield & Soft Radial Moon Glow (auto-hidden on Ivory Gallery light mode via CSS) */}
      <div className="lunar-starfield-layer" aria-hidden="true" />
      <div className="lunar-moon-backdrop-glow" aria-hidden="true" />

      <Navbar />
      <OfflineBanner />

      <div className="relative z-10 flex flex-1 w-full max-w-[1440px] mx-auto">
        <AdaptiveSidebar />

        <main
          id="main-content"
          className="flex-1 min-w-0 px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-28 md:pb-12 overflow-x-hidden"
        >
          {viewModeFrame === 'mobile' ? (
            <div className="w-full max-w-[412px] mx-auto min-h-[800px] bg-[var(--bg-elevated)] border-[8px] sm:border-[12px] border-[var(--border-subtle)] rounded-[36px] sm:rounded-[50px] shadow-2xl p-3 sm:p-4 overflow-hidden relative">
              <div className="w-28 sm:w-32 h-3.5 sm:h-4 bg-[var(--surface-subtle)] rounded-full mx-auto mb-4" />
              <div className="overflow-y-auto max-h-[720px] pr-1 scrollbar-none pb-24">
                {renderActiveTab()}
              </div>
            </div>
          ) : (
            renderActiveTab()
          )}
        </main>
      </div>

      <MobileNavigation />

      {/* Global XP & Level Up Toast */}
      <XpToast />

      {/* Floating Undo / Action Toast Stack */}
      {undoToasts.length > 0 && (
        <div
          aria-label="Notifications"
          className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm"
        >
          {undoToasts.map((item) => (
            <Toast key={item.id} item={item} onDismiss={dismissToast} />
          ))}
        </div>
      )}

      {/* Command Palette (Ctrl/Cmd + K) & Keyboard Shortcuts (?) */}
      <CommandPaletteModal />
      <KeyboardShortcutsModal />

      {/* Modals */}
      {viewingPost && (
        <ArtworkDetailModal
          post={viewingPost}
          onClose={() => setViewingPost(null)}
        />
      )}

      {viewingBook && (
        <BookReaderModal
          book={viewingBook}
          onClose={() => setViewingBook(null)}
        />
      )}

      {isCreateModalOpen && (
        <CreateModal
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {/* Multi-Account & Authentication Modal */}
      <AuthModal />

      {/* Global Community & Moderation Reporting Modal */}
      <ReportModal />

      {/* New Feature Modals */}
      <ActivityCentreModal
        isOpen={isActivityCentreOpen}
        onClose={() => setIsActivityCentreOpen(false)}
      />
      <GiftingModal
        isOpen={isGiftingModalOpen}
        onClose={() => setIsGiftingModalOpen(false)}
      />
      <DraftsScheduleModal
        isOpen={isDraftsModalOpen}
        onClose={() => setIsDraftsModalOpen(false)}
      />
      <SuggestIdeaModal
        isOpen={isSuggestIdeaModalOpen}
        onClose={() => setIsSuggestIdeaModalOpen(false)}
      />
      <DataControlModal
        isOpen={isDataControlModalOpen}
        onClose={() => setIsDataControlModalOpen(false)}
      />

      {/* Arsa Signature Startup Splash with Shooting Star Animation */}
      {isStartupSplashOpen && (
        <ArsaStartupSplash
          onComplete={() => setIsStartupSplashOpen(false)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ArsaProvider>
        <MainAppContent />
      </ArsaProvider>
    </ErrorBoundary>
  );
}
