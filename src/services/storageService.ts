import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../lib/firebase';

export type EvidenceCategory = 'voice' | 'image' | 'video' | 'doc';

export interface UploadedEvidenceResult {
  url: string;
  storageProvider: 'firebase_storage' | 'server_disk' | 'inline_data_url';
  storagePath?: string;
}

const STORAGE_UPLOAD_TIMEOUT_MS = 6500;
const MAX_INLINE_DATAURL_BYTES = 240 * 1024;

function sanitizeSegment(raw: string, fallback: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_{2,}/g, '_');
  return cleaned.slice(0, 64) || fallback;
}

function extensionFromMime(mimeType: string, category: EvidenceCategory): string {
  const m = mimeType.toLowerCase();
  if (m.includes('mp4') && category === 'voice') return 'm4a';
  if (m.includes('mp4')) return 'mp4';
  if (m.includes('mpeg') || m.includes('mp3')) return 'mp3';
  if (m.includes('ogg')) return 'ogg';
  if (m.includes('wav')) return 'wav';
  if (m.includes('webm')) return 'webm';
  if (m.includes('jpeg') || m.includes('jpg')) return 'jpg';
  if (m.includes('png')) return 'png';
  if (m.includes('webp')) return 'webp';
  if (m.includes('pdf')) return 'pdf';
  if (category === 'voice') return 'webm';
  if (category === 'image') return 'jpg';
  if (category === 'video') return 'mp4';
  return 'bin';
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Storage upload timed out')), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function uploadEvidenceBlob(
  blobOrFile: Blob,
  opts: {
    country?: string;
    category: EvidenceCategory;
    filename?: string;
    mimeType?: string;
    fallbackDataUrl?: string;
  }
): Promise<UploadedEvidenceResult> {
  const countryCode = sanitizeSegment((opts.country || 'UG').toUpperCase(), 'UG');
  const mimeType = (opts.mimeType || blobOrFile.type || 'application/octet-stream').split(';')[0];
  const ext = extensionFromMime(mimeType, opts.category);
  const safeBaseName = sanitizeSegment(
    opts.filename || `${opts.category}_${Date.now()}.${ext}`,
    `${opts.category}_${Date.now()}.${ext}`
  );
  const objectPath = `evidence/${countryCode}/${opts.category}/${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 8)}_${safeBaseName}`;

  if (typeof navigator === 'undefined' || navigator.onLine !== false) {
    // 1. Primary: Persistent Firebase Cloud Storage bucket (survives container restarts)
    try {
      const storageRef = ref(storage, objectPath);
      await withTimeout(
        uploadBytes(storageRef, blobOrFile, { contentType: mimeType }),
        STORAGE_UPLOAD_TIMEOUT_MS
      );
      const downloadUrl = await withTimeout(getDownloadURL(storageRef), STORAGE_UPLOAD_TIMEOUT_MS);
      if (downloadUrl) {
        return {
          url: downloadUrl,
          storageProvider: 'firebase_storage',
          storagePath: objectPath,
        };
      }
    } catch (firebaseErr) {
      console.info('Firebase Storage fallback active:', firebaseErr instanceof Error ? firebaseErr.message : firebaseErr);
    }

    // 2. Secondary for voice clips: Server upload endpoint (/api/audio/upload)
    if (opts.category === 'voice') {
      try {
        const base64Data = opts.fallbackDataUrl || (await blobToDataUrl(blobOrFile));
        const resp = await fetch('/api/audio/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ base64Data, mimeType }),
        });
        const data = await resp.json();
        if (resp.ok && data?.audioUrl) {
          return {
            url: data.audioUrl,
            storageProvider: 'server_disk',
          };
        }
      } catch {
        // Fall through to local inline / object URL
      }
    }
  }

  // 3. Offline / constrained fallback: inline data URL (if compact) or ephemeral Blob URL
  if (opts.fallbackDataUrl) {
    return {
      url: opts.fallbackDataUrl,
      storageProvider: 'inline_data_url',
    };
  }
  if (blobOrFile.size <= MAX_INLINE_DATAURL_BYTES) {
    try {
      const dataUrl = await blobToDataUrl(blobOrFile);
      return {
        url: dataUrl,
        storageProvider: 'inline_data_url',
      };
    } catch {
      // Ignore and use ObjectURL below
    }
  }
  return {
    url: URL.createObjectURL(blobOrFile),
    storageProvider: 'inline_data_url',
  };
}
