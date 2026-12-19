import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function FeatureCard({ icon: Icon, title, subtitle, badge, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="our-card-interactive flex w-full items-center justify-between gap-3.5 p-4 text-left"
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="our-glass-soft-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-[16px] font-semibold text-[#1E293B]">{title}</h3>
          <p className="truncate text-xs font-medium text-[#64748B]">{subtitle}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {badge !== undefined && badge !== null && (
          <span className="our-glass-pill rounded-full px-2.5 py-0.5 text-xs font-bold text-[#2563EB]">
            {badge}
          </span>
        )}
        <ChevronRight className="h-4 w-4 text-slate-400" />
      </div>
    </button>
  );
}
