/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { AppProvider, useAppStore } from './store/appStore';
import AppMap from './components/Map';
import Sidebar from './components/Sidebar';
import MunicipalityPanel from './components/MunicipalityPanel';
import VideoModal from './components/VideoModal';
import ThemeToggle from './components/ThemeToggle';

function AppContent() {
  const { 
    activeMunicipality,
    activeSedeId,
    isPanelCollapsed,
    setActiveMunicipality,
    setActiveInstitutionId,
    setActiveSedeId,
    setVideoModalOpen,
    setSidebarOpen,
    theme,
  } = useAppStore();

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const resetApp = () => {
      setActiveMunicipality(null);
      setActiveInstitutionId(null);
      setActiveSedeId(null);
      setVideoModalOpen(false);
      setSidebarOpen(true);
      // Dispatch custom event so the Map component can fly back to global view
      // even if the app state was already at default (e.g. user just panned away)
      window.dispatchEvent(new CustomEvent('app:inactivity-reset'));
    };

    // A visitor watching a testimony is not touching the screen, but is not gone
    const isVideoPlaying = () =>
      Array.from(document.querySelectorAll('video')).some((v) => !v.paused && !v.ended);

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (isVideoPlaying()) resetTimer();
        else resetApp();
      }, 20000); // 20 seconds of inactivity
    };

    // Initialize timer
    resetTimer();

    // Touching the screen restarts the countdown
    window.addEventListener('mousedown', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('touchstart', resetTimer);
    // Restart the full countdown when a video stops. Media events do not bubble,
    // so they are caught in the capture phase.
    document.addEventListener('pause', resetTimer, true);
    document.addEventListener('ended', resetTimer, true);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('mousedown', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
      document.removeEventListener('pause', resetTimer, true);
      document.removeEventListener('ended', resetTimer, true);
    };
  }, [
    setActiveMunicipality,
    setActiveInstitutionId,
    setActiveSedeId,
    setVideoModalOpen,
    setSidebarOpen
  ]);

  // Keep the theme toggle beside whichever right-hand panel is open
  const themeToggleRight = activeMunicipality
    ? (isPanelCollapsed ? '1.5rem' : 'calc(var(--mpio-panel-width) + 1.5rem)')
    : activeSedeId ? 'calc(var(--sede-panel-width) + 3.5rem)' : '1.5rem';

  return (
    <div className={`relative w-full h-screen overflow-hidden selection:bg-cyan-500/30 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
      <AppMap />
      <Sidebar />
      <MunicipalityPanel />
      <VideoModal />

      {/* Theme Toggle — top-right, always visible */}
      <div className="absolute top-6 z-30 transition-all duration-500" style={{ right: themeToggleRight }}>
        <ThemeToggle />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
