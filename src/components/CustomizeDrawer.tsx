import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  ImagePlus,
  Link2,
  Lock,
  Music,
  RotateCcw,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_LETTER_CONFIG, DEFAULT_PHOTOS } from '../data/defaults';
import { LetterConfig, MemoryPhoto } from '../types';
import { buildShareUrl, generateDefaultsTsContent } from '../utils/shareConfig';
import { extractYouTubeId } from './BackgroundYouTubeAudio';

interface CustomizeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  config: LetterConfig;
  photos: MemoryPhoto[];
  isPreviewMode: boolean;
  isActuallyUnlocked: boolean;
  onTogglePreviewMode: (enabled: boolean) => void;
  onUpdateConfig: (next: LetterConfig) => void;
  onUploadPhotos: (files: FileList) => Promise<void>;
  onAddPhotoUrl: (url: string, caption?: string) => void;
  onUpdatePhotoCaption: (id: string, caption: string) => void;
  onRemovePhoto: (id: string) => void;
  onResetPhotos: () => void;
  onUploadCustomAudio: (file: File) => Promise<void>;
  onClearCustomAudio: () => Promise<void>;
}

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  isOpen,
  onClose,
  config,
  photos,
  isPreviewMode,
  isActuallyUnlocked,
  onTogglePreviewMode,
  onUpdateConfig,
  onUploadPhotos,
  onAddPhotoUrl,
  onUpdatePhotoCaption,
  onRemovePhoto,
  onResetPhotos,
  onUploadCustomAudio,
  onClearCustomAudio,
}) => {
  const [activeTab, setActiveTab] = useState<
    'photos' | 'letter' | 'music' | 'deploy'
  >('photos');
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [photoUrlInput, setPhotoUrlInput] = useState<string>('');
  const [youtubeInput, setYoutubeInput] = useState<string>(
    config.youtubeId ? `https://youtu.be/${config.youtubeId}` : ''
  );
  const [copiedShareUrl, setCopiedShareUrl] = useState<boolean>(false);
  const [skippedLocalCount, setSkippedLocalCount] = useState<number>(0);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handlePhotoFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadStatus('ছবি সংরক্ষণ করা হচ্ছে...');
      await onUploadPhotos(e.target.files);
      setUploadStatus('ছবি যুক্ত হয়েছে');
      e.target.value = '';
      window.setTimeout(() => setUploadStatus(''), 2500);
    }
  };

  const handleAudioFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadStatus('গান যুক্ত করা হচ্ছে...');
      await onUploadCustomAudio(file);
      setUploadStatus('নতুন গান সেট হয়েছে');
      e.target.value = '';
      window.setTimeout(() => setUploadStatus(''), 2500);
    }
  };

  const handleParagraphChange = (index: number, value: string) => {
    const nextParagraphs = [...config.paragraphs];
    nextParagraphs[index] = value;
    onUpdateConfig({ ...config, paragraphs: nextParagraphs });
  };

  const handleAddParagraph = () => {
    onUpdateConfig({
      ...config,
      paragraphs: [...config.paragraphs, ''],
    });
  };

  const handleResetLetter = () => {
    onUpdateConfig(DEFAULT_LETTER_CONFIG);
    setYoutubeInput(`https://youtu.be/${DEFAULT_LETTER_CONFIG.youtubeId}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="মেসেজ, ছবি ও গান কাস্টমাইজ করুন"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-xl bg-[#0D0D12] border-l border-white/12 h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#FAF7F2]">
              আমাদের ২০২৭ সাজিয়ে নিন
            </h2>
            <p className="mt-0.5 text-xs text-[#A7A198]">
              আপনাদের ছবি, চিঠির কথা ও প্রিয় গান এখানে যুক্ত করুন
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="সম্পাদনা বন্ধ করুন"
            className="p-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#F5F2EE] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1/1/2027 Lock / Preview Control */}
        {!isActuallyUnlocked && (
          <div className="px-6 py-3.5 bg-white/[0.03] border-b border-white/10 flex items-center justify-between gap-4">
            <div className="text-xs text-[#D7D2CA]">
              <p className="font-medium text-[#FAF7F2]">
                ০১.০১.২০২৭ মধ্যরাত লক ও প্রিভিউ
              </p>
              <p className="text-[#A7A198] mt-0.5">
                {isPreviewMode
                  ? 'এখন ভেতরের মেসেজ প্রিভিউ দেখা যাচ্ছে'
                  : 'ঠিক ১.১.২০২৭ রাত ১২:০০-এ মেসেজ খুলবে'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onTogglePreviewMode(!isPreviewMode)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isPreviewMode
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-400/30 hover:bg-amber-500/30'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              {isPreviewMode ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>লক অবস্থায় দেখুন</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>ভেতরের মেসেজ প্রিভিউ</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <div className="px-6 pt-4 pb-3 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-white/[0.04] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('photos')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'photos'
                  ? 'bg-white text-[#0A0A0D]'
                  : 'text-[#B8B2A8] hover:text-white'
              }`}
            >
              আমাদের ছবি ({photos.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('letter')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'letter'
                  ? 'bg-white text-[#0A0A0D]'
                  : 'text-[#B8B2A8] hover:text-white'
              }`}
            >
              চিঠির লেখা
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('music')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'music'
                  ? 'bg-white text-[#0A0A0D]'
                  : 'text-[#B8B2A8] hover:text-white'
              }`}
            >
              গান
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('deploy')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'deploy'
                  ? 'bg-white text-[#0A0A0D]'
                  : 'text-[#B8B2A8] hover:text-white'
              }`}
            >
              শেয়ার ও ডিপ্লয়
            </button>
          </div>

          {uploadStatus && (
            <span className="text-xs text-rose-300 whitespace-nowrap">
              {uploadStatus}
            </span>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'photos' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoFiles}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>ডিভাইস থেকে ছবি আপলোড</span>
                </button>

                {photos.length !== DEFAULT_PHOTOS.length && (
                  <button
                    type="button"
                    onClick={onResetPhotos}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/12 text-xs text-[#C7C1B8] hover:text-white hover:bg-white/[0.06] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>ডিফল্ট ছবি ফিরিয়ে আনুন</span>
                  </button>
                )}
              </div>

              {/* Add Image by URL */}
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  placeholder="অথবা ছবির লিংক (https://...) পেস্ট করুন"
                  className="flex-1 px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/12 text-xs text-[#FAF7F2] focus:outline-none focus:border-rose-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = photoUrlInput.trim();
                    if (!trimmed) return;
                    onAddPhotoUrl(trimmed);
                    setPhotoUrlInput('');
                    setUploadStatus('ছবির লিংক যুক্ত হয়েছে');
                    window.setTimeout(() => setUploadStatus(''), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/16 border border-white/15 text-xs font-medium text-[#FAF7F2] whitespace-nowrap cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>যোগ করুন</span>
                </button>
              </div>

              <p className="text-xs text-[#A7A198] leading-relaxed">
                আপনি একসাথে একাধিক ছবি যোগ করতে পারেন। প্রতিটি ছবি ব্যাকগ্রাউন্ড
                স্লাইডশো ও নিচের গ্যালারিতে দেখা যাবে।
              </p>

              <div className="space-y-3">
                {photos.map((photo, idx) => (
                  <div
                    key={photo.id}
                    className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10"
                  >
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      referrerPolicy="no-referrer"
                      className="w-20 h-16 object-cover rounded-lg shrink-0 bg-black"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#A7A198] mb-1">
                        ছবি {idx + 1} · {photo.dateLabel}
                      </p>
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) =>
                          onUpdatePhotoCaption(photo.id, e.target.value)
                        }
                        placeholder="এই মুহূর্তের ক্যাপশন লিখুন..."
                        className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/12 text-xs text-[#FAF7F2] focus:outline-none focus:border-rose-400"
                      />
                    </div>
                    {photos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemovePhoto(photo.id)}
                        aria-label="ছবি মুছে ফেলুন"
                        className="p-2 text-[#A7A198] hover:text-rose-400 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'letter' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#B8B2A8] mb-1.5">
                    প্রিয় মানুষের নাম / ডাকনাম
                  </label>
                  <input
                    type="text"
                    value={config.herName}
                    onChange={(e) =>
                      onUpdateConfig({ ...config, herName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/12 text-sm text-[#FAF7F2] focus:outline-none focus:border-rose-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B2A8] mb-1.5">
                    তোমার নাম
                  </label>
                  <input
                    type="text"
                    value={config.myName}
                    onChange={(e) =>
                      onUpdateConfig({ ...config, myName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/12 text-sm text-[#FAF7F2] focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#B8B2A8] mb-1.5">
                  চিঠির শিরোনাম (১.১.২০২৭ আনলক হওয়ার পর দেখা যাবে)
                </label>
                <input
                  type="text"
                  value={config.headline}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, headline: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/12 text-sm text-[#FAF7F2] focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs text-[#B8B2A8] mb-1.5">
                  লক থাকা অবস্থায় উপরের বার্তা
                </label>
                <textarea
                  rows={3}
                  value={config.lockedTeaser}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, lockedTeaser: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/12 text-sm text-[#FAF7F2] leading-relaxed focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-[#B8B2A8]">
                    ভেতরের মূল চিঠির অনুচ্ছেদগুলো
                  </label>
                  <button
                    type="button"
                    onClick={handleAddParagraph}
                    className="text-xs text-rose-300 hover:text-rose-200 underline underline-offset-4 cursor-pointer"
                  >
                    + নতুন অনুচ্ছেদ
                  </button>
                </div>

                {config.paragraphs.map((para, index) => (
                  <textarea
                    key={index}
                    rows={4}
                    value={para}
                    onChange={(e) =>
                      handleParagraphChange(index, e.target.value)
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/12 text-sm text-[#FAF7F2] leading-relaxed focus:outline-none focus:border-rose-400"
                  />
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleResetLetter}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/12 text-xs text-[#C7C1B8] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>মূল বাংলা চিঠিতে ফিরে যান</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'music' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="flex items-center gap-3">
                  <Music className="w-5 h-5 text-rose-300 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-[#FAF7F2]">
                      বর্তমান গান: {config.songTitle}
                    </p>
                    <p className="text-xs text-[#A7A198] mt-0.5">
                      {config.customAudioName
                        ? `আপনার আপলোড করা অডিও: ${config.customAudioName}`
                        : config.youtubeId
                        ? `ব্যাকগ্রাউন্ড ইউটিউব অডিও (ভিডিও ছাড়া শুধু গান) · ID: ${config.youtubeId}`
                        : 'বিল্ট-ইন সফট রোমান্টিক পিয়ানো ও স্ট্রিংস মেলোডি'}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#B8B2A8] mb-1.5">
                  গানের নাম (প্রদর্শনের জন্য)
                </label>
                <input
                  type="text"
                  value={config.songTitle}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, songTitle: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/12 text-sm text-[#FAF7F2] focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs text-[#B8B2A8] mb-1.5">
                  ইউটিউব গানের লিংক (শুধু ব্যাকগ্রাউন্ড অডিও বাজবে)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={youtubeInput}
                    onChange={(e) => setYoutubeInput(e.target.value)}
                    placeholder="https://youtu.be/..."
                    className="flex-1 px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/12 text-xs text-[#FAF7F2] focus:outline-none focus:border-rose-400"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const id = extractYouTubeId(youtubeInput);
                      if (!id) {
                        setUploadStatus('সঠিক ইউটিউব লিংক দিন');
                        window.setTimeout(() => setUploadStatus(''), 2000);
                        return;
                      }
                      onUpdateConfig({
                        ...config,
                        youtubeId: id,
                        customAudioName: '',
                      });
                      setUploadStatus('ব্যাকগ্রাউন্ড গান সেট হয়েছে');
                      window.setTimeout(() => setUploadStatus(''), 2000);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/16 border border-white/15 text-xs font-medium text-[#FAF7F2] whitespace-nowrap cursor-pointer"
                  >
                    সেট করুন
                  </button>
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => audioInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  <Music className="w-4 h-4" />
                  <span>অথবা MP3 গান আপলোড করুন</span>
                </button>

                {config.customAudioName && (
                  <button
                    type="button"
                    onClick={() => void onClearCustomAudio()}
                    className="ml-3 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-white/12 text-xs text-[#D7D2CA] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>ইউটিউব ব্যাকগ্রাউন্ড গানে ফিরুন</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'deploy' && (
            <div className="space-y-6">
              {/* Shareable URL directly from live site */}
              <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-[#FAF7F2]">
                  <Share2 className="w-4 h-4 text-rose-300" />
                  <span>সাইট থেকে এডিট করে সরাসরি শেয়ার লিংক</span>
                </div>
                <p className="text-xs text-[#B8B2A8] leading-relaxed">
                  Cloudflare Pages-এ ডিপ্লয় করার পর আপনি সাইট থেকেই লেখা, নাম ও
                  ছবির লিংক এডিট করে নিচের বাটনে ক্লিক করলে একটি নিজস্ব শেয়ার
                  লিংক তৈরি হবে—সেটি প্রিয় মানুষকে পাঠালেই সে আপনার এডিট করা
                  মেসেজটি ১.১.২০২৭ লকসহ দেখতে পাবে।
                </p>

                <button
                  type="button"
                  onClick={async () => {
                    const { url, skippedLocalImages } = buildShareUrl(
                      config,
                      photos
                    );
                    setSkippedLocalCount(skippedLocalImages);
                    try {
                      await navigator.clipboard.writeText(url);
                      setCopiedShareUrl(true);
                      window.setTimeout(() => setCopiedShareUrl(false), 2500);
                    } catch {
                      setCopiedShareUrl(false);
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                >
                  {copiedShareUrl ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>শেয়ার লিংক কপি হয়েছে!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>শেয়ার লিংক কপি করুন</span>
                    </>
                  )}
                </button>

                {skippedLocalCount > 0 && (
                  <p className="text-xs text-amber-200/90 leading-relaxed">
                    নোট: ডিভাইস থেকে আপলোড করা {skippedLocalCount}টি ছবি লিংকে
                    ধরবে না। সেগুলো স্থায়ী করতে নিচের defaults.ts ফাইল ডাউনলোড
                    করে ডিপ্লয় করুন অথবা ছবির URL ব্যবহার করুন।
                  </p>
                )}
              </div>

              {/* Download defaults.ts for permanent Cloudflare Pages deploy */}
              <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-[#FAF7F2]">
                  <Download className="w-4 h-4 text-amber-300" />
                  <span>Cloudflare Pages-এ স্থায়ী ডিপ্লয়ের জন্য এক্সপোর্ট</span>
                </div>
                <p className="text-xs text-[#B8B2A8] leading-relaxed">
                  আপনার এডিট করা মেসেজ ও আপলোড করা সব ছবি স্থায়ীভাবে
                  Cloudflare Pages-এ রাখতে নিচের ফাইলটি ডাউনলোড করে প্রজেক্টের{' '}
                  <code className="text-[#FAF7F2]">src/data/defaults.ts</code>{' '}
                  ফাইলে রিপ্লেস করুন।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const content = generateDefaultsTsContent(config, photos);
                    const blob = new Blob([content], {
                      type: 'text/typescript;charset=utf-8',
                    });
                    const href = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = href;
                    a.download = 'defaults.ts';
                    a.click();
                    URL.revokeObjectURL(href);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/16 border border-white/15 text-[#FAF7F2] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>defaults.ts ডাউনলোড করুন</span>
                </button>
              </div>

              {/* Cloudflare Pages Build Settings Reference */}
              <div className="p-5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2 text-xs text-[#C7C1B8]">
                <p className="font-medium text-[#FAF7F2]">
                  Cloudflare Pages ডিপ্লয় সেটিংস:
                </p>
                <p>
                  Framework preset:{' '}
                  <span className="text-[#FAF7F2]">React (Vite)</span>
                </p>
                <p>
                  Build command:{' '}
                  <code className="text-[#FAF7F2]">npm run build</code>
                </p>
                <p>
                  Build output directory:{' '}
                  <code className="text-[#FAF7F2]">dist</code>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between gap-4 bg-[#0B0B10]">
          <span className="text-xs text-[#A7A198]">
            সব পরিবর্তন স্বয়ংক্রিয়ভাবে সংরক্ষিত হচ্ছে
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-white text-[#0A0A0D] text-xs sm:text-sm font-medium hover:bg-white/90 transition-colors cursor-pointer"
          >
            সম্পন্ন
          </button>
        </div>
      </div>
    </div>
  );
};
