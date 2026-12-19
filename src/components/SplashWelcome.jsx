import React, { useEffect, useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';
import anthoniaPortrait from '../assets/anthonia-portrait.jpeg';

export default function SplashWelcome({ roleName = 'Anthonia', partnerName = 'Kehinde', onFinish }) {
  const [fading, setFading] = useState(false);

  const handleEnter = () => {
    setFading(true);
    setTimeout(onFinish, 380);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setFading(true);
      setTimeout(onFinish, 400);
    }, 2100);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      onClick={handleEnter}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#EDF4FF] via-[#DCEAFF] to-[#EAE6FF] px-6 transition-opacity duration-400 cursor-pointer ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Liquid Ambient Orbs */}
      <div className="pointer-events-none absolute -top-24 -left-20 h-80 w-80 rounded-full bg-[#60A5FA]/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-[#A78BFA]/30 blur-3xl" />

      <div className="relative w-full max-w-sm our-card p-5 text-center animate-fade-up">
        <div className="relative mx-auto mb-5 aspect-[4/5] w-full max-w-[260px] overflow-hidden rounded-[1.75rem] border-2 border-white/85 shadow-xl shadow-blue-600/15">
          <img
            src={anthoniaPortrait}
            alt="Anthonia illustrated portrait"
            className="h-full w-full object-cover object-top"
          />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-900/50 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-xl">
              <Sparkles className="h-3.5 w-3.5" />
              Our Space
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/50 bg-[#2563EB]/85 backdrop-blur-md shadow-sm">
              <Heart className="h-3.5 w-3.5 fill-white text-white" />
            </span>
          </div>
        </div>

        <h1 className="text-xl font-bold tracking-tight text-[#1E293B]">
          Hey {roleName} — your space with {partnerName}
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#64748B]">
          Just the two of us. Tap anywhere to enter.
        </p>

        <div className="mt-4 flex items-center justify-center gap-1.5">
          <span className="h-1.5 w-6 rounded-full bg-[#2563EB]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#60A5FA]/70" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#60A5FA]/45" />
        </div>
      </div>
    </div>
  );
}
