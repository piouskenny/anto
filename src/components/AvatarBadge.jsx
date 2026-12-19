import React from 'react';
import anthoniaPortrait from '../assets/anthonia-portrait.jpeg';

const SIZE_CLASSES = {
  xs: 'h-7 w-7 text-xs',
  sm: 'h-9 w-9 text-sm',
  md: 'h-12 w-12 text-base',
  lg: 'h-14 w-14 text-lg',
};

export default function AvatarBadge({ person = 'anthonia', size = 'md', className = '' }) {
  const isAnthonia = person === 'anthonia' || person?.toLowerCase?.() === 'anthonia';
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (isAnthonia) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-2xl border-2 border-white/90 bg-white/50 shadow-[0_8px_20px_rgba(37,99,235,0.16)] backdrop-blur-md ${sizeCls} ${className}`}
      >
        <img
          src={anthoniaPortrait}
          alt="Anthonia"
          className="h-full w-full object-cover object-[50%_14%]"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-2xl border-2 border-white/75 bg-gradient-to-br from-[#2563EB]/90 to-[#60A5FA]/85 font-extrabold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.5),0_8px_20px_rgba(37,99,235,0.2)] backdrop-blur-md ${sizeCls} ${className}`}
      aria-label="Kehinde"
    >
      K
    </div>
  );
}
