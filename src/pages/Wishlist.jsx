import React, { useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Gift,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useSpace } from '../context/SpaceContext';
import { PROFILE_IDS } from '../lib/seedData';
import BackButton from '../components/BackButton';
import ModalPortal from '../components/ModalPortal';

const WISH_CATEGORIES = ['Gift Idea', 'Style', 'Date Idea', 'Sweet', 'Surprise'];

export default function Wishlist({ onBack }) {
  const {
    wishlistItems,
    profiles,
    addWishlistItem,
    toggleWishlistClaim,
    deleteWishlistItem,
  } = useSpace();

  const [filter, setFilter] = useState('all');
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
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2.5">
          <BackButton onClick={onBack} />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-theme-primary">
              Gift Ideas &amp; Wishlist
            </h1>
            <p className="text-xs font-medium text-theme-secondary">
              Hints, dates, and little surprises to remember
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="our-glass-button inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'all', label: 'All Ideas' },
          { id: 'anthonia', label: "Anthonia's Hints" },
          { id: 'kehinde', label: "Ayomi's Hints" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              filter === tab.id
                ? 'our-glass-pill-active'
                : 'our-glass-pill text-theme-secondary hover:text-theme-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Wishlist Items */}
      {filteredItems.length === 0 ? (
        <div className="our-card flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-3xl border border-emerald-400/25 bg-emerald-500/14 text-emerald-500">
            <Gift className="h-7 w-7" />
          </div>
          <h2 className="text-base font-bold text-theme-primary">Nothing listed here yet</h2>
          <p className="mt-1 text-xs font-medium text-theme-secondary">
            Drop a subtle hint, gift link, or date spot you want to try.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`our-card p-4 transition ${item.is_claimed ? 'opacity-90' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    <span className="our-glass-pill text-theme-primary rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                      {item.category || 'Gift Idea'}
                    </span>
                    <span className="text-[11px] font-semibold text-theme-secondary">
                      for {getOwnerName(item.user_id)}
                    </span>
                    {item.is_claimed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-500">
                        <Check className="h-3 w-3" />
                        Claimed
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-theme-primary">{item.title}</h3>

                  {item.note_or_link && (
                    <div className="mt-1">
                      {isUrl(item.note_or_link) ? (
                        <a
                          href={item.note_or_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-500 hover:underline"
                        >
                          Open link
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <p className="text-xs text-theme-secondary">{item.note_or_link}</p>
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
                        ? 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-500'
                        : 'our-glass-soft-btn'
                    }`}
                  >
                    {item.is_claimed ? 'Claimed' : 'Claim'}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete item"
                    onClick={() => deleteWishlistItem(item.id)}
                    className="our-glass-pill text-theme-secondary rounded-xl p-2 hover:text-rose-500"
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
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-md p-4"
            onClick={() => setShowAdd(false)}
          >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm our-glass-modal p-5 space-y-3.5 animate-fade-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-theme-primary">Add Gift or Date Idea</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="our-glass-pill text-theme-secondary rounded-full p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                For who?
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: PROFILE_IDS.anthonia, label: 'For Anthonia' },
                  { id: PROFILE_IDS.kehinde, label: 'For Ayomi' },
                ].map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, user_id: person.id }))}
                    className={`rounded-2xl py-2 text-xs font-bold transition ${
                      form.user_id === person.id
                        ? 'our-glass-pill-active'
                        : 'our-glass-pill text-theme-secondary'
                    }`}
                  >
                    {person.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                Idea / Item
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Silk headscarf or pottery class"
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-theme-secondary">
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
                        : 'our-glass-pill text-theme-secondary'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                Note or Link (optional)
              </label>
              <input
                type="text"
                value={form.note_or_link}
                onChange={(e) => setForm((f) => ({ ...f, note_or_link: e.target.value }))}
                placeholder="Paste URL or write a helpful hint..."
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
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
        </ModalPortal>
      )}
    </div>
  );
}
