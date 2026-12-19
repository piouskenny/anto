import React, { useState } from 'react';
import { Lock, Heart, ArrowRight } from 'lucide-react';
import AvatarBadge from './AvatarBadge';
import { useSpace } from '../context/SpaceContext';

export default function AuthGate() {
  const { unlockSpace } = useSpace();
  const [selectedRole, setSelectedRole] = useState('anthonia');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = unlockSpace(passcode, selectedRole);
    if (!ok) {
      setError('Wrong passcode — try 2563 (Cobalt Blue) or check Settings.');
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-5 py-8">
      <div className="w-full max-w-sm our-card p-6 animate-fade-up">
        <div className="mb-5 flex items-center justify-center gap-2.5">
          <div className="our-glass-soft-btn flex h-11 w-11 items-center justify-center rounded-2xl">
            <Heart className="h-5 w-5 fill-[#2563EB]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1E293B]">Our Space</h1>
            <p className="text-xs font-medium text-[#64748B]">Private corner for Anthonia &amp; Kehinde</p>
          </div>
        </div>

        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Who&apos;s opening the app?
        </p>
        <div className="mb-5 grid grid-cols-2 gap-3">
          {[
            { id: 'anthonia', name: 'Anthonia', sub: 'Her device' },
            { id: 'kehinde', name: 'Kehinde', sub: 'His device' },
          ].map((person) => {
            const active = selectedRole === person.id;
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => {
                  setSelectedRole(person.id);
                  setError('');
                }}
                className={`flex flex-col items-center gap-2 rounded-2xl p-3.5 text-center transition-all ${
                  active
                    ? 'border border-[#2563EB]/60 bg-white/85 shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_8px_22px_rgba(37,99,235,0.14)]'
                    : 'our-glass-pill opacity-85 hover:opacity-100'
                }`}
              >
                <AvatarBadge person={person.id} size="md" />
                <div>
                  <div className="text-sm font-bold text-[#1E293B]">{person.name}</div>
                  <div className="text-[11px] font-medium text-[#64748B]">{person.sub}</div>
                </div>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="space-passcode"
              className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#64748B]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#2563EB]" />
                Private Passcode
              </span>
              <span className="text-[11px] font-normal text-slate-400">Default: 2563</span>
            </label>
            <input
              id="space-passcode"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter passcode..."
              className="our-glass-input w-full rounded-2xl px-4 py-3 text-center text-lg font-bold tracking-[0.35em] text-[#1E293B] placeholder:tracking-normal placeholder:text-sm placeholder:font-medium placeholder:text-slate-400"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200/80 bg-rose-50/80 px-3 py-2 text-xs font-medium text-rose-600 backdrop-blur-md">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="our-glass-button flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold"
          >
            Enter Our Space
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
