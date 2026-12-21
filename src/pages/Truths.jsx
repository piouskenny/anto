import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { useSpace } from '../context/SpaceContext';
import { TRUTH_CATEGORIES } from '../lib/seedData';
import BackButton from '../components/BackButton';
import ModalPortal from '../components/ModalPortal';

export default function Truths({ onBack }) {
  const { truthPrompts, toggleTruthUsed, resetTruths, addTruthPrompt } = useSpace();
  const [category, setCategory] = useState('All');
  const [activeId, setActiveId] = useState(null);
  const [revealed, setRevealed] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newPrompt, setNewPrompt] = useState({ category: 'Playful', question_text: '' });

  const pool = useMemo(() => {
    return category === 'All'
      ? truthPrompts
      : truthPrompts.filter((t) => t.category === category);
  }, [truthPrompts, category]);

  const unaskedPool = useMemo(() => pool.filter((t) => !t.is_used), [pool]);

  const currentCard = useMemo(() => {
    if (activeId) {
      const found = pool.find((t) => t.id === activeId);
      if (found) return found;
    }
    return unaskedPool[0] || pool[0] || null;
  }, [pool, unaskedPool, activeId]);

  const handleDrawNext = () => {
    const candidates = unaskedPool.length > 0 ? unaskedPool : pool;
    if (!candidates.length) return;
    const different =
      candidates.length > 1
        ? candidates.filter((t) => t.id !== currentCard?.id)
        : candidates;
    const pick = different[Math.floor(Math.random() * different.length)];
    setActiveId(pick.id);
    setRevealed(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newPrompt.question_text.trim()) return;
    await addTruthPrompt(newPrompt);
    setNewPrompt({ category: 'Playful', question_text: '' });
    setShowAdd(false);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2.5">
          <BackButton onClick={onBack} />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-theme-primary">
              Truths &amp; Games
            </h1>
            <p className="text-xs font-medium text-theme-secondary">
              {unaskedPool.length} of {pool.length} prompts unasked
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="our-glass-pill text-theme-primary inline-flex items-center gap-1 rounded-2xl px-3.5 py-2 text-xs font-bold shrink-0"
        >
          <Plus className="h-4 w-4" />
          Prompt
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {['All', ...TRUTH_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategory(cat);
              setActiveId(null);
            }}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              category === cat
                ? 'our-glass-pill-active'
                : 'our-glass-pill text-theme-secondary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Interactive Prompt Card */}
      {currentCard ? (
        <div className="space-y-4">
          <div
            onClick={() => setRevealed((r) => !r)}
            className="our-glass-aurora-card relative flex min-h-[260px] flex-col justify-between overflow-hidden p-6 text-white cursor-pointer transition active:scale-[0.99]"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -left-10 -bottom-12 h-36 w-36 rounded-full bg-white/10" />

            <div className="relative flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-xs">
                {currentCard.category?.startsWith('Spicy') ? (
                  <Flame className="h-3.5 w-3.5 text-amber-300" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {currentCard.category}
              </span>
              {currentCard.is_used && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/25 px-2.5 py-1 text-[11px] font-bold text-white">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Answered
                </span>
              )}
            </div>

            <div className="relative my-6 text-center">
              {revealed ? (
                <p className="text-xl font-bold leading-snug tracking-tight">
                  {currentCard.question_text}
                </p>
              ) : (
                <p className="text-base font-semibold text-white/80">
                  Tap card to reveal prompt
                </p>
              )}
            </div>

            <div className="relative text-center text-[11px] font-medium text-white/80">
              {currentCard.category === 'Spicy Dare'
                ? 'Dare Challenge — complete it or confess!'
                : `Tap card to ${revealed ? 'hide' : 'reveal'} • No repeats when marked answered`}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => toggleTruthUsed(currentCard.id)}
              className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold transition ${
                currentCard.is_used
                  ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-500'
                  : 'our-glass-pill text-theme-primary'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {currentCard.is_used ? 'Answered ✓' : 'Mark Answered'}
            </button>

            <button
              type="button"
              onClick={handleDrawNext}
              className="our-glass-button flex items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold"
            >
              <Shuffle className="h-4 w-4" />
              Next Prompt
            </button>
          </div>

          <button
            type="button"
            onClick={() => resetTruths(category)}
            className="flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-semibold text-theme-secondary hover:text-theme-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset {category === 'All' ? 'All Prompts' : `${category} Deck`}
          </button>
        </div>
      ) : (
        <div className="our-card p-8 text-center">
          <p className="text-sm font-semibold text-theme-secondary">
            No prompts in this category yet.
          </p>
        </div>
      )}

      {/* Add Prompt Modal */}
      {showAdd && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-md p-4"
            onClick={() => setShowAdd(false)}
          >
          <form
            onSubmit={handleAddSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm our-glass-modal p-5 space-y-3.5 animate-fade-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-theme-primary">Add Your Own Prompt</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="our-glass-pill text-theme-secondary rounded-full p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TRUTH_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNewPrompt((p) => ({ ...p, category: cat }))}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    newPrompt.category === cat
                      ? 'our-glass-pill-active'
                      : 'our-glass-pill text-theme-secondary'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <textarea
              required
              rows={3}
              value={newPrompt.question_text}
              onChange={(e) => setNewPrompt((p) => ({ ...p, question_text: e.target.value }))}
              placeholder="Write a playful, deep, or flirty question..."
              className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
            />

            <button
              type="submit"
              className="our-glass-button w-full rounded-2xl py-3 text-sm font-bold"
            >
              Add to Deck
            </button>
          </form>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}
