import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Gift,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useSpace } from '../context/SpaceContext';
import { PROFILE_IDS } from '../lib/seedData';

const WISH_CATEGORIES = ['Gift Idea', 'Style', 'Date Idea', 'Sweet', 'Surprise'];

export default function Wishlist({ onBack }) {
  const {
    wishlistItems,
    profiles,
    addWishlistItem,
    toggleWishlistClaim,
    deleteWishlistItem,
  } = useSpace();

  const [filter, setFilter] = useState('all'); // 'all' | 'anthonia' | 'kehinde'
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    note_or_link: '',
    category: 'Gift Idea',
    user_id: PROFILE_IDS.anthonia,
  });

  const filteredItems = useMemo(() => {
    if (filter === 'anthonia') {
      return wishlistItems.filter((w) => w.user_id === PROFILE_IDS.anthonia);
    }
    if (filter === 'kehinde') {
      return wishlistItems.filter((w) => w.user_id === PROFILE_IDS.kehinde);
    }
    return wishlistItems;
  }, [wishlistItems, filter]);

  const getOwnerName = (id) =>
    profiles.find((p) => p.id === id)?.display_name || 'Us';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await addWishlistItem(form);
    setForm({
      title: '',
      note_or_link: '',
      category: 'Gift Idea',
      user_id: PROFILE_IDS.anthonia,
    });
    setShowAdd(false);
  };

  const isUrl = (val) => /^https?:\/\//i.test(val || '');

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
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1E293B]">
              Gift Ideas &amp; Wishlist
            </h1>
            <p className="text-xs font-medium text-[#64748B]">
              Hints, dates, and little surprises to remember
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="our-glass-button inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: 'All Ideas' },
          { id: 'anthonia', label: "Anthonia's Hints" },
          { id: 'kehinde', label: "Kehinde's Hints" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              filter === tab.id
                ? 'our-glass-pill-active'
                : 'our-glass-pill text-[#64748B]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Wishlist Items */}
      {filteredItems.length === 0 ? (
        <div className="our-card flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-3xl bg-[#EFF6FF] text-[#2563EB]">
            <Gift className="h-7 w-7" />
          </div>
          <h2 className="text-base font-bold text-[#1E293B]">Nothing listed here yet</h2>
          <p className="mt-1 text-xs font-medium text-[#64748B]">
            Drop a subtle hint, gift link, or date spot you want to try.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`our-card p-4 transition ${
                item.is_claimed ? 'border-blue-200 bg-[#F4F8FF]/90' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    <span className="our-glass-pill rounded-full px-2.5 py-0.5 text-[10px] font-bold text-[#2563EB]">
                      {item.category || 'Gift Idea'}
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                      for {getOwnerName(item.user_id)}
                    </span>
                    {item.is_claimed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <Check className="h-3 w-3" />
                        Noted / Claimed
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-[#1E293B]">{item.title}</h3>

                  {item.note_or_link && (
                    <div className="mt-1">
                      {isUrl(item.note_or_link) ? (
                        <a
                          href={item.note_or_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          Open link
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <p className="text-xs text-[#64748B]">{item.note_or_link}</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleWishlistClaim(item.id)}
                    className={`rounded-2xl px-3 py-2 text-xs font-bold transition ${
                      item.is_claimed
                        ? 'bg-emerald-100/80 text-emerald-700 border border-emerald-200/80 backdrop-blur-md'
                        : 'our-glass-soft-btn'
                    }`}
                  >
                    {item.is_claimed ? 'Claimed' : 'Claim'}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete item"
                    onClick={() => deleteWishlistItem(item.id)}
                    className="rounded-xl p-2 text-slate-300 hover:bg-rose-50 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Wishlist Item Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/35 backdrop-blur-md p-4"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm our-glass-modal p-5 space-y-3.5 animate-fade-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1E293B]">Add Gift or Date Idea</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="our-glass-pill rounded-full p-1.5 text-slate-500 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                For who?
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: PROFILE_IDS.anthonia, label: 'For Anthonia' },
                  { id: PROFILE_IDS.kehinde, label: 'For Kehinde' },
                ].map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, user_id: person.id }))}
                    className={`rounded-2xl py-2 text-xs font-bold transition ${
                      form.user_id === person.id
                        ? 'our-glass-pill-active'
                        : 'our-glass-pill text-[#64748B]'
                    }`}
                  >
                    {person.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                Idea / Item
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Blue perfume bottle or pottery class"
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm text-[#1E293B]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                Category
              </label>
              <div className="flex flex-wrap gap-1.5">
                {WISH_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, category: cat }))}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      form.category === cat
                        ? 'our-glass-pill-active'
                        : 'our-glass-pill text-[#64748B]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                Note or Link (optional)
              </label>
              <input
                type="text"
                value={form.note_or_link}
                onChange={(e) => setForm((f) => ({ ...f, note_or_link: e.target.value }))}
                placeholder="Paste URL or write a helpful hint..."
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm text-[#1E293B]"
              />
            </div>

            <button
              type="submit"
              className="our-glass-button w-full rounded-2xl py-3 text-sm font-bold"
            >
              Save to Wishlist
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
