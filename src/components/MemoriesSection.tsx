import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { MemoryPhoto } from '../types';

interface MemoriesSectionProps {
  photos: MemoryPhoto[];
  activeSlideIndex: number;
  isSlideshowPlaying: boolean;
  onToggleSlideshow: () => void;
  onPrevSlide: () => void;
  onNextSlide: () => void;
  onSelectSlide: (index: number) => void;
  onUploadFiles: (files: FileList) => Promise<void>;
}

export const MemoriesSection: React.FC<MemoriesSectionProps> = ({
  photos,
  activeSlideIndex,
  isSlideshowPlaying,
  onToggleSlideshow,
  onPrevSlide,
  onNextSlide,
  onSelectSlide,
  onUploadFiles,
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedMap, setFailedMap] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, photos.length]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await onUploadFiles(e.target.files);
      e.target.value = '';
    }
  };

  const activePhoto = photos[activeSlideIndex] ?? photos[0];

  return (
    <section
      id="memories"
      className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16"
    >
      {/* Section Header + Slideshow Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/12">
        <div>
          <p className="text-xs text-[#B8B2A8] tracking-wide">
            ব্যাকগ্রাউন্ড স্লাইডশো · {photos.length}টি মুহূর্ত
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#FAF7F2]">
            আমাদের সুন্দর মুহূর্তগুলো
          </h2>
          {activePhoto && (
            <p className="mt-2 text-sm text-[#D7D2CA] max-w-xl">
              {activePhoto.caption}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Slideshow Transport */}
          <div className="inline-flex items-center gap-1 p-1 bg-[#14141A]/85 border border-white/12 rounded-lg">
            <button
              type="button"
              onClick={onPrevSlide}
              aria-label="আগের ছবি"
              className="p-2 text-[#D7D2CA] hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleSlideshow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FAF7F2] hover:bg-white/10 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSlideshowPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>স্লাইডশো বিরতি</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>স্লাইডশো চালু</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNextSlide}
              aria-label="পরের ছবি"
              className="p-2 text-[#D7D2CA] hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/16 border border-white/15 text-[#FAF7F2] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-4 h-4 shrink-0" />
            <span>আমাদের ছবি যোগ করুন</span>
          </button>
        </div>
      </div>

      {/* Bento / Editorial Photo Grid */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {photos.map((photo, index) => {
          const isCurrentBackground = index === activeSlideIndex;
          const isFeatured = index === 0 && photos.length >= 3;
          const hasFailed = failedMap[photo.id];

          return (
            <div
              key={photo.id}
              className={`group relative overflow-hidden rounded-2xl border transition-colors ${
                isCurrentBackground
                  ? 'border-rose-400/50'
                  : 'border-white/10 hover:border-white/25'
              } ${
                isFeatured
                  ? 'sm:col-span-2 lg:col-span-2 aspect-[16/10]'
                  : 'aspect-[4/3]'
              } bg-[#121217]`}
            >
              {hasFailed ? (
                <div className="w-full h-full flex items-center justify-center p-6 text-center bg-gradient-to-br from-[#1b1116] to-[#121217]">
                  <p className="text-sm text-[#B8B2A8]">{photo.caption}</p>
                </div>
              ) : (
                <img
                  src={photo.src}
                  alt={photo.caption}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedMap((prev) => ({ ...prev, [photo.id]: true }))
                  }
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              )}

              {/* Scrim for readable caption */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />

              {/* Bottom Info & Actions */}
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-4">
                <div
                  onClick={() => onSelectSlide(index)}
                  className="cursor-pointer min-w-0"
                >
                  <p className="text-xs text-[#C7C1B8]">
                    {photo.dateLabel}
                    {isCurrentBackground ? ' · এখন ব্যাকগ্রাউন্ডে চলছে' : ''}
                  </p>
                  <p className="mt-1 text-sm sm:text-base font-medium text-[#FAF7F2] line-clamp-2">
                    {photo.caption}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label="ছবি বড় করে দেখুন"
                  className="p-2.5 rounded-lg bg-black/55 hover:bg-black/80 border border-white/15 text-white transition-colors shrink-0 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxIndex !== null && photos[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ছবির পূর্ণাঙ্গ দৃশ্য"
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-[#C7C1B8]">
              {photos[lightboxIndex].dateLabel} · {lightboxIndex + 1} /{' '}
              {photos.length}
            </p>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="বন্ধ করুন"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>বন্ধ করুন</span>
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex - 1 + photos.length) % photos.length
                )
              }
              aria-label="আগের ছবি"
              className="absolute left-2 sm:left-4 z-10 p-3 rounded-full bg-black/60 hover:bg-black/85 border border-white/15 text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <img
              src={photos[lightboxIndex].src}
              alt={photos[lightboxIndex].caption}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] max-w-full object-contain rounded-xl"
            />

            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex + 1) % photos.length)
              }
              aria-label="পরের ছবি"
              className="absolute right-2 sm:right-4 z-10 p-3 rounded-full bg-black/60 hover:bg-black/85 border border-white/15 text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <p className="text-center text-sm sm:text-base text-[#F5F2EE] max-w-2xl mx-auto">
            {photos[lightboxIndex].caption}
          </p>
        </div>
      )}
    </section>
  );
};
