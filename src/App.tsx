/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { MobileNav } from './components/layout/MobileNav';
import { ToastContainer } from './components/common/ToastContainer';
import { BroadcastBanner } from './components/common/BroadcastBanner';
import { DashboardView } from './components/dashboard/DashboardView';
import { PeersView } from './components/peers/PeersView';
import { SearchPeopleView } from './components/search/SearchPeopleView';
import { LearnLibraryView } from './components/courses/LearnLibraryView';
import { ClassesScheduleView } from './components/classes/ClassesScheduleView';
import { DirectMessagesView } from './components/chat/DirectMessagesView';
import { CreatorStudioView } from './components/creator/CreatorStudioView';
import { ChallengesProjectsView } from './components/challenges/ChallengesProjectsView';
import { PublicPortfolioView } from './components/portfolio/PublicPortfolioView';
import { ProfileView } from './components/profile/ProfileView';
import { AdminLayout, AdminTab } from './components/admin/AdminLayout';
import { VirtualClassroom } from './components/classroom/VirtualClassroom';
import { CoursePlayerModal } from './components/courses/CoursePlayerModal';
import { UnlockCourseModal } from './components/courses/UnlockCourseModal';
import { BookClassModal } from './components/peers/BookClassModal';
import { MutualExchangeModal } from './components/peers/MutualExchangeModal';
import { HostGroupClassModal } from './components/classes/HostGroupClassModal';
import { WalletModal } from './components/credits/WalletModal';
import { AuthModal } from './components/auth/AuthModal';
import { AuthPage } from './components/auth/AuthPage';
import { ReferralModal } from './components/referrals/ReferralModal';
import { ReportModal } from './components/common/ReportModal';
import { MyReportsModal } from './components/profile/MyReportsModal';
import { NotFoundView } from './components/common/NotFoundView';
import { User } from './types';
import { Sparkles, Loader2 } from 'lucide-react';

const KNOWN_TABS = new Set([
  'dashboard',
  'peers',
  'search',
  'search-people',
  'learn',
  'classes',
  'messages',
  'creator-studio',
  'challenges',
  'portfolio',
  'profile',
  'admin',
]);

