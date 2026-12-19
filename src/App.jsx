import React, { useCallback, useEffect, useState } from 'react';
import { SpaceProvider, useSpace } from './context/SpaceContext';
import SplashWelcome from './components/SplashWelcome';
import AuthGate from './components/AuthGate';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Gallery from './pages/Gallery';
import Music from './pages/Music';
import More from './pages/More';
import Whiteboard from './pages/Whiteboard';
import Letters from './pages/Letters';
import Wishlist from './pages/Wishlist';
import Truths from './pages/Truths';

const VALID_ROUTES = ['home', 'gallery', 'music', 'more', 'whiteboard', 'letters', 'wishlist', 'truths'];

function getInitialRoute() {
  try {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab && VALID_ROUTES.includes(tab)) {
      return tab === 'home' ? ['home'] : ['home', tab];
    }
  } catch {
    // Ignore
  }
  return ['home'];
}

function AppShell() {
  const { showSplash, dismissSplash, session, activeUser, partnerUser, toast, theme } = useSpace();
  const [history, setHistory] = useState(getInitialRoute);

  const route = history[history.length - 1] || 'home';
  const isDark = theme === 'dark';

  const activeBottomTab = ['home', 'gallery', 'music', 'more'].includes(route)
    ? route
    : history.findLast?.((r) => ['home', 'gallery', 'music', 'more'].includes(r)) || 'more';

  const navigate = useCallback((nextRoute) => {
    setHistory((prev) => {
      if (prev[prev.length - 1] === nextRoute) return prev;
      try {
        window.history.pushState({ route: nextRoute }, '');
      } catch {
        // Ignore
      }
      return [...prev, nextRoute];
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['home']));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['home']));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const needsUnlock = Boolean(session.requirePasscode && !session.isUnlocked);

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      {/* Multi-Tone Ambient Orbs for Liquid Glass Refraction */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className={`animate-float-slow absolute -top-24 -left-20 h-96 w-96 rounded-full blur-3xl transition-colors duration-500 ${
            isDark ? 'bg-indigo-500/20' : 'bg-rose-300/25'
          }`}
        />
        <div
          className={`animate-float-slow absolute top-14 -right-24 h-80 w-80 rounded-full blur-3xl transition-colors duration-500 ${
            isDark ? 'bg-blue-500/20' : 'bg-sky-300/30'
          }`}
        />
        <div
          className={`animate-float-slow absolute top-1/2 -left-28 h-80 w-80 rounded-full blur-3xl transition-colors duration-500 ${
            isDark ? 'bg-rose-500/15' : 'bg-violet-300/25'
          }`}
        />
        <div
          className={`absolute -bottom-24 right-1/4 h-96 w-96 rounded-full blur-3xl transition-colors duration-500 ${
            isDark ? 'bg-violet-600/20' : 'bg-amber-200/25'
          }`}
        />
      </div>

      {showSplash && (
        <SplashWelcome
          roleName={activeUser?.display_name || 'Anthonia'}
          partnerName={partnerUser?.display_name || 'Kehinde'}
          onFinish={dismissSplash}
        />
      )}

      {needsUnlock ? (
        <AuthGate />
      ) : (
        <>
          <main className="mx-auto w-full max-w-[460px] px-4 pt-5 pb-32">
            {route === 'home' && <Home onNavigate={navigate} />}
            {route === 'gallery' && <Gallery onBack={goBack} />}
            {route === 'music' && <Music onBack={goBack} />}
            {route === 'more' && <More onNavigate={navigate} onBack={goBack} />}
            {route === 'whiteboard' && <Whiteboard onBack={goBack} />}
            {route === 'letters' && <Letters onBack={goBack} />}
            {route === 'wishlist' && <Wishlist onBack={goBack} />}
            {route === 'truths' && <Truths onBack={goBack} />}
          </main>

          <BottomNav activeTab={activeBottomTab} onSelectTab={navigate} />
        </>
      )}

      {/* Adaptive Liquid Glass Toast Pill */}
      {toast && (
        <div className="pointer-events-none fixed top-5 inset-x-0 z-50 flex justify-center px-4">
          <div
            style={{ backgroundColor: 'var(--toast-bg)', color: 'var(--toast-text)' }}
            className="rounded-full border border-white/25 px-4 py-2 text-xs font-semibold shadow-xl backdrop-blur-2xl animate-fade-up"
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SpaceProvider>
      <AppShell />
    </SpaceProvider>
  );
}
