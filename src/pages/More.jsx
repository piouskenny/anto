import React, { useState } from 'react';
import {
  Bell,
  BellOff,
  CloudCheck,
  Database,
  Gift,
  Lock,
  Mail,
  Moon,
  PenTool,
  Settings2,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useSpace } from '../context/SpaceContext';
import FeatureCard from '../components/FeatureCard';
import BackButton from '../components/BackButton';

export default function More({ onNavigate, onBack }) {
  const {
    isSupabaseConfigured,
    session,
    theme,
    toggleTheme,
    switchRole,
    setRequirePasscode,
    lockSpace,
    settings,
    updateSettings,
    letters,
    wishlistItems,
    truthPrompts,
    pushSupported,
    pushEnabled,
    pushLoading,
    enablePushNotifications,
    disablePushNotifications,
  } = useSpace();

  const [passcode, setPasscode] = useState(settings?.passcode || '2563');

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateSettings({
      passcode: passcode.trim() || '2563',
    });
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center gap-2.5 pt-1">
        <BackButton onClick={onBack} />
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-theme-primary">More</h1>
          <p className="text-xs font-medium text-theme-secondary">
            Games, letters, theme, notifications &amp; settings
          </p>
        </div>
      </div>

      {/* Feature Hub */}
      <section className="space-y-3">
        <FeatureCard
          icon={Sparkles}
          tone="blue"
          title="Truths & Games"
          subtitle="Playful, deep & late-night prompts"
          badge={`${truthPrompts.filter((t) => !t.is_used).length} left`}
          onClick={() => onNavigate('truths')}
        />
        <FeatureCard
          icon={PenTool}
          tone="violet"
          title="Shared Whiteboard"
          subtitle="Draw doodles & save them to Gallery"
          onClick={() => onNavigate('whiteboard')}
        />
        <FeatureCard
          icon={Mail}
          tone="rose"
          title="Love Letters"
          subtitle="Sweet messages & time-locked envelopes"
          badge={letters.length}
          onClick={() => onNavigate('letters')}
        />
        <FeatureCard
          icon={Gift}
          tone="emerald"
          title="Gift Ideas & Wishlist"
          subtitle="Hints & quiet gift claims"
          badge={wishlistItems.length}
          onClick={() => onNavigate('wishlist')}
        />
      </section>

      {/* Appearance (Light / Dark Mode) */}
      <section className="our-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          {theme === 'dark' ? (
            <Moon className="h-4 w-4 text-indigo-400" />
          ) : (
            <Sun className="h-4 w-4 text-amber-500" />
          )}
          <h2 className="text-sm font-bold text-theme-primary">Appearance</h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[
            { id: 'light', label: 'Light Pearl', Icon: Sun },
            { id: 'dark', label: 'Dark Velvet', Icon: Moon },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (theme !== id) toggleTheme();
              }}
              className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-bold transition ${
                theme === id
                  ? 'our-glass-pill-active'
                  : 'our-glass-pill text-theme-secondary hover:text-theme-primary'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Phone Notifications */}
      <section className="our-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {pushEnabled ? (
              <Bell className="h-4 w-4 text-emerald-500" />
            ) : (
              <BellOff className="h-4 w-4 text-rose-500" />
            )}
            <h2 className="text-sm font-bold text-theme-primary">Phone Notifications</h2>
          </div>
          {pushEnabled && (
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-500">
              Active
            </span>
          )}
        </div>

        <p className="text-[11px] leading-relaxed text-theme-secondary">
          Get notified on your phone when your partner suggests a new song, sends a love letter, or
          updates their mood. On iPhone, install via Safari &rarr; Share &rarr; Add to Home Screen
          first.
        </p>

        {pushSupported ? (
          <button
            type="button"
            disabled={pushLoading}
            onClick={pushEnabled ? disablePushNotifications : enablePushNotifications}
            className={`w-full rounded-2xl py-2.5 text-xs font-bold transition ${
              pushEnabled ? 'our-glass-pill text-theme-primary' : 'our-glass-button'
            }`}
          >
            {pushLoading
              ? 'Updating...'
              : pushEnabled
                ? 'Turn Off Notifications on This Device'
                : 'Enable Notifications on This Device'}
          </button>
        ) : (
          <p className="our-glass-pill rounded-2xl px-3 py-2 text-[11px] text-theme-secondary">
            Web Push requires an HTTPS deployment (Vercel/Netlify) or supported browser.
          </p>
        )}
      </section>

      {/* Role & Device View */}
      <section className="our-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-bold text-theme-primary">Active Device Profile</h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[
            { id: 'anthonia', label: "Anthonia's View" },
            { id: 'kehinde', label: "Kehinde's View" },
          ].map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => switchRole(role.id)}
              className={`rounded-2xl py-2.5 text-xs font-bold transition ${
                session.role === role.id
                  ? 'our-glass-pill-active'
                  : 'our-glass-pill text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>
      </section>

      {/* Optional App Lock & Passcode */}
      <form onSubmit={handleSaveSettings} className="our-card p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-indigo-500" />
            <h2 className="text-sm font-bold text-theme-primary">Optional App Lock</h2>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-theme-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(session.requirePasscode)}
              onChange={(e) => setRequirePasscode(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            Ask on open
          </label>
        </div>

        {session.requirePasscode && (
          <>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-theme-secondary">
                Space Passcode
              </label>
              <input
                type="text"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="submit"
                className="our-glass-button rounded-2xl py-2.5 text-xs font-bold"
              >
                Save Passcode
              </button>
              <button
                type="button"
                onClick={lockSpace}
                className="our-glass-pill text-theme-primary flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold"
              >
                <Lock className="h-3.5 w-3.5" />
                Lock Now
              </button>
            </div>
          </>
        )}
      </form>

      {/* Sync Status */}
      <div className="our-card p-5">
        <div className="flex items-start gap-3">
          <div className="our-glass-soft-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
            {isSupabaseConfigured ? (
              <CloudCheck className="h-4 w-4 text-emerald-500" />
            ) : (
              <Database className="h-4 w-4" />
            )}
          </div>
          <div>
            <h3 className="text-xs font-bold text-theme-primary">
              {isSupabaseConfigured ? 'Connected to Supabase Realtime' : 'Local Preview Mode'}
            </h3>
            <p className="mt-0.5 text-[11px] leading-relaxed text-theme-secondary">
              {isSupabaseConfigured
                ? 'Moods, photos, songs, letters, and doodles sync live between both devices.'
                : 'Running cleanly on browser storage.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
