// Compression des photos dans le navigateur avant envoi : 1400 px maximum, WebP (JPEG si le
// téléphone ne sait pas écrire le WebP), sous ~650 Ko pour tenir dans un document Firestore.

const LIMIT = 650_000;

async function decode(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

function encode(canvas, q) {
  const webp = canvas.toDataURL('image/webp', q);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', q);
}

export async function compressImage(file) {
  if (!file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) throw new Error('not-image');
  const src = await decode(file);
  const sw = src.width;
  const sh = src.height;
  let max = 1400;
  for (let round = 0; round < 4; round += 1) {
    const scale = Math.min(1, max / Math.max(sw, sh));
    const w = Math.round(sw * scale);
    const h = Math.round(sh * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(src, 0, 0, w, h);
    for (let q = 0.84; q >= 0.5; q -= 0.08) {
      const data = encode(canvas, q);
      if (data.length <= LIMIT) {
        src.close?.();
        return { data, w, h };
      }
    }
    max = Math.round(max * 0.8);
  }
  src.close?.();
  throw new Error('too-big');
}
