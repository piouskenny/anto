import React from 'react';
import { ChevronRight } from 'lucide-react';

const TONE_CLASSES = {
  amber: 'bg-amber-500/14 text-amber-600 dark:text-amber-300 border-amber-400/25',
  violet: 'bg-violet-500/14 text-violet-600 dark:text-violet-300 border-violet-400/25',
  rose: 'bg-rose-500/14 text-rose-600 dark:text-rose-300 border-rose-400/25',
  emerald: 'bg-emerald-500/14 text-emerald-600 dark:text-emerald-300 border-emerald-400/25',
  indigo: 'bg-indigo-500/14 text-indigo-600 dark:text-indigo-300 border-indigo-400/25',
  blue: 'bg-blue-500/14 text-blue-600 dark:text-blue-300 border-blue-400/25',
};

export default function FeatureCard({
  icon: Icon,
  title,
  subtitle,
  badge,
  tone = 'indigo',
  onClick,
}) {
  const toneCls = TONE_CLASSES[tone] || TONE_CLASSES.indigo;

  return (
    <button
      type="button"
      onClick={onClick}
      className="our-card-interactive flex w-full items-center justify-between gap-3.5 p-4 text-left"
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border backdrop-blur-md ${toneCls}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-[16px] font-semibold text-theme-primary">{title}</h3>
          <p className="truncate text-xs font-medium text-theme-secondary">{subtitle}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {badge !== undefined && badge !== null && (
          <span className="our-glass-pill text-theme-primary rounded-full px-2.5 py-0.5 text-xs font-bold">
            {badge}
          </span>
        )}
        <ChevronRight className="h-4 w-4 text-theme-muted" />
      </div>
    </button>
  );
}
