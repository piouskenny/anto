import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { createInitialLocalState, PROFILE_IDS } from '../lib/seedData';
import { compressImage } from '../lib/compressImage';
import { buildSpotifySearchUrl, getLocalTodayISO, normalizeSpotifyTrackUrl } from '../lib/spotify';
import {
  getExistingPushSubscription,
  isPushSupported,
  sendPartnerPush,
  subscribeToPush,
  unsubscribeFromPush,
} from '../lib/pushNotifications';

const STORAGE_KEY = 'our_space_data_v1';
const SESSION_KEY = 'our_space_session_v1';

const SpaceContext = createContext(null);

function loadLocalData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createInitialLocalState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    const defaults = createInitialLocalState();
    const profiles = (parsed.profiles || defaults.profiles).map((p) =>
      p.id === PROFILE_IDS.kehinde && p.display_name === 'Kehinde'
        ? { ...p, display_name: 'Ayomi', email: 'ayomi@ourspace.local' }
        : p
    );
    return {
      ...defaults,
      ...parsed,
      profiles,
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return createInitialLocalState();
  }
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) {
      return {
        isUnlocked: true,
        role: 'anthonia',
        requirePasscode: false,
        theme: 'light',
        themeSetByUser: false,
      };
    }
    const parsed = JSON.parse(raw);
    const requirePasscode = Boolean(parsed.requirePasscode);
    const themeSetByUser = Boolean(parsed.themeSetByUser);
    return {
      isUnlocked: requirePasscode ? Boolean(parsed.isUnlocked) : true,
      role: parsed.role === 'kehinde' ? 'kehinde' : 'anthonia',
      requirePasscode,
      theme: themeSetByUser && parsed.theme === 'dark' ? 'dark' : 'light',
      themeSetByUser,
    };
  } catch {
    return {
      isUnlocked: true,
      role: 'anthonia',
      requirePasscode: false,
      theme: 'light',
      themeSetByUser: false,
    };
  }
}

