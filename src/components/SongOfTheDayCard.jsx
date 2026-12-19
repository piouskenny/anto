import React, { useEffect, useState } from 'react';
import { Disc3, ExternalLink, Shuffle, Music2 } from 'lucide-react';
import { fetchSpotifyOEmbed, buildSpotifySearchUrl } from '../lib/spotify';

export default function SongOfTheDayCard({ song, onShuffle, onOpenMusic }) {
  const [resolvedCover, setResolvedCover] = useState(song?.cover_url || '');

  useEffect(() => {
    let active = true;
    setResolvedCover(song?.cover_url || '');

    if (song && !song.cover_url && song.spotify_url) {
      fetchSpotifyOEmbed(song.spotify_url).then((meta) => {
        if (active && meta?.cover_url) {
          setResolvedCover(meta.cover_url);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [song]);

  if (!song) {
    return (
      <div className="our-card p-5">
        <p className="text-sm font-semibold text-[#64748B]">No songs yet — add your first track in Music.</p>
      </div>
    );
  }

  const playUrl = song.spotify_url || buildSpotifySearchUrl(song.title, song.artist);

  return (
    <div className="our-card relative overflow-hidden p-5">
      <div className="pointer-events-none absolute -right-10 -bottom-12 h-32 w-32 rounded-full bg-[#60A5FA]/20 blur-2xl" />

      <div className="relative mb-3 flex items-center justify-between">
        <span className="our-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
          <Music2 className="h-3.5 w-3.5" />
          Love Song of the Day
        </span>
        <span className="our-glass-pill rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#64748B]">
          {song.vibe_tag || 'Love'}
        </span>
      </div>

      <div className="relative flex items-center gap-4">
        <button
          type="button"
          onClick={onOpenMusic}
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/75 bg-gradient-to-br from-[#2563EB]/90 to-[#60A5FA]/85 shadow-lg shadow-blue-600/20"
        >
          {resolvedCover ? (
            <img
              src={resolvedCover}
              alt={`${song.title} cover`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white">
              <Disc3 className="h-9 w-9 animate-[spin_10s_linear_infinite]" />
            </div>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold text-[#1E293B]">{song.title}</h3>
          <p className="truncate text-sm font-medium text-[#64748B]">{song.artist}</p>
          {song.note && (
            <p className="mt-1.5 line-clamp-2 text-xs italic text-slate-600">
              &ldquo;{song.note}&rdquo;
            </p>
          )}
        </div>
      </div>

      <div className="relative mt-4 flex items-center gap-2.5">
        <a
          href={playUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="our-glass-button flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold"
        >
          Play on Spotify
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={onShuffle}
          className="our-glass-soft-btn inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold"
          title="Shuffle / Random Rec"
        >
          <Shuffle className="h-3.5 w-3.5" />
          Shuffle
        </button>
      </div>
    </div>
  );
}
