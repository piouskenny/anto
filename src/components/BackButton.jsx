import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function BackButton({ onClick, label = 'Go back' }) {
  if (!onClick) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="our-glass-pill text-theme-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl transition hover:scale-105 active:scale-95"
    >
      <ArrowLeft className="h-4 w-4" />
    </button>
  );
}
