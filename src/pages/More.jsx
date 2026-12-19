import React, { useState } from 'react';
import {
  CloudCheck,
  Database,
  Gift,
  Lock,
  Mail,
  PenTool,
  Settings2,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useSpace } from '../context/SpaceContext';
import FeatureCard from '../components/FeatureCard';

export default function More({ onNavigate }) {
  const {
    isSupabaseConfigured,
    session,
    switchRole,
    lockSpace,
    settings,
    updateSettings,
    letters,
    wishlistItems,
    truthPrompts,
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
      <div className="pt-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#1E293B]">More</h1>
        <p className="text-xs font-medium text-[#64748B]">
          Games, letters, whiteboard, and space settings
        </p>
      </div>

      {/* Feature Hub */}
      <section className="space-y-3">
        <FeatureCard
          icon={Sparkles}
          title="Truths & Games"
          subtitle="Playful, deep & late-night prompts"
          badge={`${truthPrompts.filter((t) => !t.is_used).length} left`}
          onClick={() => onNavigate('truths')}
        />
        <FeatureCard
          icon={PenTool}
          title="Shared Whiteboard"
          subtitle="Draw doodles & save them to Gallery"
          onClick={() => onNavigate('whiteboard')}
        />
        <FeatureCard
          icon={Mail}
          title="Love Letters"
          subtitle="Sweet messages & time-locked envelopes"
          badge={letters.length}
          onClick={() => onNavigate('letters')}
        />
        <FeatureCard
          icon={Gift}
          title="Gift Ideas & Wishlist"
          subtitle="Hints & quiet gift claims"
          badge={wishlistItems.length}
          onClick={() => onNavigate('wishlist')}
        />
      </section>

      {/* Role & Device View */}
      <section className="our-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-[#2563EB]" />
          <h2 className="text-sm font-bold text-[#1E293B]">Active Device Profile</h2>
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
                  : 'our-glass-pill text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>
      </section>

      {/* Passcode Settings */}
      <form onSubmit={handleSaveSettings} className="our-card p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <Settings2 className="h-4 w-4 text-[#2563EB]" />
          <h2 className="text-sm font-bold text-[#1E293B]">Privacy Passcode</h2>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[#64748B]">
            Space Passcode
          </label>
          <input
            type="text"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-[#1E293B]"
          />
        </div>

        <button
          type="submit"
          className="our-glass-button w-full rounded-2xl py-2.5 text-xs font-bold"
        >
          Save Passcode
        </button>
      </form>

      {/* Sync Status & Lock */}
      <div className="our-card p-5 space-y-3">
        <div className="flex items-start gap-3">
          <div className="our-glass-soft-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
            {isSupabaseConfigured ? (
              <CloudCheck className="h-4 w-4" />
            ) : (
              <Database className="h-4 w-4" />
            )}
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#1E293B]">
              {isSupabaseConfigured ? 'Connected to Supabase Realtime' : 'Local Preview Mode'}
            </h3>
            <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
              {isSupabaseConfigured
                ? 'Moods, photos, songs, letters, and doodles sync live between both devices.'
                : 'Running cleanly on browser storage. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to .env and run supabase/schema.sql for live cross-device sync.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={lockSpace}
          className="our-glass-pill flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-bold text-[#1E293B] hover:text-[#2563EB]"
        >
          <Lock className="h-3.5 w-3.5 text-[#2563EB]" />
          Lock Our Space
        </button>
      </div>
    </div>
  );
}
