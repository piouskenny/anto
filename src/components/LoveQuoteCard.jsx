import React, { useState } from 'react';
import { Copy, Quote, RefreshCw, Heart } from 'lucide-react';
import { LOVE_QUOTES } from '../lib/seedData';
import { useSpace } from '../context/SpaceContext';

export default function LoveQuoteCard() {
  const { showToast } = useSpace();
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * LOVE_QUOTES.length)
  );

  const quote = LOVE_QUOTES[index] || LOVE_QUOTES[0];

  const handleNextQuote = () => {
    if (LOVE_QUOTES.length <= 1) return;
    let next = Math.floor(Math.random() * LOVE_QUOTES.length);
    if (next === index) {
      next = (index + 1) % LOVE_QUOTES.length;
    }
    setIndex(next);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`"${quote.text}" — ${quote.author}`);
      showToast('Love quote copied');
    } catch {
      showToast('Quote ready to share');
    }
  };

  return (
    <div className="our-card relative overflow-hidden p-5">
      {/* Warm rose & violet glass refraction */}
      <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-rose-400/18 blur-2xl" />
      <div className="pointer-events-none absolute -left-8 -bottom-10 h-28 w-28 rounded-full bg-indigo-400/18 blur-2xl" />

      <div className="relative flex items-center justify-between gap-2">
        <span className="our-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-500">
          <Quote className="h-3.5 w-3.5" />
          Love Quote
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            title="Copy quote"
            className="our-glass-pill text-theme-secondary hover:text-theme-primary flex h-8 w-8 items-center justify-center rounded-full transition active:scale-95"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleNextQuote}
            className="our-glass-soft-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New Quote
          </button>
        </div>
      </div>

      <div key={index} className="relative mt-4 animate-fade-up">
        <p className="text-[16px] font-semibold leading-relaxed text-theme-primary">
          &ldquo;{quote.text}&rdquo;
        </p>
        <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-rose-500">
          <Heart className="h-3 w-3 fill-rose-500" />
          <span>{quote.author}</span>
        </div>
      </div>
    </div>
  );
}
