import React, { useState } from 'react';
import {
  ArrowLeft,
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
import AvatarBadge from '../components/AvatarBadge';

function isLetterLocked(unlockDate) {
  if (!unlockDate) return false;
  const today = new Date().toISOString().slice(0, 10);
  return unlockDate > today;
}

export default function Letters({ onBack }) {
  const { letters, profiles, addLetter, deleteLetter, showToast } = useSpace();
  const [showCompose, setShowCompose] = useState(false);
  const [openLetter, setOpenLetter] = useState(null);
  const [form, setForm] = useState({ title: '', body: '', unlock_date: '' });

  const getSender = (senderId) =>
    profiles.find((p) => p.id === senderId) || { display_name: 'Us' };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    await addLetter({
      title: form.title,
      body: form.body,
      unlock_date: form.unlock_date || null,
    });
    setForm({ title: '', body: '', unlock_date: '' });
    setShowCompose(false);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="our-glass-pill flex h-9 w-9 items-center justify-center rounded-2xl text-[#1E293B] hover:text-[#2563EB]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1E293B]">Love Letters</h1>
            <p className="text-xs font-medium text-[#64748B]">
              Notes &amp; time-locked envelopes for each other
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCompose(true)}
          className="our-glass-button inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          Write
        </button>
      </div>

      {/* Letters List */}
      {letters.length === 0 ? (
        <div className="our-card flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-3xl bg-[#EFF6FF] text-[#2563EB]">
            <Mail className="h-7 w-7" />
          </div>
          <h2 className="text-base font-bold text-[#1E293B]">No letters yet</h2>
          <p className="mt-1 text-xs font-medium text-[#64748B]">
            Write a sweet note or seal one for a future date.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {letters.map((letter) => {
            const locked = isLetterLocked(letter.unlock_date);
            const sender = getSender(letter.sender_id);
            const senderRole = sender.display_name?.toLowerCase() === 'kehinde' ? 'kehinde' : 'anthonia';

            if (locked) {
              return (
                <button
                  key={letter.id}
                  type="button"
                  onClick={() =>
                    showToast(`Sealed until ${letter.unlock_date} — patience! 💙`)
                  }
                  className="our-glass-cobalt-card w-full overflow-hidden p-5 text-left text-white transition active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold backdrop-blur-xs">
                      <Lock className="h-3 w-3" />
                      Time-Locked Envelope
                    </span>
                    <span className="text-xs font-semibold text-blue-50">
                      From {sender.display_name}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold">{letter.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-blue-100">
                    <CalendarClock className="h-3.5 w-3.5" />
                    Unlocks on {letter.unlock_date}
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
                      <h3 className="truncate text-base font-bold text-[#1E293B]">
                        {letter.title}
                      </h3>
                      <p className="text-[11px] font-semibold text-[#64748B]">
                        From {sender.display_name} &bull;{' '}
                        {new Date(letter.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <span className="our-glass-soft-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                    <MailOpen className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {letter.body}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Read Letter Modal */}
      {openLetter && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/35 backdrop-blur-md p-4"
          onClick={() => setOpenLetter(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm our-glass-modal p-6 space-y-4 animate-fade-up max-h-[85dvh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                  From {getSender(openLetter.sender_id).display_name}
                </p>
                <h3 className="mt-0.5 text-xl font-extrabold text-[#1E293B]">
                  {openLetter.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenLetter(null)}
                className="our-glass-pill rounded-full p-1.5 text-slate-500 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="our-glass-pill rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-line text-[#1E293B]">
              {openLetter.body}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-medium text-[#64748B]">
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
                className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-rose-500 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compose Letter Modal */}
      {showCompose && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/35 backdrop-blur-md p-4"
          onClick={() => setShowCompose(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm our-glass-modal p-5 space-y-3.5 animate-fade-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1E293B]">Write a Love Letter</h3>
              <button
                type="button"
                onClick={() => setShowCompose(false)}
                className="our-glass-pill rounded-full p-1.5 text-slate-500 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#64748B]">Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. For a rainy afternoon"
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm text-[#1E293B]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#64748B]">Message</label>
              <textarea
                required
                rows={5}
                value={form.body}
                onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                placeholder="Write from the heart..."
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm text-[#1E293B]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                Time-Lock Unlock Date (optional)
              </label>
              <input
                type="date"
                value={form.unlock_date}
                onChange={(e) => setForm((f) => ({ ...f, unlock_date: e.target.value }))}
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-[#1E293B]"
              />
              <p className="mt-1 text-[11px] text-[#64748B]">
                Leave blank to open immediately, or pick a future date to seal it.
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
      )}
    </div>
  );
}
