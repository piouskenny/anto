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
                  ? 'our-dock-tab-active'
                  : 'border border-transparent text-theme-secondary hover:text-theme-primary'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.35]' : 'stroke-[1.9]'}`} />
              <span className="text-[10.5px] font-bold tracking-tight">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
