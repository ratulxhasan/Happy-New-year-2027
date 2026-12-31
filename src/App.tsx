/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { BackgroundSlideshow } from './components/BackgroundSlideshow';
import { BackgroundYouTubeAudio } from './components/BackgroundYouTubeAudio';
import { CelebrationCanvas } from './components/CelebrationCanvas';
import { CountdownVault } from './components/CountdownVault';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { MemoriesSection } from './components/MemoriesSection';
import { PromisesSection } from './components/PromisesSection';
import { UnlockedLetter } from './components/UnlockedLetter';
import { DEFAULT_PHOTOS } from './data/defaults';
import { LetterConfig, MemoryPhoto, ReconciliationStatus } from './types';
import { RomanticMusicEngine } from './utils/romanticMusic';
import { parseShareHash } from './utils/shareConfig';
import {
  clearCustomAudioFromDB,
  loadCustomAudioFromDB,
  loadLetterConfig,
  loadReconciliationStatus,
  loadSavedPhotos,
  processImageFile,
  readAudioFileAsDataUrl,
  saveCustomAudioToDB,
  saveLetterConfig,
  savePhotosToDB,
  saveReconciliationStatus,
} from './utils/storage';

function computeTimeLeft(targetTimestamp: number, now: number) {
  const diff = Math.max(0, targetTimestamp - now);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export default function App() {
  const sharedInitial = useMemo(() => parseShareHash(), []);

  const [config, setConfig] = useState<LetterConfig>(
    () => sharedInitial?.config ?? loadLetterConfig()
  );
  const [photos, setPhotos] = useState<MemoryPhoto[]>(
    () => sharedInitial?.photos ?? DEFAULT_PHOTOS
  );
  const [reconciliationStatus, setReconciliationStatus] =
    useState<ReconciliationStatus>(() => loadReconciliationStatus());
  const [hugCount, setHugCount] = useState<number>(0);

  const [now, setNow] = useState<number>(() => Date.now());
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState<boolean>(false);

  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isSlideshowPlaying, setIsSlideshowPlaying] = useState<boolean>(true);

  const [isPlayingMusic, setIsPlayingMusic] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.7);
  const [youtubeFailed, setYoutubeFailed] = useState<boolean>(false);
  const [fireworksEnabled, setFireworksEnabled] = useState<boolean>(true);
  const [fireworkBurstCount, setFireworkBurstCount] = useState<number>(0);
  const musicEngineRef = useRef<RomanticMusicEngine | null>(null);

  // Load persisted photos and custom audio from IndexedDB (unless opened via share link)
  useEffect(() => {
    let mounted = true;
    void (async () => {
      if (!sharedInitial?.photos) {
        const savedPhotos = await loadSavedPhotos();
        if (mounted && savedPhotos.length > 0) {
          setPhotos(savedPhotos);
        }
      }
      const savedAudio = await loadCustomAudioFromDB();
      if (mounted && savedAudio && musicEngineRef.current) {
        musicEngineRef.current.setCustomAudio(savedAudio.dataUrl);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [sharedInitial]);

  // Initialize Romantic Music Engine
  useEffect(() => {
    const engine = new RomanticMusicEngine();
    engine.setVolume(volume);
    musicEngineRef.current = engine;
    return () => {
      engine.dispose();
      musicEngineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live clock tick for exact 01/01/2027 00:00:00 unlock
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 250);
    return () => window.clearInterval(id);
  }, []);

  // Background slideshow auto-advance
  useEffect(() => {
    if (!isSlideshowPlaying || photos.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % photos.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [isSlideshowPlaying, photos.length]);

  const isActuallyUnlocked = now >= config.unlockTimestamp;
  const prevUnlockedRef = useRef<boolean>(isActuallyUnlocked);
  useEffect(() => {
    if (!prevUnlockedRef.current && isActuallyUnlocked) {
      setFireworksEnabled(true);
      setFireworkBurstCount((c) => c + 1);
    }
    prevUnlockedRef.current = isActuallyUnlocked;
  }, [isActuallyUnlocked]);

  const showUnlockedLetter = isActuallyUnlocked || isPreviewMode;

  const timeLeft = useMemo(
    () => computeTimeLeft(config.unlockTimestamp, now),
    [config.unlockTimestamp, now]
  );

  const useYouTubeAudio =
    Boolean(config.youtubeId) && !config.customAudioName && !youtubeFailed;

  const handleToggleMusic = useCallback(async () => {
    if (useYouTubeAudio) {
      setIsPlayingMusic((prev) => !prev);
      return;
    }
    const engine = musicEngineRef.current;
    if (!engine) return;
    if (engine.getIsPlaying()) {
      engine.stop();
      setIsPlayingMusic(false);
    } else {
      await engine.play();
      setIsPlayingMusic(true);
    }
  }, [useYouTubeAudio]);

  const handleYouTubeFallback = useCallback(() => {
    setYoutubeFailed(true);
    if (isPlayingMusic && musicEngineRef.current) {
      void musicEngineRef.current.play();
    }
  }, [isPlayingMusic]);

  const handleYouTubeTitleDetected = useCallback((ytTitle: string) => {
    setConfig((prev) => {
      if (
        prev.songTitle === 'তোমার জন্য নির্বাচিত গান' ||
        prev.songTitle === 'আমাদের প্রিয় রোমান্টিক গান'
      ) {
        const updated = { ...prev, songTitle: ytTitle };
        saveLetterConfig(updated);
        return updated;
      }
      return prev;
    });
  }, []);

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    musicEngineRef.current?.setVolume(nextVol);
  };

  const handleUpdateConfig = (next: LetterConfig) => {
    if (next.youtubeId !== config.youtubeId) {
      setYoutubeFailed(false);
    }
    setConfig(next);
    saveLetterConfig(next);
  };

  const handleUpdateStatus = (next: ReconciliationStatus) => {
    setReconciliationStatus(next);
    saveReconciliationStatus(next);
    if (next === 'forgiven') {
      setFireworksEnabled(true);
      setFireworkBurstCount((c) => c + 1);
    }
  };

  const handleUploadPhotos = async (files: FileList) => {
    const newItems: MemoryPhoto[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      try {
        const dataUrl = await processImageFile(file);
        newItems.push({
          id: `user-${Date.now()}-${i}`,
          src: dataUrl,
          caption: 'আমাদের সুন্দর মুহূর্ত',
          dateLabel: 'নিজস্ব স্মৃতি',
        });
      } catch {
        // Skip unreadable image file
      }
    }
    if (newItems.length > 0) {
      setPhotos((prev) => {
        const hadOnlyDefaults = prev.every((p) => p.isDefault);
        const updated = hadOnlyDefaults ? newItems : [...newItems, ...prev];
        void savePhotosToDB(updated);
        setActiveSlideIndex(0);
        return updated;
      });
    }
  };

  const handleAddPhotoUrl = (url: string, caption = 'আমাদের সুন্দর মুহূর্ত') => {
    const newItem: MemoryPhoto = {
      id: `url-${Date.now()}`,
      src: url,
      caption,
      dateLabel: 'নিজস্ব স্মৃতি',
    };
    setPhotos((prev) => {
      const updated = [newItem, ...prev];
      void savePhotosToDB(updated);
      setActiveSlideIndex(0);
      return updated;
    });
  };

  const handleUpdatePhotoCaption = (id: string, caption: string) => {
    setPhotos((prev) => {
      const updated = prev.map((p) => (p.id === id ? { ...p, caption } : p));
      void savePhotosToDB(updated);
      return updated;
    });
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => {
      if (prev.length <= 1) return prev;
      const updated = prev.filter((p) => p.id !== id);
      void savePhotosToDB(updated);
      setActiveSlideIndex((idx) => Math.min(idx, updated.length - 1));
      return updated;
    });
  };

  const handleResetPhotos = () => {
    setPhotos(DEFAULT_PHOTOS);
    setActiveSlideIndex(0);
    void savePhotosToDB(DEFAULT_PHOTOS);
  };

  const handleUploadCustomAudio = async (file: File) => {
    const dataUrl = await readAudioFileAsDataUrl(file);
    await saveCustomAudioToDB(file.name, dataUrl);
    musicEngineRef.current?.setCustomAudio(dataUrl);
    const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
    handleUpdateConfig({
      ...config,
      customAudioName: file.name,
      songTitle: cleanTitle || 'আমাদের প্রিয় গান',
    });
    if (!isPlayingMusic && musicEngineRef.current) {
      await musicEngineRef.current.play();
      setIsPlayingMusic(true);
    }
  };

  const handleClearCustomAudio = async () => {
    await clearCustomAudioFromDB();
    musicEngineRef.current?.setCustomAudio(null);
    musicEngineRef.current?.stop();
    setYoutubeFailed(false);
    handleUpdateConfig({
      ...config,
      customAudioName: '',
      songTitle: 'তোমার জন্য নির্বাচিত গান',
    });
  };

  const fireworksMode =
    reconciliationStatus === 'forgiven'
      ? 'grand'
      : showUnlockedLetter
      ? 'celebration'
      : 'ambient';

  return (
    <div className="relative min-h-screen flex flex-col text-[#F5F2EE] bg-[#070709]">
      {/* Hidden background audio player for YouTube track (audio only, no video UI) */}
      <BackgroundYouTubeAudio
        videoId={config.youtubeId || 'e2mUj9rGSmQ'}
        isPlaying={isPlayingMusic}
        volume={volume}
        disabled={Boolean(config.customAudioName) || youtubeFailed}
        onFallbackNeeded={handleYouTubeFallback}
        onTitleDetected={handleYouTubeTitleDetected}
      />
      {/* Full-bleed background couple moments slideshow */}
      <BackgroundSlideshow photos={photos} activeIndex={activeSlideIndex} />
      <CelebrationCanvas
        active={fireworksEnabled}
        mode={fireworksMode}
        burstTrigger={fireworkBurstCount}
      />

      {/* 3-Zone Top Bar Contract */}
      <header className="relative z-30 border-b border-white/10 bg-[#070709]/65 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <a
            href="#letter"
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#FAF7F2] whitespace-nowrap shrink-0"
          >
            আমাদের ২০২৭
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm text-[#D7D2CA]">
            <a
              href="#letter"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {showUnlockedLetter ? 'চিঠি' : 'কাউন্টডাউন'}
            </a>
            {showUnlockedLetter && (
              <>
                <a
                  href="#memories"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  মুহূর্তগুলো
                </a>
                <a
                  href="#promises"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  প্রতিশ্রুতি
                </a>
              </>
            )}
            <button
              type="button"
              onClick={() => setIsCustomizeOpen(true)}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ছবি ও লেখা সাজান
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action (Music Play / Pause) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => void handleToggleMusic()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
            >
              {isPlayingMusic ? (
                <>
                  <Pause className="w-3.5 h-3.5 shrink-0" />
                  <span>গান থামান</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 shrink-0" />
                  <span>গান শুনুন</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1">
        {/* Audio Strip right below header when playing or ready */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#C7C1B8]">
          <div className="flex items-center gap-2.5 min-w-0">
            {isPlayingMusic && (
              <span
                className="inline-flex items-end gap-0.5 h-3.5 shrink-0"
                aria-hidden="true"
              >
                <span className="w-0.5 h-full bg-rose-400 rounded-full animate-eq-1 origin-bottom" />
                <span className="w-0.5 h-full bg-rose-400 rounded-full animate-eq-2 origin-bottom" />
                <span className="w-0.5 h-full bg-rose-400 rounded-full animate-eq-3 origin-bottom" />
              </span>
            )}
            <span className="truncate">{config.songTitle}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label
              htmlFor="music-volume"
              className="inline-flex items-center gap-1.5 text-[#A7A198]"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span className="sr-only">ভলিউম</span>
            </label>
            <input
              id="music-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="w-20 accent-rose-500 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => {
                if (fireworksEnabled) {
                  setFireworksEnabled(false);
                } else {
                  setFireworksEnabled(true);
                  setFireworkBurstCount((c) => c + 1);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                fireworksEnabled
                  ? 'border-amber-300/30 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20'
                  : 'border-white/15 bg-white/[0.04] text-[#B8B2A8] hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>{fireworksEnabled ? 'আতশবাজি চালু' : 'আতশবাজি বন্ধ'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsCustomizeOpen(true)}
              className="md:hidden text-xs text-rose-300 hover:text-rose-200 underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              সাজান
            </button>
          </div>
        </div>

        {/* Locked Countdown vs. Unlocked Midnight 2027 Letter */}
        {showUnlockedLetter ? (
          <UnlockedLetter
            config={config}
            isPreviewMode={isPreviewMode}
            isActuallyUnlocked={isActuallyUnlocked}
            reconciliationStatus={reconciliationStatus}
            hugCount={hugCount}
            isPlayingMusic={isPlayingMusic}
            onToggleMusic={() => void handleToggleMusic()}
            onExitPreview={() => setIsPreviewMode(false)}
            onOpenCustomize={() => setIsCustomizeOpen(true)}
            onUpdateStatus={handleUpdateStatus}
            onSendHug={() => setHugCount((c) => c + 1)}
          />
        ) : (
          <CountdownVault
            config={config}
            timeLeft={timeLeft}
            isPlayingMusic={isPlayingMusic}
            onToggleMusic={() => void handleToggleMusic()}
          />
        )}

        {/* Current Background Photo Caption & Quick Slide Strip */}
        {photos[activeSlideIndex] && (
          <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 -mt-8 pb-10">
            <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-[#0F0F14]/70 backdrop-blur-md border border-white/10 text-xs text-[#D7D2CA]">
              <div className="min-w-0">
                <span className="text-[#A7A198] mr-2">
                  {photos[activeSlideIndex].dateLabel} ·
                </span>
                <span className="truncate">{photos[activeSlideIndex].caption}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlideIndex(
                      (prev) => (prev - 1 + photos.length) % photos.length
                    )
                  }
                  aria-label="আগের ব্যাকগ্রাউন্ড ছবি"
                  className="p-1.5 rounded-md hover:bg-white/10 text-[#D7D2CA] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono-tabular text-[11px] text-[#A7A198] px-1">
                  {activeSlideIndex + 1}/{photos.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlideIndex((prev) => (prev + 1) % photos.length)
                  }
                  aria-label="পরের ব্যাকগ্রাউন্ড ছবি"
                  className="p-1.5 rounded-md hover:bg-white/10 text-[#D7D2CA] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Gallery & Promises stay completely locked until 00:00 01-01-2027 */}
        {showUnlockedLetter && (
          <>
            <MemoriesSection
              photos={photos}
              activeSlideIndex={activeSlideIndex}
              isSlideshowPlaying={isSlideshowPlaying}
              onToggleSlideshow={() => setIsSlideshowPlaying((p) => !p)}
              onPrevSlide={() =>
                setActiveSlideIndex(
                  (prev) => (prev - 1 + photos.length) % photos.length
                )
              }
              onNextSlide={() =>
                setActiveSlideIndex((prev) => (prev + 1) % photos.length)
              }
              onSelectSlide={(index) => setActiveSlideIndex(index)}
              onUploadFiles={handleUploadPhotos}
            />

            <PromisesSection />
          </>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#070709]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#A7A198]">
          <p className="flex flex-wrap items-center gap-2">
            <span>নতুন বছর ২০২৭ · প্রিয় মানুষের জন্য ভালোবাসায় তৈরি</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#EAE5DD] font-medium">Made by Ratul</span>
          </p>
          <button
            type="button"
            onClick={() => setIsCustomizeOpen(true)}
            className="text-[#D7D2CA] hover:text-white underline underline-offset-4 cursor-pointer"
          >
            ছবি, গান ও মেসেজ সম্পাদনা করুন
          </button>
        </div>
      </footer>

      {/* Customization & Upload Drawer */}
      <CustomizeDrawer
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        config={config}
        photos={photos}
        isPreviewMode={isPreviewMode}
        isActuallyUnlocked={isActuallyUnlocked}
        onTogglePreviewMode={setIsPreviewMode}
        onUpdateConfig={handleUpdateConfig}
        onUploadPhotos={handleUploadPhotos}
        onAddPhotoUrl={handleAddPhotoUrl}
        onUpdatePhotoCaption={handleUpdatePhotoCaption}
        onRemovePhoto={handleRemovePhoto}
        onResetPhotos={handleResetPhotos}
        onUploadCustomAudio={handleUploadCustomAudio}
        onClearCustomAudio={handleClearCustomAudio}
      />
    </div>
  );
}
