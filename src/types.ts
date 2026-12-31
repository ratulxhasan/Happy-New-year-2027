export interface MemoryPhoto {
  id: string;
  src: string;
  caption: string;
  dateLabel: string;
  isDefault?: boolean;
}

export interface LetterConfig {
  herName: string;
  myName: string;
  headline: string;
  paragraphs: string[];
  signature: string;
  lockedTeaser: string;
  songTitle: string;
  youtubeId: string;
  customAudioName: string;
  unlockTimestamp: number;
}

export type ReconciliationStatus = 'pending' | 'forgiven' | 'hug_needed';
