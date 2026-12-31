import { DEFAULT_LETTER_CONFIG, DEFAULT_PHOTOS } from '../data/defaults';
import { LetterConfig, MemoryPhoto, ReconciliationStatus } from '../types';

const CONFIG_KEY = 'amader_2027_letter_config_v2';
const STATUS_KEY = 'amader_2027_reconciliation_v2';
const DB_NAME = 'amader_2027_media_db_v2';
const DB_VERSION = 1;
const STORE_PHOTOS = 'photos';
const STORE_AUDIO = 'audio';

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_AUDIO)) {
        db.createObjectStore(STORE_AUDIO, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function loadLetterConfig(): LetterConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_LETTER_CONFIG;
    const parsed = JSON.parse(raw) as Partial<LetterConfig>;
    return {
      ...DEFAULT_LETTER_CONFIG,
      ...parsed,
      paragraphs:
        Array.isArray(parsed.paragraphs) && parsed.paragraphs.length > 0
          ? parsed.paragraphs
          : DEFAULT_LETTER_CONFIG.paragraphs,
      unlockTimestamp:
        typeof parsed.unlockTimestamp === 'number'
          ? parsed.unlockTimestamp
          : DEFAULT_LETTER_CONFIG.unlockTimestamp,
    };
  } catch {
    return DEFAULT_LETTER_CONFIG;
  }
}

export function saveLetterConfig(config: LetterConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadReconciliationStatus(): ReconciliationStatus {
  try {
    const val = localStorage.getItem(STATUS_KEY);
    if (val === 'forgiven' || val === 'hug_needed') return val;
    return 'pending';
  } catch {
    return 'pending';
  }
}

export function saveReconciliationStatus(status: ReconciliationStatus): void {
  try {
    localStorage.setItem(STATUS_KEY, status);
  } catch {
    // Ignore storage errors
  }
}

export async function loadSavedPhotos(): Promise<MemoryPhoto[]> {
  try {
    const db = await openMediaDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_PHOTOS, 'readonly');
      const store = tx.objectStore(STORE_PHOTOS);
      const req = store.get('gallery');
      req.onsuccess = () => {
        const result = req.result as { id: string; items: MemoryPhoto[] } | undefined;
        if (result && Array.isArray(result.items) && result.items.length > 0) {
          resolve(result.items);
        } else {
          resolve(DEFAULT_PHOTOS);
        }
      };
      req.onerror = () => resolve(DEFAULT_PHOTOS);
    });
  } catch {
    return DEFAULT_PHOTOS;
  }
}

export async function savePhotosToDB(photos: MemoryPhoto[]): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readwrite');
      const store = tx.objectStore(STORE_PHOTOS);
      store.put({ id: 'gallery', items: photos });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback silently if IndexedDB is restricted
  }
}

export async function saveCustomAudioToDB(
  name: string,
  dataUrl: string
): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readwrite');
      const store = tx.objectStore(STORE_AUDIO);
      store.put({ id: 'custom-song', name, dataUrl });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore silently
  }
}

export async function loadCustomAudioFromDB(): Promise<{
  name: string;
  dataUrl: string;
} | null> {
  try {
    const db = await openMediaDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const store = tx.objectStore(STORE_AUDIO);
      const req = store.get('custom-song');
      req.onsuccess = () => {
        const res = req.result as
          | { id: string; name: string; dataUrl: string }
          | undefined;
        if (res && res.dataUrl) {
          resolve({ name: res.name, dataUrl: res.dataUrl });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function clearCustomAudioFromDB(): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_AUDIO, 'readwrite');
      const store = tx.objectStore(STORE_AUDIO);
      store.delete('custom-song');
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}

/**
 * Resizes and compresses an uploaded photo file to a crisp JPEG data URL
 * (max 1600px) so multiple high-res couple photos load smoothly.
 */
export function processImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => reject(new Error('Invalid image format'));
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function readAudioFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read audio file'));
    reader.readAsDataURL(file);
  });
}
