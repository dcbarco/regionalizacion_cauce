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
import { IS_CAMERA_MODE } from './lib/cameraMode';

/** With no touch for this long, the app goes back to the default view. */
const INACTIVITY_RESET_MS = 30_000;

function AppContent() {
  const {
    setActiveMunicipality,
    setActiveInstitutionId,
    setActiveSedeId,
    setVideoModalOpen,
    setSidebarOpen,
    theme,
  } = useAppStore();

  useEffect(() => {
    // Choosing the default view needs the camera to stay where it was left
    if (IS_CAMERA_MODE) return;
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
      }, INACTIVITY_RESET_MS);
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

  return (
    <div className={`relative w-full h-screen overflow-hidden selection:bg-cyan-500/30 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
      <AppMap />
      <Sidebar />
      <MunicipalityPanel />
      <VideoModal />

      {/* Theme toggle: always in the top-right corner; the right-hand panels start below it */}
      {/* right-8: the same right edge as the sede and municipality panels */}
      <div className="absolute top-6 right-8 z-30">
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
