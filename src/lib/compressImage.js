/**
 * Compresses an image File/Blob on the client before storing or uploading.
 * Targets max dimension 1200px and JPEG/WebP quality 0.8 to preserve Supabase free storage.
 */
export async function compressImage(file, { maxWidth = 1200, quality = 0.8 } = {}) {
  const image = await loadImageFromFile(file);
  const scale = image.width > maxWidth ? maxWidth / image.width : 1;
  const targetWidth = Math.max(1, Math.round(image.width * scale));
  const targetHeight = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

  const mimeType = supportsWebP() ? 'image/webp' : 'image/jpeg';
  const ext = mimeType === 'image/webp' ? 'webp' : 'jpg';

  const blob = await new Promise((resolve) => {
    canvas.toBlob((result) => resolve(result), mimeType, quality);
  });

  const dataUrl = canvas.toDataURL(mimeType, quality);

  return {
    blob,
    dataUrl,
    width: targetWidth,
    height: targetHeight,
    mimeType,
    ext,
    sizeKB: blob ? Math.round(blob.size / 1024) : Math.round((dataUrl.length * 3) / 4 / 1024),
  };
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

function supportsWebP() {
  try {
    const canvas = document.createElement('canvas');
    return canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    return false;
  }
}
