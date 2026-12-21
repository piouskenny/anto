import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  Image as ImageIcon,
  PenTool,
  Mail,
  Gift,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import { useSpace } from '../context/SpaceContext';
import { getLocalTodayISO, pickSongOfTheDay } from '../lib/spotify';
import AvatarBadge from '../components/AvatarBadge';
import LoveQuoteCard from '../components/LoveQuoteCard';
import MoodPill from '../components/MoodPill';
import SongOfTheDayCard from '../components/SongOfTheDayCard';
import FeatureCard from '../components/FeatureCard';

export default function Home({ onNavigate }) {
  const {
    activeUser,
    partnerUser,
    theme,
    toggleTheme,
    songs,
    galleryPhotos,
    letters,
    wishlistItems,
    truthPrompts,
  } = useSpace();

  const [todayKey, setTodayKey] = useState(getLocalTodayISO);

  useEffect(() => {
    const checkDay = () => {
      const next = getLocalTodayISO();
      setTodayKey((prev) => (prev === next ? prev : next));
    };
    const interval = setInterval(checkDay, 60000);
    window.addEventListener('focus', checkDay);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', checkDay);
    };
  }, []);

  const defaultSong = useMemo(() => {
    void todayKey;
    return pickSongOfTheDay(songs);
  }, [songs, todayKey]);

  const [featuredSongId, setFeaturedSongId] = useState(null);

  const displayedSong = useMemo(() => {
    if (!songs.length) return null;
    if (featuredSongId) {
      const found = songs.find((s) => s.id === featuredSongId);
      if (found) return found;
    }
    return defaultSong;
  }, [songs, featuredSongId, defaultSong]);

  const handleShuffleSong = () => {
    if (songs.length <= 1) return;
    const others = songs.filter((s) => s.id !== displayedSong?.id);
    const pick = others[Math.floor(Math.random() * others.length)];
    if (pick) setFeaturedSongId(pick.id);
  };

  const unreadOrUnlockedLetters = letters.length;
  const unclaimedGifts = wishlistItems.filter((item) => !item.is_claimed).length;
  const unusedTruths = truthPrompts.filter((t) => !t.is_used).length;

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <header className="flex items-start justify-between gap-3 pt-1">
        <div className="min-w-0">
          <div className="our-glass-pill mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-500">
            <Heart className="h-3 w-3 fill-rose-500" />
            <span>Our Space</span>
          </div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-tight text-theme-primary">
            Hey {activeUser?.display_name || 'Anthonia'}
          </h1>
          <p className="mt-0.5 text-sm font-medium text-theme-secondary">
            Your space with {partnerUser?.display_name || 'Ayomi'}
          </p>
        </div>

        <div className="mt-1 flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="our-glass-pill text-theme-primary flex h-10 w-10 items-center justify-center rounded-2xl transition hover:scale-105 active:scale-95"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          <AvatarBadge person="anthonia" size="lg" />
        </div>
      </header>

      {/* Mood Pill */}
      <MoodPill />

      {/* Random Love Quote */}
      <LoveQuoteCard />

      {/* Featured Song of the Day */}
      <SongOfTheDayCard
        song={displayedSong}
        onShuffle={handleShuffleSong}
        onOpenMusic={() => onNavigate('music')}
      />

      {/* Stacked Feature Cards */}
      <section className="space-y-3 pt-1">
        <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-theme-secondary">
          Explore Together
        </h2>

        <FeatureCard
          icon={ImageIcon}
          tone="amber"
          title="Our Gallery"
          subtitle="Upload & share our favorite pictures"
          badge={galleryPhotos.length > 0 ? galleryPhotos.length : null}
          onClick={() => onNavigate('gallery')}
        />

        <FeatureCard
          icon={PenTool}
          tone="violet"
          title="Whiteboard"
          subtitle="Draw something together"
          onClick={() => onNavigate('whiteboard')}
        />

        <FeatureCard
          icon={Mail}
          tone="rose"
          title="Love Letters"
          subtitle="Your messages to each other"
          badge={unreadOrUnlockedLetters > 0 ? unreadOrUnlockedLetters : null}
          onClick={() => onNavigate('letters')}
        />

        <FeatureCard
          icon={Gift}
          tone="emerald"
          title="Gift Ideas & Wishlist"
          subtitle="Never forget what they'd love"
          badge={unclaimedGifts > 0 ? `${unclaimedGifts} open` : null}
          onClick={() => onNavigate('wishlist')}
        />

        <FeatureCard
          icon={Sparkles}
          tone="blue"
          title="Truths & Games"
          subtitle="Playful, deep & late-night prompts"
          badge={unusedTruths > 0 ? `${unusedTruths} left` : null}
          onClick={() => onNavigate('truths')}
        />
      </section>
    </div>
  );
}
