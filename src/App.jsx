import React, { useState } from 'react';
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

function AppShell() {
  const { showSplash, dismissSplash, session, activeUser, partnerUser, toast } = useSpace();
  const [route, setRoute] = useState('home');
  const [returnTab, setReturnTab] = useState('home');

  const activeBottomTab = ['home', 'gallery', 'music', 'more'].includes(route)
    ? route
    : returnTab;

  const navigate = (nextRoute) => {
    if (['home', 'gallery', 'music', 'more'].includes(route)) {
      setReturnTab(route);
    }
    setRoute(nextRoute);
  };

  const handleBack = () => setRoute(returnTab);

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      {/* Liquid Ambient Light Orbs for Glass Refraction */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="animate-float-slow absolute -top-24 -left-20 h-96 w-96 rounded-full bg-[#60A5FA]/35 blur-3xl" />
        <div className="animate-float-slow absolute top-16 -right-24 h-80 w-80 rounded-full bg-[#818CF8]/25 blur-3xl" />
        <div className="animate-float-slow absolute top-1/2 -left-28 h-80 w-80 rounded-full bg-[#93C5FD]/40 blur-3xl" />
        <div className="absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-[#C4B5FD]/35 blur-3xl" />
      </div>

      {showSplash && (
        <SplashWelcome
          roleName={activeUser?.display_name || 'Anthonia'}
          partnerName={partnerUser?.display_name || 'Kehinde'}
          onFinish={dismissSplash}
        />
      )}

      {!session.isUnlocked ? (
        <AuthGate />
      ) : (
        <>
          <main className="mx-auto w-full max-w-[460px] px-4 pt-5 pb-32">
            {route === 'home' && <Home onNavigate={navigate} />}
            {route === 'gallery' && <Gallery />}
            {route === 'music' && <Music />}
            {route === 'more' && <More onNavigate={navigate} />}
            {route === 'whiteboard' && <Whiteboard onBack={handleBack} />}
            {route === 'letters' && <Letters onBack={handleBack} />}
            {route === 'wishlist' && <Wishlist onBack={handleBack} />}
            {route === 'truths' && <Truths onBack={handleBack} />}
          </main>

          <BottomNav activeTab={activeBottomTab} onSelectTab={navigate} />
        </>
      )}

      {/* Liquid Glass Toast Pill */}
      {toast && (
        <div className="pointer-events-none fixed top-5 inset-x-0 z-50 flex justify-center px-4">
          <div className="rounded-full border border-white/60 bg-slate-900/75 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-2xl animate-fade-up">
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
