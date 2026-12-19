import React from 'react';
import { Home, Image as ImageIcon, Music, LayoutGrid } from 'lucide-react';

const TABS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'gallery', label: 'Gallery', Icon: ImageIcon },
  { id: 'music', label: 'Music', Icon: Music },
  { id: 'more', label: 'More', Icon: LayoutGrid },
];

export default function BottomNav({ activeTab, onSelectTab }) {
  return (
    <div className="pointer-events-none fixed bottom-0 inset-x-0 z-40 px-4 pb-[max(0.9rem,env(safe-area-inset-bottom))]">
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto our-glass-dock mx-auto grid max-w-[428px] grid-cols-4 gap-1 rounded-[2.25rem] p-1.5"
      >
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`group flex flex-col items-center justify-center gap-0.5 rounded-[1.75rem] py-2 transition-all duration-200 focus:outline-none active:scale-95 ${
                isActive
                  ? 'bg-white/85 text-[#2563EB] shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_4px_14px_rgba(37,99,235,0.14)] border border-white/95'
                  : 'border border-transparent text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.35]' : 'stroke-[1.9]'}`} />
              <span
                className={`text-[10.5px] font-bold tracking-tight transition-colors ${
                  isActive ? 'text-[#2563EB]' : 'text-[#64748B]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
