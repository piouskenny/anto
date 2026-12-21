export function extractSpotifyTrackId(input) {
  if (!input) return null;
  const trimmed = input.trim();

  const uriMatch = trimmed.match(/spotify:track:([a-zA-Z0-9]{22})/);
  if (uriMatch) return uriMatch[1];

  const urlMatch = trimmed.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?track\/([a-zA-Z0-9]{22})/);
  if (urlMatch) return urlMatch[1];

  return null;
}

export function normalizeSpotifyTrackUrl(input) {
  const id = extractSpotifyTrackId(input);
  if (id) return `https://open.spotify.com/track/${id}`;
  return input?.trim() || '';
}

export function buildSpotifySearchUrl(title, artist) {
  const query = encodeURIComponent(`${title || ''} ${artist || ''}`.trim());
  return `https://open.spotify.com/search/${query}`;
}

export function getLocalTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Picks today's Love Song of the Day:
 * 1. Any song explicitly pinned for today (`featured_date === today`)
 * 2. Otherwise rotates automatically each day across the shared library
 *    deterministically so both partners see the exact same daily song.
 */
export function pickSongOfTheDay(songs) {
  if (!songs || songs.length === 0) return null;
  const today = getLocalTodayISO();
  const pinnedToday = songs.find((s) => s.featured_date === today);
  if (pinnedToday) return pinnedToday;

  const ordered = [...songs].sort((a, b) => {
    const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
    const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
    if (ta !== tb) return ta - tb;
    return String(a.id).localeCompare(String(b.id));
  });

  const now = new Date();
  const localDayNumber = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  );
  return ordered[localDayNumber % ordered.length];
}

/**
 * Fetches track metadata & album thumbnail via Spotify's public oEmbed endpoint (no OAuth required).
 */
export async function fetchSpotifyOEmbed(spotifyUrl) {
  const normalized = normalizeSpotifyTrackUrl(spotifyUrl);
  if (!normalized.includes('open.spotify.com/')) return null;

  try {
    const res = await fetch(
      `https://open.spotify.com/oembed?url=${encodeURIComponent(normalized)}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    return {
      title: data.title || '',
      cover_url: data.thumbnail_url || '',
      spotify_url: normalized,
    };
  } catch {
    return null;
  }
}
