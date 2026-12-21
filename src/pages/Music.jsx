import React, { useEffect, useMemo, useState } from 'react';
import {
  Disc3,
  ExternalLink,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { useSpace } from '../context/SpaceContext';
import { VIBE_TAGS } from '../lib/seedData';
import { buildSpotifySearchUrl, fetchSpotifyOEmbed, pickSongOfTheDay } from '../lib/spotify';
import BackButton from '../components/BackButton';
import ModalPortal from '../components/ModalPortal';

function SongThumbnail({ song }) {
  const [cover, setCover] = useState(song.cover_url || '');

  useEffect(() => {
    let active = true;
    setCover(song.cover_url || '');
    if (!song.cover_url && song.spotify_url) {
      fetchSpotifyOEmbed(song.spotify_url).then((meta) => {
        if (active && meta?.cover_url) setCover(meta.cover_url);
      });
    }
    return () => {
      active = false;
    };
  }, [song]);

  return (
    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/30 bg-gradient-to-br from-indigo-600 via-violet-500 to-rose-500 shadow-sm">
      {cover ? (
        <img src={cover} alt={song.title} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-white">
          <Disc3 className="h-6 w-6" />
        </div>
      )}
    </div>
  );
}

export default function Music({ onBack }) {
  const { songs, profiles, addSong, deleteSong, showToast } = useSpace();
  const [selectedVibe, setSelectedVibe] = useState('All');
  const [surpriseSong, setSurpriseSong] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [songToDelete, setSongToDelete] = useState(null);
  const [fetchingMeta, setFetchingMeta] = useState(false);

  const [form, setForm] = useState({
    spotify_url: '',
    title: '',
    artist: '',
    cover_url: '',
    note: '',
    vibe_tag: 'Love',
    setAsToday: false,
  });

  const filteredSongs = useMemo(() => {
    if (selectedVibe === 'All') return songs;
    return songs.filter((s) => s.vibe_tag === selectedVibe);
  }, [songs, selectedVibe]);

  const todaysSongId = useMemo(() => pickSongOfTheDay(songs)?.id, [songs]);

  const handleSurpriseMe = () => {
    const pool = filteredSongs.length > 0 ? filteredSongs : songs;
    if (!pool.length) return;
    const candidates = pool.length > 1 ? pool.filter((s) => s.id !== surpriseSong?.id) : pool;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setSurpriseSong(pick);
  };

  const handleAutoFill = async () => {
    if (!form.spotify_url.trim()) {
      showToast('Paste a Spotify link first');
      return;
    }
    setFetchingMeta(true);
    try {
      const meta = await fetchSpotifyOEmbed(form.spotify_url);
      if (meta) {
        setForm((prev) => ({
          ...prev,
          spotify_url: meta.spotify_url || prev.spotify_url,
          title: prev.title || meta.title || '',
          cover_url: meta.cover_url || prev.cover_url,
        }));
        showToast('Fetched Spotify cover & title!');
      } else {
        showToast('Could not auto-fill — type title & artist below');
      }
    } finally {
      setFetchingMeta(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.artist.trim()) {
      showToast('Please enter a song title and artist');
      return;
    }
    await addSong(form);
    setForm({
      spotify_url: '',
      title: '',
      artist: '',
      cover_url: '',
      note: '',
      vibe_tag: 'Love',
      setAsToday: false,
    });
    setShowAddModal(false);
  };

  const getAddedBy = (id) => profiles.find((p) => p.id === id)?.display_name || 'Us';

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2.5">
          <BackButton onClick={onBack} />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-theme-primary">
              Music Lounge
            </h1>
            <p className="text-xs font-medium text-theme-secondary">
              Shared Spotify tracks &amp; daily love songs
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="our-glass-button inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Track
        </button>
      </div>

      {/* Random Recommendation Generator */}
      <div className="our-card relative overflow-hidden p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Random Rec Generator
            </span>
            <h2 className="mt-0.5 text-base font-bold text-theme-primary">
              Pick a vibe &amp; spin a track
            </h2>
          </div>

          <button
            type="button"
            onClick={handleSurpriseMe}
            className="our-glass-soft-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Surprise Me
          </button>
        </div>

        {/* Vibe Pills */}
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {['All', ...VIBE_TAGS].map((vibe) => (
            <button
              key={vibe}
              type="button"
              onClick={() => setSelectedVibe(vibe)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedVibe === vibe
                  ? 'our-glass-pill-active'
                  : 'our-glass-pill text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {vibe}
            </button>
          ))}
        </div>

        {surpriseSong && (
          <div className="our-glass-pill mt-4 flex items-center justify-between gap-3 rounded-2xl p-3.5 animate-fade-up">
            <div className="flex min-w-0 items-center gap-3">
              <SongThumbnail song={surpriseSong} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-theme-primary">
                  {surpriseSong.title}
                </p>
                <p className="truncate text-xs font-medium text-theme-secondary">
                  {surpriseSong.artist} &bull; {surpriseSong.vibe_tag}
                </p>
                {surpriseSong.note && (
                  <p className="mt-0.5 truncate text-[11px] italic text-theme-secondary">
                    &ldquo;{surpriseSong.note}&rdquo;
                  </p>
                )}
              </div>
            </div>

            <a
              href={
                surpriseSong.spotify_url ||
                buildSpotifySearchUrl(surpriseSong.title, surpriseSong.artist)
              }
              target="_blank"
              rel="noopener noreferrer"
              className="our-glass-button inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold"
            >
              Open
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* Song Pool Archive */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-theme-secondary">
            Shared Library ({filteredSongs.length})
          </h2>
        </div>

        {filteredSongs.length === 0 ? (
          <div className="our-card p-8 text-center">
            <p className="text-sm font-semibold text-theme-secondary">
              No tracks in {selectedVibe === 'All' ? 'the library' : `${selectedVibe}`} yet.
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="our-glass-soft-btn mt-3 inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Track
            </button>
          </div>
        ) : (
          filteredSongs.map((song) => {
            const url = song.spotify_url || buildSpotifySearchUrl(song.title, song.artist);
            return (
              <div key={song.id} className="our-card flex items-center justify-between gap-3 p-3.5">
                <div className="flex min-w-0 items-center gap-3.5">
                  <SongThumbnail song={song} />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-theme-primary">{song.title}</h3>
                    <p className="truncate text-xs font-medium text-theme-secondary">
                      {song.artist}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="our-glass-pill text-theme-primary rounded-full px-2 py-0.5 text-[10px] font-bold">
                        {song.vibe_tag}
                      </span>
                      {song.id === todaysSongId && (
                        <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-500">
                          Today&apos;s Song
                        </span>
                      )}
                      <span className="text-[10px] font-medium text-theme-muted">
                        by {getAddedBy(song.added_by)}
                      </span>
                    </div>
                    {song.note && (
                      <p className="mt-1 line-clamp-1 text-xs italic text-theme-secondary">
                        &ldquo;{song.note}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="our-glass-soft-btn inline-flex items-center gap-1 rounded-2xl px-3 py-2 text-xs font-bold"
                  >
                    Spotify
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    aria-label={`Remove ${song.title}`}
                    onClick={() => setSongToDelete(song)}
                    className="our-glass-pill text-theme-secondary rounded-xl p-2 transition hover:text-rose-500 active:scale-95"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Confirm Remove Song Modal */}
      {songToDelete && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-md p-4"
            onClick={() => setSongToDelete(null)}
          >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm our-glass-modal p-5 space-y-4 animate-fade-up"
          >
            <div>
              <h3 className="text-base font-bold text-theme-primary">Remove track?</h3>
              <p className="mt-1 text-xs text-theme-secondary">
                Remove <span className="font-bold text-theme-primary">{songToDelete.title}</span> by{' '}
                {songToDelete.artist} from the shared playlist?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSongToDelete(null)}
                className="our-glass-pill text-theme-primary rounded-2xl py-2.5 text-xs font-bold"
              >
                Keep It
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteSong(songToDelete.id);
                  setSongToDelete(null);
                }}
                className="rounded-2xl border border-rose-300/60 bg-rose-500 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-rose-600"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
        </ModalPortal>
      )}

      {/* Add Track Modal */}
      {showAddModal && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-md p-4"
            onClick={() => setShowAddModal(false)}
          >
          <form
            onSubmit={handleAddSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm our-glass-modal p-5 space-y-3.5 animate-fade-up max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-theme-primary">Add Spotify Track</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="our-glass-pill text-theme-secondary rounded-full p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                Spotify Track Link (optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={form.spotify_url}
                  onChange={(e) => setForm((f) => ({ ...f, spotify_url: e.target.value }))}
                  placeholder="https://open.spotify.com/track/..."
                  className="our-glass-input min-w-0 flex-1 rounded-2xl px-3.5 py-2.5 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAutoFill}
                  disabled={fetchingMeta}
                  className="our-glass-soft-btn shrink-0 rounded-2xl px-3 py-2 text-xs font-bold"
                >
                  {fetchingMeta ? '...' : 'Auto-fill'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                  Song Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Best Part"
                  className="our-glass-input w-full rounded-2xl px-3 py-2.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                  Artist
                </label>
                <input
                  type="text"
                  required
                  value={form.artist}
                  onChange={(e) => setForm((f) => ({ ...f, artist: e.target.value }))}
                  placeholder="e.g. Daniel Caesar"
                  className="our-glass-input w-full rounded-2xl px-3 py-2.5 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                Vibe Tag
              </label>
              <div className="flex flex-wrap gap-1.5">
                {VIBE_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, vibe_tag: tag }))}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      form.vibe_tag === tag
                        ? 'our-glass-pill-active'
                        : 'our-glass-pill text-theme-secondary'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                Personal Note (optional)
              </label>
              <input
                type="text"
                value={form.note}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                placeholder="Reminded me of you today..."
                className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-xs"
              />
            </div>

            <label className="our-glass-pill text-theme-primary flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.setAsToday}
                onChange={(e) => setForm((f) => ({ ...f, setAsToday: e.target.checked }))}
                className="h-4 w-4 accent-indigo-600"
              />
              Feature as today&apos;s Love Song of the Day
            </label>

            <button
              type="submit"
              className="our-glass-button w-full rounded-2xl py-3 text-sm font-bold"
            >
              Drop into Shared Library
            </button>
          </form>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}
