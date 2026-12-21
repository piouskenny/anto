import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  Lock,
  Mail,
  MailOpen,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useSpace } from '../context/SpaceContext';
import { PROFILE_IDS } from '../lib/seedData';
import AvatarBadge from '../components/AvatarBadge';
import BackButton from '../components/BackButton';
import ModalPortal from '../components/ModalPortal';

function parseUnlockTimestamp(unlockDate) {
  if (!unlockDate) return null;
  const str = String(unlockDate).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return new Date(`${str}T00:00:00`);
  }
  const normalized = str.includes(' ') && !str.includes('T') ? str.replace(' ', 'T') : str;
  const dt = new Date(normalized);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function isLetterLocked(unlockDate) {
  const target = parseUnlockTimestamp(unlockDate);
  if (!target) return false;
  return Date.now() < target.getTime();
}

function formatUnlockLabel(unlockDate) {
  const target = parseUnlockTimestamp(unlockDate);
  if (!target) return '';
  const datePart = target.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
  const hasTime = target.getHours() !== 0 || target.getMinutes() !== 0;
  if (!hasTime) return datePart;
  const timePart = target.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart} at ${timePart}`;
}

export default function Letters({ onBack }) {
  const { letters, profiles, addLetter, deleteLetter, showToast } = useSpace();
  const [showCompose, setShowCompose] = useState(false);
  const [openLetter, setOpenLetter] = useState(null);
  const [form, setForm] = useState({ title: '', body: '', unlock_date: '' });
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(timer);
  }, []);

  const getSender = (senderId) =>
    profiles.find((p) => p.id === senderId) || { display_name: 'Us' };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    const unlockIso = form.unlock_date ? new Date(form.unlock_date).toISOString() : null;
    await addLetter({
      title: form.title,
      body: form.body,
      unlock_date: unlockIso,
    });
    setForm({ title: '', body: '', unlock_date: '' });
    setShowCompose(false);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2.5">
          <BackButton onClick={onBack} />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-theme-primary">
              Love Letters
            </h1>
            <p className="text-xs font-medium text-theme-secondary">
              Notes &amp; time-locked envelopes for each other
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCompose(true)}
          className="our-glass-button inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold shrink-0"
        >
          <Plus className="h-4 w-4" />
          Write
        </button>
      </div>

      {/* Letters List */}
      {letters.length === 0 ? (
        <div className="our-card flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-3xl border border-rose-400/25 bg-rose-500/14 text-rose-500">
            <Mail className="h-7 w-7" />
          </div>
          <h2 className="text-base font-bold text-theme-primary">No letters yet</h2>
          <p className="mt-1 text-xs font-medium text-theme-secondary">
            Write a sweet note or seal one for a future date.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {letters.map((letter) => {
            const locked = isLetterLocked(letter.unlock_date);
            const sender = getSender(letter.sender_id);
            const senderRole =
              letter.sender_id === PROFILE_IDS.kehinde ||
              ['kehinde', 'ayomi'].includes(sender.display_name?.toLowerCase())
                ? 'kehinde'
                : 'anthonia';

            if (locked) {
              const unlockLabel = formatUnlockLabel(letter.unlock_date);
              return (
                <button
                  key={letter.id}
                  type="button"
                  onClick={() =>
                    showToast(`Sealed until ${unlockLabel} — patience!`)
                  }
                  className="our-glass-aurora-card w-full overflow-hidden p-5 text-left text-white transition active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold backdrop-blur-xs">
                      <Lock className="h-3 w-3" />
                      Time-Locked Envelope
                    </span>
                    <span className="text-xs font-semibold text-white/90">
                      From {sender.display_name}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold">{letter.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-white/80">
                    <CalendarClock className="h-3.5 w-3.5" />
                    Unlocks {unlockLabel}
                  </p>
                </button>
              );
            }

            return (
              <div
                key={letter.id}
                onClick={() => setOpenLetter(letter)}
                className="our-card-interactive p-4 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <AvatarBadge person={senderRole} size="sm" />
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-theme-primary">
                        {letter.title}
                      </h3>
                      <p className="text-[11px] font-semibold text-theme-secondary">
                        From {sender.display_name} &bull;{' '}
                        {new Date(letter.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-rose-400/25 bg-rose-500/14 text-rose-500">
                    <MailOpen className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-theme-secondary">
                  {letter.body}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Read Letter Modal */}
      {openLetter && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-md p-4"
            onClick={() => setOpenLetter(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm our-glass-modal p-6 space-y-4 animate-fade-up max-h-[84dvh] overflow-y-auto"
            >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-500">
                  From {getSender(openLetter.sender_id).display_name}
                </p>
                <h3 className="mt-0.5 text-xl font-extrabold text-theme-primary">
                  {openLetter.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenLetter(null)}
                className="our-glass-pill text-theme-secondary rounded-full p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="our-glass-pill text-theme-primary rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-line">
              {openLetter.body}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-medium text-theme-secondary">
                {new Date(openLetter.created_at).toLocaleDateString(undefined, {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
              <button
                type="button"
                onClick={() => {
                  deleteLetter(openLetter.id);
                  setOpenLetter(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        </div>
        </ModalPortal>
      )}

      {/* Compose Letter Modal */}
      {showCompose && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-md p-4"
            onClick={() => setShowCompose(false)}
          >
            <form
              onSubmit={handleSubmit}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm our-glass-modal p-5 space-y-3.5 animate-fade-up max-h-[88dvh] overflow-y-auto"
            >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-theme-primary">Write a Love Letter</h3>
              <button
                type="button"
                onClick={() => setShowCompose(false)}
                className="our-glass-pill text-theme-secondary rounded-full p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-theme-secondary">Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. For a rainy afternoon"
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                Message
              </label>
              <textarea
                required
                rows={5}
                value={form.body}
                onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                placeholder="Write from the heart..."
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                Time-Lock Unlock Date &amp; Time (optional)
              </label>
              <input
                type="datetime-local"
                value={form.unlock_date}
                onChange={(e) => setForm((f) => ({ ...f, unlock_date: e.target.value }))}
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-xs font-semibold"
              />
              <p className="mt-1 text-[11px] text-theme-secondary">
                Leave blank to open immediately, or pick a future date &amp; time to seal it.
              </p>
            </div>

            <button
              type="submit"
              className="our-glass-button flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
            >
              <Send className="h-4 w-4" />
              {form.unlock_date ? 'Seal Envelope' : 'Send Letter'}
            </button>
          </form>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}