export function SpaceProvider({ children }) {
  const [data, setData] = useState(loadLocalData);
  const [session, setSession] = useState(loadSession);
  const [showSplash, setShowSplash] = useState(true);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState(null);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 2800);
  }, []);

  // Persist local cache whenever state updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in local mode
    }
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore
    }
    const theme = session.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#070910' : '#FCF9F7');
    }
  }, [session]);

  useEffect(() => {
    getExistingPushSubscription().then((sub) => {
      setPushEnabled(Boolean(sub));
    });
  }, []);

  const fetchSupabaseAll = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    try {
      const [
        profilesRes,
        songsRes,
        photosRes,
        lettersRes,
        wishlistRes,
        truthsRes,
        wbRes,
        settingsRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('songs').select('*').order('created_at', { ascending: false }),
        supabase.from('gallery_photos').select('*').order('created_at', { ascending: false }),
        supabase.from('letters').select('*').order('created_at', { ascending: false }),
        supabase.from('wishlist_items').select('*').order('created_at', { ascending: false }),
        supabase.from('truth_prompts').select('*').order('created_at', { ascending: true }),
        supabase.from('whiteboard_state').select('*').eq('id', 1).maybeSingle(),
        supabase.from('space_settings').select('*').eq('id', 1).maybeSingle(),
      ]);

      const defaults = createInitialLocalState();

      // Seed truth_prompts if Supabase table is empty
      let truths = truthsRes.data || [];
      if (!truthsRes.error && truths.length === 0) {
        const seedRows = defaults.truth_prompts.map(({ category, question_text, is_used }) => ({
          category,
          question_text,
          is_used,
        }));
        const inserted = await supabase.from('truth_prompts').insert(seedRows).select('*');
        if (inserted.data) truths = inserted.data;
      }

      setData((prev) => ({
        profiles: profilesRes.data?.length ? profilesRes.data : prev.profiles,
        songs: songsRes.data || prev.songs,
        gallery_photos: photosRes.data || prev.gallery_photos,
        letters: lettersRes.data || prev.letters,
        wishlist_items: wishlistRes.data || prev.wishlist_items,
        truth_prompts: truths.length ? truths : prev.truth_prompts,
        whiteboard_state: wbRes.data || prev.whiteboard_state,
        settings: settingsRes.data
          ? { ...prev.settings, ...settingsRes.data }
          : prev.settings,
      }));
    } catch (err) {
      console.error('Supabase sync fallback:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSupabaseAll();

    if (!isSupabaseConfigured || !supabase) return undefined;

    const channel = supabase
      .channel('our-space-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, fetchSupabaseAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'whiteboard_state' }, (payload) => {
        if (payload.new) {
          setData((prev) => ({ ...prev, whiteboard_state: payload.new }));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'songs' }, fetchSupabaseAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery_photos' }, fetchSupabaseAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'letters' }, fetchSupabaseAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wishlist_items' }, fetchSupabaseAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'truth_prompts' }, fetchSupabaseAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'space_settings' }, fetchSupabaseAll)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchSupabaseAll]);

  // Re-sync automatically when returning to the app on mobile or periodically
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        fetchSupabaseAll();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    const poll = setInterval(fetchSupabaseAll, 15000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      clearInterval(poll);
    };
  }, [fetchSupabaseAll]);

  const refreshSpace = useCallback(async () => {
    setSyncing(true);
    try {
      await fetchSupabaseAll();
    } finally {
      setSyncing(false);
    }
  }, [fetchSupabaseAll]);

  const activeUser = useMemo(() => {
    const id = PROFILE_IDS[session.role];
    return (
      data.profiles.find((p) => p.id === id) ||
      data.profiles.find((p) => p.display_name.toLowerCase() === session.role) ||
      data.profiles[0]
    );
  }, [data.profiles, session.role]);

  const partnerUser = useMemo(() => {
    const partnerRole = session.role === 'anthonia' ? 'kehinde' : 'anthonia';
    const id = PROFILE_IDS[partnerRole];
    return (
      data.profiles.find((p) => p.id === id) ||
      data.profiles.find((p) => p.display_name.toLowerCase() === partnerRole) ||
      data.profiles[1]
    );
  }, [data.profiles, session.role]);

  const unlockSpace = useCallback(
    (passcode, role) => {
      const expected = data.settings?.passcode || import.meta.env.VITE_SPACE_PASSCODE || '2563';
      if (passcode.trim() !== expected) {
        return false;
      }
      setSession((prev) => ({
        ...prev,
        isUnlocked: true,
        role: role || prev.role,
      }));
      return true;
    },
    [data.settings?.passcode]
  );

  const switchRole = useCallback(
    (role) => {
      setSession((prev) => ({ ...prev, role }));
      showToast(`Switched view to ${role === 'anthonia' ? 'Anthonia' : 'Ayomi'}`);
    },
    [showToast]
  );

  const toggleTheme = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
      themeSetByUser: true,
    }));
  }, []);

  const setRequirePasscode = useCallback(
    (enabled) => {
      setSession((prev) => ({
        ...prev,
        requirePasscode: enabled,
        isUnlocked: true,
      }));
      showToast(enabled ? 'Passcode lock enabled' : 'Passcode lock turned off');
    },
    [showToast]
  );

  const lockSpace = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      requirePasscode: true,
      isUnlocked: false,
    }));
  }, []);

  const enablePushNotifications = useCallback(async () => {
    if (!activeUser?.id) return;
    setPushLoading(true);
    try {
      await subscribeToPush(activeUser.id);
      setPushEnabled(true);
      showToast('Phone notifications enabled!');
    } catch (err) {
      showToast(err?.message || 'Could not enable notifications on this device');
    } finally {
      setPushLoading(false);
    }
  }, [activeUser?.id, showToast]);

  const disablePushNotifications = useCallback(async () => {
    setPushLoading(true);
    try {
      await unsubscribeFromPush();
      setPushEnabled(false);
      showToast('Phone notifications turned off');
    } finally {
      setPushLoading(false);
    }
  }, [showToast]);

  const updateMood = useCallback(
    async (mood) => {
      if (!activeUser) return;
      const updatedAt = new Date().toISOString();

      setData((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === activeUser.id ? { ...p, current_mood: mood, updated_at: updatedAt } : p
        ),
      }));
      showToast(`Mood updated to "${mood}"`);

      if (isSupabaseConfigured && supabase) {
        await supabase
          .from('profiles')
          .update({ current_mood: mood, updated_at: updatedAt })
          .eq('id', activeUser.id);
      }

      if (partnerUser?.id) {
        sendPartnerPush({
          recipientId: partnerUser.id,
          title: `${activeUser.display_name} updated their mood`,
          body: mood,
          url: '/?tab=home',
        });
      }
    },
    [activeUser, partnerUser?.id, showToast]
  );

  const updateSettings = useCallback(
    async (patch) => {
      const updatedAt = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch, updated_at: updatedAt },
      }));
      showToast('Space settings saved');

      if (isSupabaseConfigured && supabase) {
        const dbPatch = {};
        if (patch.passcode !== undefined) dbPatch.passcode = patch.passcode;
        if (Object.keys(dbPatch).length > 0) {
          dbPatch.updated_at = updatedAt;
          await supabase.from('space_settings').upsert({ id: 1, ...dbPatch });
        }
      }
    },
    [showToast]
  );

  const addSong = useCallback(
    async ({ title, artist, spotify_url, cover_url, note, vibe_tag, setAsToday }) => {
      const cleanTitle = title.trim();
      const cleanArtist = artist.trim();
      const cleanUrl = spotify_url?.trim()
        ? normalizeSpotifyTrackUrl(spotify_url)
        : buildSpotifySearchUrl(cleanTitle, cleanArtist);
      const today = getLocalTodayISO();
      const newSong = {
        id: crypto.randomUUID ? crypto.randomUUID() : `song-${Date.now()}`,
        title: cleanTitle,
        artist: cleanArtist,
        spotify_url: cleanUrl,
        cover_url: cover_url?.trim() || '',
        note: note?.trim() || '',
        vibe_tag: vibe_tag || 'Love',
        featured_date: setAsToday ? today : null,
        added_by: activeUser?.id || null,
        created_at: new Date().toISOString(),
      };

      setData((prev) => ({
        ...prev,
        songs: [newSong, ...prev.songs],
      }));
      showToast(setAsToday ? 'Set as Love Song of the Day!' : 'Track added to Music Lounge');

      if (isSupabaseConfigured && supabase) {
        const { id: _localId, ...payload } = newSong;
        const { data: inserted, error } = await supabase
          .from('songs')
          .insert(payload)
          .select('*')
          .single();
        if (error) {
          console.error('Supabase addSong error:', error);
          showToast('Saved locally — check Supabase songs table permissions');
        } else if (inserted) {
          setData((prev) => ({
            ...prev,
            songs: prev.songs.map((s) => (s.id === newSong.id ? inserted : s)),
          }));
        }
      }

      if (partnerUser?.id && activeUser?.display_name) {
        sendPartnerPush({
          recipientId: partnerUser.id,
          title: `${activeUser.display_name} suggested a song`,
          body: `${cleanTitle} — ${cleanArtist}`,
          url: '/?tab=music',
        });
      }
      return newSong;
    },
    [activeUser, partnerUser?.id, showToast]
  );

  const deleteSong = useCallback(
    async (songId) => {
      setData((prev) => ({
        ...prev,
        songs: prev.songs.filter((s) => s.id !== songId),
      }));
      showToast('Track removed');

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('songs').delete().eq('id', songId);
        if (error) {
          console.error('Supabase deleteSong error:', error);
          showToast('Could not sync song removal to Supabase');
        }
      }
    },
    [showToast]
  );

  const uploadPhoto = useCallback(
    async (fileOrPayload, caption = '') => {
      let imageUrl = '';
      let blobToUpload = null;
      let fileExt = 'jpg';

      if (typeof fileOrPayload === 'string') {
        imageUrl = fileOrPayload;
        const res = await fetch(fileOrPayload);
        blobToUpload = await res.blob();
        fileExt = 'png';
      } else if (fileOrPayload && fileOrPayload.blob && fileOrPayload.dataUrl) {
        imageUrl = fileOrPayload.dataUrl;
        blobToUpload = fileOrPayload.blob;
        fileExt = fileOrPayload.ext || 'jpg';
      } else if (fileOrPayload instanceof File || fileOrPayload instanceof Blob) {
        try {
          const compressed = await compressImage(fileOrPayload, { maxWidth: 1200, quality: 0.8 });
          if (compressed?.blob) {
            imageUrl = compressed.dataUrl;
            blobToUpload = compressed.blob;
            fileExt = compressed.ext;
          } else {
            blobToUpload = fileOrPayload;
            fileExt = fileOrPayload.name?.split('.').pop()?.toLowerCase() || 'jpg';
          }
        } catch {
          blobToUpload = fileOrPayload;
          fileExt = fileOrPayload.name?.split('.').pop()?.toLowerCase() || 'jpg';
        }
      }

      if (!blobToUpload) {
        showToast('Could not read photo — please try another image');
        return null;
      }

      let uploadedPublicUrl = '';
      if (isSupabaseConfigured && supabase) {
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('gallery')
          .upload(path, blobToUpload, {
            contentType: blobToUpload.type || 'image/jpeg',
            upsert: false,
          });

        if (uploadError) {
          console.error('Supabase storage upload error:', uploadError);
          showToast('Upload to shared storage failed — please try again');
          return null;
        }
        const { data: pub } = supabase.storage.from('gallery').getPublicUrl(path);
        if (pub?.publicUrl) {
          imageUrl = pub.publicUrl;
          uploadedPublicUrl = pub.publicUrl;
        }
      } else if (!imageUrl) {
        imageUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(blobToUpload);
        });
      }

      const newPhoto = {
        id: crypto.randomUUID ? crypto.randomUUID() : `photo-${Date.now()}`,
        image_url: imageUrl,
        caption: caption.trim(),
        uploaded_by: activeUser?.id || null,
        is_favorite: false,
        created_at: new Date().toISOString(),
      };

      setData((prev) => ({
        ...prev,
        gallery_photos: [newPhoto, ...prev.gallery_photos],
      }));

      if (isSupabaseConfigured && supabase) {
        const { id: _localId, ...payload } = newPhoto;
        const { data: inserted, error: insertError } = await supabase
          .from('gallery_photos')
          .insert(payload)
          .select('*')
          .single();
        if (insertError) {
          console.error('Supabase gallery_photos insert error:', insertError);
          showToast('Could not save photo to shared gallery');
          setData((prev) => ({
            ...prev,
            gallery_photos: prev.gallery_photos.filter((p) => p.id !== newPhoto.id),
          }));
          return null;
        }
        if (inserted) {
          setData((prev) => ({
            ...prev,
            gallery_photos: prev.gallery_photos.map((p) => (p.id === newPhoto.id ? inserted : p)),
          }));
          showToast(uploadedPublicUrl ? 'Shared to Our Gallery!' : 'Saved to Our Gallery');
        }
      } else {
        showToast('Saved to Our Gallery');
      }

      if (partnerUser?.id && activeUser?.display_name) {
        sendPartnerPush({
          recipientId: partnerUser.id,
          title: `${activeUser.display_name} added a photo`,
          body: caption.trim() || 'Open Our Gallery to see it',
          url: '/?tab=gallery',
        });
      }
      return newPhoto;
    },
    [activeUser, partnerUser?.id, showToast]
  );

  const toggleFavoritePhoto = useCallback(
    async (photoId) => {
      let nextFav = false;
      setData((prev) => ({
        ...prev,
        gallery_photos: prev.gallery_photos.map((p) => {
          if (p.id === photoId) {
            nextFav = !p.is_favorite;
            return { ...p, is_favorite: nextFav };
          }
          return p;
        }),
      }));

      if (isSupabaseConfigured && supabase) {
        await supabase.from('gallery_photos').update({ is_favorite: nextFav }).eq('id', photoId);
      }
    },
    []
  );

  const deletePhoto = useCallback(
    async (photoId) => {
      const target = data.gallery_photos.find((p) => p.id === photoId);
      setData((prev) => ({
        ...prev,
        gallery_photos: prev.gallery_photos.filter((p) => p.id !== photoId),
      }));
      showToast('Photo removed from vault');

      if (isSupabaseConfigured && supabase) {
        await supabase.from('gallery_photos').delete().eq('id', photoId);
        const marker = '/storage/v1/object/public/gallery/';
        if (target?.image_url?.includes(marker)) {
          const storagePath = decodeURIComponent(target.image_url.split(marker)[1].split('?')[0]);
          if (storagePath) {
            await supabase.storage.from('gallery').remove([storagePath]);
          }
        }
      }
    },
    [data.gallery_photos, showToast]
  );

  const addLetter = useCallback(
    async ({ title, body, unlock_date }) => {
      const newLetter = {
        id: crypto.randomUUID ? crypto.randomUUID() : `letter-${Date.now()}`,
        sender_id: activeUser?.id || null,
        title: title.trim(),
        body: body.trim(),
        unlock_date: unlock_date || null,
        created_at: new Date().toISOString(),
      };

      const unlockDisplay = unlock_date
        ? new Date(unlock_date).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          })
        : null;

      setData((prev) => ({
        ...prev,
        letters: [newLetter, ...prev.letters],
      }));
      showToast(unlockDisplay ? `Time-locked until ${unlockDisplay}` : 'Love letter sent!');

      if (isSupabaseConfigured && supabase) {
        const { id: _localId, ...payload } = newLetter;
        const { data: inserted } = await supabase.from('letters').insert(payload).select('*').single();
        if (inserted) {
          setData((prev) => ({
            ...prev,
            letters: prev.letters.map((l) => (l.id === newLetter.id ? inserted : l)),
          }));
        }
      }

      if (partnerUser?.id && activeUser?.display_name) {
        sendPartnerPush({
          recipientId: partnerUser.id,
          title: `${activeUser.display_name} sent you a letter`,
          body: unlockDisplay ? `Sealed until ${unlockDisplay}` : title.trim(),
          url: '/?tab=letters',
        });
      }
      return newLetter;
    },
    [activeUser, partnerUser?.id, showToast]
  );

  const deleteLetter = useCallback(
    async (letterId) => {
      setData((prev) => ({
        ...prev,
        letters: prev.letters.filter((l) => l.id !== letterId),
      }));
      showToast('Letter removed');

      if (isSupabaseConfigured && supabase) {
        await supabase.from('letters').delete().eq('id', letterId);
      }
    },
    [showToast]
  );

  const addWishlistItem = useCallback(
    async ({ title, note_or_link, category, user_id }) => {
      const newItem = {
        id: crypto.randomUUID ? crypto.randomUUID() : `wish-${Date.now()}`,
        user_id: user_id || activeUser?.id || null,
        title: title.trim(),
        note_or_link: note_or_link?.trim() || '',
        category: category || 'Gift Idea',
        is_claimed: false,
        created_at: new Date().toISOString(),
      };

      setData((prev) => ({
        ...prev,
        wishlist_items: [newItem, ...prev.wishlist_items],
      }));
      showToast('Added to wishlist');

      if (isSupabaseConfigured && supabase) {
        const { id: _localId, ...payload } = newItem;
        const { data: inserted } = await supabase
          .from('wishlist_items')
          .insert(payload)
          .select('*')
          .single();
        if (inserted) {
          setData((prev) => ({
            ...prev,
            wishlist_items: prev.wishlist_items.map((w) => (w.id === newItem.id ? inserted : w)),
          }));
        }
      }
    },
    [activeUser, showToast]
  );

  const toggleWishlistClaim = useCallback(
    async (itemId) => {
      let nextClaimed = false;
      setData((prev) => ({
        ...prev,
        wishlist_items: prev.wishlist_items.map((w) => {
          if (w.id === itemId) {
            nextClaimed = !w.is_claimed;
            return { ...w, is_claimed: nextClaimed };
          }
          return w;
        }),
      }));
      showToast(nextClaimed ? 'Quietly marked as claimed' : 'Unclaimed');

      if (isSupabaseConfigured && supabase) {
        await supabase
          .from('wishlist_items')
          .update({ is_claimed: nextClaimed })
          .eq('id', itemId);
      }
    },
    [showToast]
  );

  const deleteWishlistItem = useCallback(
    async (itemId) => {
      setData((prev) => ({
        ...prev,
        wishlist_items: prev.wishlist_items.filter((w) => w.id !== itemId),
      }));
      showToast('Item removed');

      if (isSupabaseConfigured && supabase) {
        await supabase.from('wishlist_items').delete().eq('id', itemId);
      }
    },
    [showToast]
  );

  const toggleTruthUsed = useCallback(async (promptId) => {
    let nextUsed = false;
    setData((prev) => ({
      ...prev,
      truth_prompts: prev.truth_prompts.map((t) => {
        if (t.id === promptId) {
          nextUsed = !t.is_used;
          return { ...t, is_used: nextUsed };
        }
        return t;
      }),
    }));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('truth_prompts').update({ is_used: nextUsed }).eq('id', promptId);
    }
  }, []);

  const resetTruths = useCallback(
    async (category = 'All') => {
      setData((prev) => ({
        ...prev,
        truth_prompts: prev.truth_prompts.map((t) =>
          category === 'All' || t.category === category ? { ...t, is_used: false } : t
        ),
      }));
      showToast('Deck reshuffled');

      if (isSupabaseConfigured && supabase) {
        let query = supabase.from('truth_prompts').update({ is_used: false });
        if (category !== 'All') query = query.eq('category', category);
        else query = query.neq('id', '00000000-0000-0000-0000-000000000000');
        await query;
      }
    },
    [showToast]
  );

  const addTruthPrompt = useCallback(
    async ({ category, question_text }) => {
      const newPrompt = {
        id: crypto.randomUUID ? crypto.randomUUID() : `tp-${Date.now()}`,
        category,
        question_text: question_text.trim(),
        is_used: false,
        created_at: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        truth_prompts: [newPrompt, ...prev.truth_prompts],
      }));
      showToast('Prompt added to deck');

      if (isSupabaseConfigured && supabase) {
        const { id: _localId, ...payload } = newPrompt;
        const { data: inserted } = await supabase
          .from('truth_prompts')
          .insert(payload)
          .select('*')
          .single();
        if (inserted) {
          setData((prev) => ({
            ...prev,
            truth_prompts: prev.truth_prompts.map((t) => (t.id === newPrompt.id ? inserted : t)),
          }));
        }
      }
    },
    [showToast]
  );

  const saveWhiteboard = useCallback(
    async (canvasDataUrl, silent = false) => {
      const updatedAt = new Date().toISOString();
      const nextState = {
        id: 1,
        canvas_data_url: canvasDataUrl,
        updated_by: activeUser?.id || null,
        updated_at: updatedAt,
      };
      setData((prev) => ({
        ...prev,
        whiteboard_state: nextState,
      }));
      if (!silent) showToast('Doodle synced!');

      if (isSupabaseConfigured && supabase) {
        await supabase.from('whiteboard_state').upsert(nextState);
      }
    },
    [activeUser, showToast]
  );

  const value = {
    isSupabaseConfigured,
    loading,
    syncing,
    refreshSpace,
    toast,
    showToast,
    showSplash,
    dismissSplash: () => setShowSplash(false),
    session,
    theme: session.theme || 'light',
    toggleTheme,
    setRequirePasscode,
    unlockSpace,
    switchRole,
    lockSpace,
    pushSupported: isPushSupported(),
    pushEnabled,
    pushLoading,
    enablePushNotifications,
    disablePushNotifications,
    activeUser,
    partnerUser,
    profiles: data.profiles,
    settings: data.settings,
    songs: data.songs,
    galleryPhotos: data.gallery_photos,
    letters: data.letters,
    wishlistItems: data.wishlist_items,
    truthPrompts: data.truth_prompts,
    whiteboardState: data.whiteboard_state,
    updateMood,
    updateSettings,
    addSong,
    deleteSong,
    uploadPhoto,
    toggleFavoritePhoto,
    deletePhoto,
    addLetter,
    deleteLetter,
    addWishlistItem,
    toggleWishlistClaim,
    deleteWishlistItem,
    toggleTruthUsed,
    resetTruths,
    addTruthPrompt,
    saveWhiteboard,
  };

  return <SpaceContext.Provider value={value}>{children}</SpaceContext.Provider>;
}

export function useSpace() {
  const ctx = useContext(SpaceContext);
  if (!ctx) throw new Error('useSpace must be used within SpaceProvider');
  return ctx;
}