const MainAppContent: React.FC = () => {
  const {
    currentUser,
    isAuthChecking,
    activeClassroomSessionId,
    setActiveClassroomSessionId,
    unreadCount,
    authModalOpen,
    setAuthModalOpen,
    referralModalOpen,
    setReferralModalOpen,
    walletModalOpen,
    setWalletModalOpen,
    unlockConfirmCourse,
    setUnlockConfirmCourse,
    unlockCourse,
    reportModalTarget,
    setReportModalTarget,
    logoutUser,
    currentTab,
    setCurrentTab,
  } = useApp();

  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [selectedMessagePeer, setSelectedMessagePeer] = useState<User | null>(null);
  const [portfolioUsername, setPortfolioUsername] = useState<string>('');
  const [watchingCourseId, setWatchingCourseId] = useState<string | null>(null);

  // Handlers
  const handleOpenMessage = (peer: User) => {
    setSelectedMessagePeer(peer);
    setCurrentTab('messages');
  };

  const handleOpenPortfolio = (username: string) => {
    setPortfolioUsername(username);
    setCurrentTab('portfolio');
  };

  const handleWatchCourse = (courseId: string) => {
    setWatchingCourseId(courseId);
  };

  const handleEnterClassroom = (sessionId: string) => {
    setActiveClassroomSessionId(sessionId);
  };

  // 1. Initial Session Check Loading Screen
  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-[#F5F9FF] flex flex-col items-center justify-center font-sans text-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/25 ring-4 ring-blue-500/20 animate-bounce">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Skill<span className="text-blue-600">Swap</span>
            </h1>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1.5 font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
              <span>Verifying campus authentication session...</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Visitors -> MUST OPEN LOGIN PAGE
  if (!currentUser) {
    return (
      <>
        <AuthPage />
        <ToastContainer />
      </>
    );
  }

  // 3. Active Virtual Classroom Session Mode
  if (activeClassroomSessionId) {
    return (
      <div className="min-h-screen bg-slate-950 font-sans text-slate-100 flex flex-col">
        <VirtualClassroom
          sessionId={activeClassroomSessionId}
          onExit={() => setActiveClassroomSessionId(null)}
        />
        <ToastContainer />
      </div>
    );
  }

  // 4. Admin Dedicated Portal Mode
  if (currentUser.role === 'admin' || currentTab === 'admin' || currentTab.startsWith('admin-')) {
    return (
      <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col">
        <AdminLayout
          currentTab={adminTab}
          onSelectTab={setAdminTab}
          onExitAdmin={() => {
            logoutUser();
          }}
        />
        <ToastContainer />
      </div>
    );
  }

  const isUnknownTab = !KNOWN_TABS.has(currentTab);

  // 5. Authenticated Student Portal
  return (
    <div className="min-h-screen bg-[#F5F9FF] font-sans text-[#172033] flex flex-col pb-16 xl:pb-0">
      {/* Real-time Campus Broadcast Banner */}
      <BroadcastBanner />

      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenPortfolio={() => handleOpenPortfolio(currentUser.username)}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {currentTab === 'dashboard' && (
          <DashboardView
            onNavigateTab={setCurrentTab}
            onOpenMessage={handleOpenMessage}
            onOpenPortfolio={handleOpenPortfolio}
            onWatchCourse={handleWatchCourse}
            onEnterClassroom={handleEnterClassroom}
          />
        )}

        {currentTab === 'peers' && (
          <PeersView
            onOpenMessage={handleOpenMessage}
            onOpenPortfolio={handleOpenPortfolio}
          />
        )}

        {(currentTab === 'search' || currentTab === 'search-people') && (
          <SearchPeopleView
            onOpenMessage={handleOpenMessage}
            onOpenPortfolio={handleOpenPortfolio}
            onWatchCourse={handleWatchCourse}
            onEnterClassroom={handleEnterClassroom}
            onNavigateTab={setCurrentTab}
          />
        )}

        {currentTab === 'learn' && (
          <LearnLibraryView
            onWatchCourse={handleWatchCourse}
            onOpenPortfolio={handleOpenPortfolio}
          />
        )}

        {currentTab === 'classes' && (
          <ClassesScheduleView
            onEnterClassroom={handleEnterClassroom}
            onOpenPeers={() => setCurrentTab('peers')}
          />
        )}

        {currentTab === 'messages' && (
          <DirectMessagesView
            initialPeer={selectedMessagePeer}
            onOpenPortfolio={handleOpenPortfolio}
          />
        )}

        {currentTab === 'creator-studio' && (
          <CreatorStudioView onWatchCourse={handleWatchCourse} />
        )}

        {currentTab === 'challenges' && <ChallengesProjectsView />}

        {currentTab === 'portfolio' && (
          <PublicPortfolioView
            username={portfolioUsername || currentUser.username}
            onOpenMessage={handleOpenMessage}
            onWatchCourse={handleWatchCourse}
          />
        )}

        {currentTab === 'profile' && (
          <ProfileView
            onOpenCreditsWallet={() => setWalletModalOpen(true)}
            onOpenReferrals={() => setReferralModalOpen(true)}
          />
        )}

        {isUnknownTab && (
          <NotFoundView
            attemptedRoute={currentTab}
            onNavigate={(route) => setCurrentTab(route)}
          />
        )}
      </main>

      {/* Rich Unified Educational Footer */}
      <footer className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-t border-indigo-900/60 px-6 sm:px-8 py-6 text-slate-300 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-indigo-200/80">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-500/20 animate-pulse" />
              <span className="font-semibold text-white">SkillSwap Live</span>
            </div>
            <span className="text-indigo-700 hidden sm:inline">•</span>
            <span className="flex items-center gap-1.5 text-indigo-300">
              <span>{unreadCount > 0 ? `${unreadCount} Unread Notifications` : 'All Caught Up'}</span>
            </span>
            <span className="text-indigo-700 hidden md:inline">•</span>
            <span className="hidden md:flex items-center gap-1.5 text-emerald-300/90 font-medium">
              <span>Verified Campus Peer Network • 0 Cr Mutual Exchange</span>
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-indigo-300/70">
            <button
              onClick={() => setCurrentTab('peers')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Peers
            </button>
            <button
              onClick={() => setCurrentTab('classes')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Classes
            </button>
            <button
              onClick={() => setCurrentTab('challenges')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Challenges
            </button>
            <button
              onClick={() => setCurrentTab('learn')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Courses
            </button>
            <button
              onClick={() => setWalletModalOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Wallet
            </button>
          </div>

          <p className="text-[11px] text-indigo-200/50 tracking-wider font-semibold uppercase text-center md:text-right">
            &copy; 2026 SkillSwap • Student Skill Economy
          </p>
        </div>
      </footer>

      {/* Course Video Player Modal */}
      {watchingCourseId && (
        <CoursePlayerModal
          courseId={watchingCourseId}
          onClose={() => setWatchingCourseId(null)}
          onOpenPortfolio={handleOpenPortfolio}
        />
      )}

      {/* Course Unlock Confirmation Modal */}
      {unlockConfirmCourse && (
        <UnlockCourseModal
          course={unlockConfirmCourse}
          onClose={() => setUnlockConfirmCourse(null)}
          onConfirmUnlock={async (courseId) => {
            const res = await unlockCourse(courseId);
            if (res.success) {
              setUnlockConfirmCourse(null);
              setWatchingCourseId(courseId);
            }
          }}
        />
      )}

      {/* Book 1-on-1 Class Modal */}
      <BookClassModal />

      {/* Mutual Skill Exchange Modal */}
      <MutualExchangeModal />

      {/* Host Group Live Class Modal */}
      <HostGroupClassModal />

      {/* Credit Wallet Modal */}
      <WalletModal />

      {/* Sign In & Sign Up / Onboarding Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      {/* Refer & Earn Credits Modal */}
      <ReferralModal
        isOpen={referralModalOpen}
        onClose={() => setReferralModalOpen(false)}
      />

      {/* Flag & Report Modal with Evidence Upload */}
      <ReportModal />

      {/* User's Submitted Reports Modal */}
      <MyReportsModal />

      {/* Mobile Bottom Nav */}
      <MobileNav currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Global Toast System */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
