import { DEFAULT_LETTER_CONFIG, QUIET_PROMISES, TARGET_2027_TIMESTAMP } from '../data/defaults';
import { LetterConfig, MemoryPhoto } from '../types';

interface SharePayload {
  c: {
    h: string; // herName
    m: string; // myName
    hl: string; // headline
    lt: string; // lockedTeaser
    p: string[]; // paragraphs
    s: string; // signature
    st: string; // songTitle
    yt?: string; // youtubeId
  };
  ph?: Array<{
    src: string;
    cap: string;
    dt: string;
  }>;
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Utf8(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const normalized = padded + '='.repeat(padLen);
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildShareUrl(
  config: LetterConfig,
  photos: MemoryPhoto[]
): { url: string; skippedLocalImages: number } {
  const urlPhotos = photos.filter((p) => !p.src.startsWith('data:'));
  const skippedLocalImages = photos.length - urlPhotos.length;

  const payload: SharePayload = {
    c: {
      h: config.herName,
      m: config.myName,
      hl: config.headline,
      lt: config.lockedTeaser,
      p: config.paragraphs,
      s: config.signature,
      st: config.songTitle,
      yt: config.youtubeId,
    },
    ph: urlPhotos.map((p) => ({
      src: p.src,
      cap: p.caption,
      dt: p.dateLabel,
    })),
  };

  const encoded = toBase64Utf8(JSON.stringify(payload));
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return {
    url: `${baseUrl}#data=${encoded}`,
    skippedLocalImages,
  };
}

export function parseShareHash(): {
  config?: LetterConfig;
  photos?: MemoryPhoto[];
} | null {
  try {
    const hash = window.location.hash;
    if (!hash || !hash.startsWith('#data=')) return null;
    const encoded = hash.slice('#data='.length);
    if (!encoded) return null;

    const json = fromBase64Utf8(encoded);
    const parsed = JSON.parse(json) as SharePayload;
    if (!parsed || !parsed.c) return null;

    const config: LetterConfig = {
      ...DEFAULT_LETTER_CONFIG,
      herName: parsed.c.h || DEFAULT_LETTER_CONFIG.herName,
      myName: parsed.c.m || DEFAULT_LETTER_CONFIG.myName,
      headline: parsed.c.hl || DEFAULT_LETTER_CONFIG.headline,
      lockedTeaser: parsed.c.lt || DEFAULT_LETTER_CONFIG.lockedTeaser,
      paragraphs:
        Array.isArray(parsed.c.p) && parsed.c.p.length > 0
          ? parsed.c.p
          : DEFAULT_LETTER_CONFIG.paragraphs,
      signature: parsed.c.s || DEFAULT_LETTER_CONFIG.signature,
      songTitle: parsed.c.st || DEFAULT_LETTER_CONFIG.songTitle,
      youtubeId: parsed.c.yt || DEFAULT_LETTER_CONFIG.youtubeId,
      unlockTimestamp: TARGET_2027_TIMESTAMP,
    };

    const photos: MemoryPhoto[] | undefined =
      Array.isArray(parsed.ph) && parsed.ph.length > 0
        ? parsed.ph.map((item, idx) => ({
            id: `shared-${idx + 1}`,
            src: item.src,
            caption: item.cap || 'আমাদের সুন্দর মুহূর্ত',
            dateLabel: item.dt || `আমাদের স্মৃতি · ${idx + 1}`,
          }))
        : undefined;

    return { config, photos };
  } catch {
    return null;
  }
}

export function generateDefaultsTsContent(
  config: LetterConfig,
  photos: MemoryPhoto[]
): string {
  const cleanPhotos = photos.map((p) => ({
    id: p.id,
    src: p.src,
    caption: p.caption,
    dateLabel: p.dateLabel,
    isDefault: true,
  }));

  const cleanConfig = {
    herName: config.herName,
    myName: config.myName,
    headline: config.headline,
    lockedTeaser: config.lockedTeaser,
    paragraphs: config.paragraphs,
    signature: config.signature,
    songTitle: config.songTitle,
    youtubeId: config.youtubeId,
    customAudioName: '',
  };

  return `import { LetterConfig, MemoryPhoto } from '../types';

// Exact midnight: January 1, 2027 at 00:00:00 local time
export const TARGET_2027_TIMESTAMP = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

export const DEFAULT_PHOTOS: MemoryPhoto[] = ${JSON.stringify(cleanPhotos, null, 2)};

export const DEFAULT_LETTER_CONFIG: LetterConfig = {
  ...${JSON.stringify(cleanConfig, null, 2)},
  unlockTimestamp: TARGET_2027_TIMESTAMP,
};

export interface QuietPromise {
  number: string;
  title: string;
  description: string;
}

export const QUIET_PROMISES: QuietPromise[] = ${JSON.stringify(QUIET_PROMISES, null, 2)};
`;
}
