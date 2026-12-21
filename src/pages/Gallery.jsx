import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Heart,
  ImagePlus,
  Trash2,
  X,
  Upload,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { useSpace } from '../context/SpaceContext';
import { compressImage } from '../lib/compressImage';
import BackButton from '../components/BackButton';
import ModalPortal from '../components/ModalPortal';

export default function Gallery({ onBack }) {
  const {
    isSupabaseConfigured,
    galleryPhotos,
    profiles,
    uploadPhoto,
    toggleFavoritePhoto,
    deletePhoto,
    refreshSpace,
    syncing,
    showToast,
  } = useSpace();
  const fileInputRef = useRef(null);

  useEffect(() => {
    refreshSpace();
  }, [refreshSpace]);

  const [filter, setFilter] = useState('all'); // 'all' | 'favorites'
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [draftUpload, setDraftUpload] = useState(null);
  const [uploading, setUploading] = useState(false);

  const filteredPhotos = useMemo(() => {
    if (filter === 'favorites') return galleryPhotos.filter((p) => p.is_favorite);
    return galleryPhotos;
  }, [galleryPhotos, filter]);

  const getUploaderName = (id) =>
    profiles.find((p) => p.id === id)?.display_name || 'Us';

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, { maxWidth: 1200, quality: 0.8 });
      if (compressed?.blob) {
        setDraftUpload({
          file,
          blob: compressed.blob,
          ext: compressed.ext,
          previewUrl: compressed.dataUrl,
          sizeKB: compressed.sizeKB,
          caption: '',
        });
      } else {
        throw new Error('Blob generation returned null');
      }
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        setDraftUpload({
          file,
          blob: file,
          ext: file.name?.split('.').pop()?.toLowerCase() || 'jpg',
          previewUrl: reader.result,
          sizeKB: Math.round(file.size / 1024),
          caption: '',
        });
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleConfirmUpload = async (e) => {
    e.preventDefault();
    if (!draftUpload?.blob && !draftUpload?.file) return;
    setUploading(true);
    try {
      const saved = await uploadPhoto(
        draftUpload.blob
          ? {
              blob: draftUpload.blob,
              dataUrl: draftUpload.previewUrl,
              ext: draftUpload.ext,
            }
          : draftUpload.file,
        draftUpload.caption
      );
      if (saved) {
        setDraftUpload(null);
      }
    } catch (err) {
      console.error('Upload error:', err);
      showToast('Failed to save photo — please try again');
    } finally {
      setUploading(false);
    }
  };

  const activeLightboxPhoto = useMemo(
    () => galleryPhotos.find((p) => p.id === selectedPhoto?.id) || selectedPhoto,
    [galleryPhotos, selectedPhoto]
  );

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2.5">
          <BackButton onClick={onBack} />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-theme-primary">
              Our Gallery
            </h1>
            <p className="flex items-center gap-1.5 text-xs font-medium text-theme-secondary">
              <span
                className={`h-2 w-2 rounded-full ${
                  isSupabaseConfigured ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {isSupabaseConfigured ? 'Shared cloud vault • synced' : 'Local preview mode only'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={refreshSpace}
            aria-label="Sync shared gallery"
            title="Sync shared gallery"
            className="our-glass-pill text-theme-primary flex h-10 w-10 items-center justify-center rounded-2xl transition active:scale-95"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="our-glass-button inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold shrink-0"
          >
            <ImagePlus className="h-4 w-4" />
            Add Photo
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {!isSupabaseConfigured && (
        <div className="rounded-2xl border border-amber-400/40 bg-amber-500/12 px-4 py-3 text-xs font-medium text-amber-700 dark:text-amber-300">
          This build is running in <strong>Local Preview Mode</strong> (missing{' '}
          <code>VITE_SUPABASE_URL</code> / <code>VITE_SUPABASE_ANON_KEY</code> at build time), so
          photos only stay on this device. Add those env vars in Render and redeploy with cache
          cleared.
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: `All (${galleryPhotos.length})` },
          {
            id: 'favorites',
            label: `Favorites (${galleryPhotos.filter((p) => p.is_favorite).length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              filter === tab.id
                ? 'our-glass-pill-active'
                : 'our-glass-pill text-theme-secondary hover:text-theme-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Photo Grid or Empty State */}
      {filteredPhotos.length === 0 ? (
        <div className="our-card flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-3xl border border-amber-400/25 bg-amber-500/14 text-amber-500">
            <Camera className="h-7 w-7" />
          </div>
          <h2 className="text-base font-bold text-theme-primary">
            {filter === 'favorites' ? 'No favorites yet' : 'Your shared vault is ready'}
          </h2>
          <p className="mt-1 max-w-xs text-xs font-medium text-theme-secondary">
            {filter === 'favorites'
              ? 'Tap the heart on any photo to pin it here.'
              : 'Drop in selfies, date photos, or whiteboard doodles you save together.'}
          </p>
          {filter === 'all' && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="our-glass-soft-btn mt-5 inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold"
            >
              <Upload className="h-4 w-4" />
              Upload First Picture
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 items-start">
          {filteredPhotos.map((photo) => (
            <div
              key={photo.id}
              onClick={() => setSelectedPhoto(photo)}
              className="our-card group relative overflow-hidden cursor-pointer transition active:scale-[0.98]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-200/40">
                <img
                  src={photo.image_url}
                  alt={photo.caption || 'Shared memory'}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <button
                type="button"
                aria-label="Toggle favorite"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavoritePhoto(photo.id);
                }}
                className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 backdrop-blur-md shadow-xs transition active:scale-90"
              >
                <Heart
                  className={`h-4 w-4 ${
                    photo.is_favorite ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
                  }`}
                />
              </button>

              <div className="px-3 py-2.5">
                {photo.caption ? (
                  <p className="line-clamp-2 text-xs font-semibold text-theme-primary">
                    {photo.caption}
                  </p>
                ) : null}
                <p className="text-[10px] font-medium text-theme-secondary">
                  by {getUploaderName(photo.uploaded_by)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Preview & Caption Modal */}
      {draftUpload && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-md p-4"
            onClick={() => !uploading && setDraftUpload(null)}
          >
            <form
              onSubmit={handleConfirmUpload}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm our-glass-modal p-5 space-y-4 animate-fade-up max-h-[88dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-theme-primary">Add to Our Gallery</h3>
                <button
                  type="button"
                  onClick={() => !uploading && setDraftUpload(null)}
                  className="our-glass-pill text-theme-secondary rounded-full p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-black/10 border border-white/20">
                <img
                  src={draftUpload.previewUrl}
                  alt="Upload preview"
                  className="max-h-64 w-full object-contain"
                />
                <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full border border-white/30 bg-slate-900/70 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                  <CheckCircle2 className="h-3 w-3 text-emerald-300" />
                  Ready ~{draftUpload.sizeKB} KB
                </span>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-theme-secondary">
                  Caption (optional)
                </label>
                <input
                  type="text"
                  value={draftUpload.caption}
                  onChange={(e) =>
                    setDraftUpload((prev) => ({ ...prev, caption: e.target.value }))
                  }
                  placeholder="Write a memory or note..."
                  className="our-glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="our-glass-button flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold disabled:opacity-60"
              >
                {uploading ? 'Uploading...' : 'Save to Vault'}
              </button>
            </form>
          </div>
        </ModalPortal>
      )}

      {/* Fullscreen Lightbox Modal */}
      {activeLightboxPhoto && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 flex flex-col justify-between bg-slate-950/92 p-4 backdrop-blur-md"
            onClick={() => setSelectedPhoto(null)}
          >
            <div className="mx-auto flex w-full max-w-md items-center justify-between pt-2">
              <div className="text-white">
                <p className="text-xs font-bold">
                  Added by {getUploaderName(activeLightboxPhoto.uploaded_by)}
                </p>
                <p className="text-[11px] text-slate-400">
                  {new Date(activeLightboxPhoto.created_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="mx-auto my-auto flex max-h-[70dvh] w-full max-w-md items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={activeLightboxPhoto.image_url}
                alt={activeLightboxPhoto.caption || 'Gallery preview'}
                className="max-h-[70dvh] w-auto rounded-3xl object-contain shadow-2xl"
              />
            </div>

            <div
              className="mx-auto w-full max-w-md rounded-3xl border border-white/15 bg-white/10 p-4 text-white backdrop-blur-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {activeLightboxPhoto.caption && (
                <p className="mb-3 text-sm font-medium text-white/95">
                  {activeLightboxPhoto.caption}
                </p>
              )}
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleFavoritePhoto(activeLightboxPhoto.id)}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition ${
                    activeLightboxPhoto.is_favorite
                      ? 'bg-rose-500 text-white'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${activeLightboxPhoto.is_favorite ? 'fill-white' : ''}`}
                  />
                  {activeLightboxPhoto.is_favorite ? 'Favorited' : 'Favorite'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    deletePhoto(activeLightboxPhoto.id);
                    setSelectedPhoto(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-500/20 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/35"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
