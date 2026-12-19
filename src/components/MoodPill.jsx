import React, { useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { MOOD_OPTIONS } from '../lib/seedData';
import { useSpace } from '../context/SpaceContext';
import ModalPortal from './ModalPortal';

export default function MoodPill() {
  const { activeUser, partnerUser, updateMood } = useSpace();
  const [open, setOpen] = useState(false);

  const findEmoji = (label) =>
    MOOD_OPTIONS.find((m) => m.label === label)?.emoji || '💙';

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="our-glass-pill text-theme-primary inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition active:scale-95"
        >
          <span className="h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.65)]" />
          <span>You:</span>
          <span className="font-bold">
            {findEmoji(activeUser?.current_mood)} {activeUser?.current_mood || 'Thinking of you'}
          </span>
        </button>

        {partnerUser && (
          <div className="our-glass-pill text-theme-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold">
            <span className="text-theme-secondary">{partnerUser.display_name}:</span>
            <span>
              {findEmoji(partnerUser.current_mood)} {partnerUser.current_mood || 'Chilling'}
            </span>
          </div>
        )}
      </div>

      {open && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/45 backdrop-blur-md p-4"
            onClick={() => setOpen(false)}
          >
          <div
            className="w-full max-w-sm our-glass-modal p-5 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-rose-500" />
                <h3 className="text-base font-bold text-theme-primary">
                  Update your mood, {activeUser?.display_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="our-glass-pill text-theme-secondary rounded-full p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {MOOD_OPTIONS.map((option) => {
                const active = activeUser?.current_mood === option.label;
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => {
                      updateMood(option.label);
                      setOpen(false);
                    }}
                    className={`flex items-center justify-between rounded-2xl px-3.5 py-3 text-left text-xs font-semibold transition ${
                      active
                        ? 'our-glass-pill-active'
                        : 'our-glass-pill text-theme-primary'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{option.emoji}</span>
                      <span>{option.label}</span>
                    </span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
          </div>
        </ModalPortal>
      )}
    </>
  );
}
