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
