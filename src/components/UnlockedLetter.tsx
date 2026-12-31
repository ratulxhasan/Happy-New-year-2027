import React from 'react';
import {
  Check,
  Heart,
  Lock,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { LetterConfig, ReconciliationStatus } from '../types';

interface UnlockedLetterProps {
  config: LetterConfig;
  isPreviewMode: boolean;
  isActuallyUnlocked: boolean;
  reconciliationStatus: ReconciliationStatus;
  hugCount: number;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  onExitPreview: () => void;
  onOpenCustomize: () => void;
  onUpdateStatus: (status: ReconciliationStatus) => void;
  onSendHug: () => void;
}

export const UnlockedLetter: React.FC<UnlockedLetterProps> = ({
  config,
  isPreviewMode,
  isActuallyUnlocked,
  reconciliationStatus,
  hugCount,
  isPlayingMusic,
  onToggleMusic,
  onExitPreview,
  onOpenCustomize,
  onUpdateStatus,
  onSendHug,
}) => {
  return (
    <section
      id="letter"
      className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-16"
    >
      <article className="bg-[#0F0F14]/82 backdrop-blur-xl border border-white/14 rounded-2xl p-6 sm:p-10 md:p-14 shadow-2xl">
        {/* Preview notice if user opened preview before 1/1/2027 */}
        {isPreviewMode && !isActuallyUnlocked && (
          <div className="mb-8 pb-4 border-b border-amber-300/20 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-amber-200/90">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>
                প্রিভিউ মোড চালু আছে · প্রকৃতপক্ষে ০১.০১.২০২৭ রাত ১২:০০-এ খুলবে
              </span>
            </div>
            <button
              type="button"
              onClick={onExitPreview}
              className="text-xs font-medium text-amber-200 hover:text-amber-100 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              আবার লক মোডে ফিরে যান
            </button>
          </div>
        )}

        {/* Unboxed editorial metadata line */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-rose-200/85">
          <div className="flex items-center gap-2">
            <span>০১ জানুয়ারি ২০২৭</span>
            <span aria-hidden="true">·</span>
            <span>শুভ নববর্ষ</span>
            <span aria-hidden="true">·</span>
            <span>হৃদয়ের গভীর থেকে</span>
          </div>

          <button
            type="button"
            onClick={onToggleMusic}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F2EE] hover:text-rose-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlayingMusic ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>সুর থামান</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>রোমান্টিক সুর শুনুন</span>
              </>
            )}
          </button>
        </div>

        {/* Display Headline */}
        <h1
          className="mt-5 font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-[#FAF7F2] leading-[1.22] tracking-tight"
          style={{ textWrap: 'balance' }}
        >
          {config.headline}
        </h1>

        {/* Salutation */}
        <p className="mt-8 text-lg font-medium text-rose-200">
          প্রিয় {config.herName},
        </p>

        {/* Letter Prose */}
        <div className="mt-5 space-y-5 text-[15.5px] sm:text-[16.5px] text-[#E6E1D8] leading-[1.88] max-w-2xl">
          {config.paragraphs.map((para, idx) => (
            <React.Fragment key={idx}>
              <p>{para}</p>
              {idx === 2 && config.paragraphs.length > 3 && (
                <blockquote className="my-7 py-5 px-6 rounded-xl bg-white/[0.03] border border-white/10 font-display text-xl sm:text-2xl text-rose-100 leading-relaxed text-center">
                  “কিছু মানুষ জীবনে এলে সময়টা বদলে যায়—সাধারণ দিনগুলোও হয়ে ওঠে
                  সবচেয়ে সুন্দর স্মৃতি।”
                </blockquote>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Signature */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-[#B8B2A8]">{config.signature}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-[#FAF7F2]">
              {config.myName}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCustomize}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/12 bg-white/[0.03] hover:bg-white/[0.08] text-xs text-[#D7D2CA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>মেসেজ ও ছবি সম্পাদনা</span>
          </button>
        </div>

        {/* Heart-to-heart New Year response */}
        <div className="mt-10 pt-8 border-t border-white/12">
          {reconciliationStatus === 'pending' && (
            <div>
              <p className="text-sm sm:text-base text-[#FAF7F2] font-medium">
                নতুন বছর ২০২৭-এর এই প্রথম প্রহরে, তোমার জন্য সাজানো এই ছোট্ট
                উপহার আর না বলা কথাগুলো কেমন লাগল?
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onUpdateStatus('forgiven')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                >
                  <Heart className="w-4 h-4 shrink-0" />
                  <span>খুব ভালো লেগেছে · শুভ নববর্ষ ২০২৭</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateStatus('hug_needed')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] text-[#EAE5DD] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>আরও একটু ভালোবাসা পাঠাও</span>
                </button>
              </div>
            </div>
          )}

          {reconciliationStatus === 'forgiven' && (
            <div className="bg-rose-500/10 border border-rose-400/25 rounded-xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 p-2 rounded-lg bg-rose-500/20 text-rose-300 shrink-0">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-medium text-[#FAF7F2]">
                      ধন্যবাদ আমার জীবনের এত সুন্দর অংশ হয়ে থাকার জন্য
                    </h2>
                    <p className="mt-1.5 text-sm text-[#DDD7CE] leading-relaxed">
                      ২০২৭-এর শুরুটা এর চেয়ে সুন্দর আর হতে পারত না। তুমি পাশে
                      আছো বলেই প্রতিটি নতুন বছর এতটা আনন্দময় আর অর্থবহ হয়ে ওঠে।
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateStatus('pending')}
                  aria-label="উত্তর পরিবর্তন করুন"
                  className="p-2 text-[#A7A198] hover:text-white transition-colors shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {reconciliationStatus === 'hug_needed' && (
            <div className="bg-amber-500/10 border border-amber-300/25 rounded-xl p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-lg">
                  <h2 className="text-base sm:text-lg font-medium text-[#FAF7F2]">
                    তোমার জন্য অফুরন্ত ভালোবাসা ও শুভকামনা
                  </h2>
                  <p className="mt-1.5 text-sm text-[#DDD7CE] leading-relaxed">
                    নতুন বছরের প্রতিটি দিন তোমার মুখে এমনই সুন্দর হাসি থাকুক।
                    যতবার ক্লিক করবে, ততবারই তোমার জন্য বুকভরা শুভকামনা পৌঁছে
                    যাবে।
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onSendHug}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>
                        আরও ভালোবাসা নিন{' '}
                        {hugCount > 0 ? `(${hugCount})` : ''}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateStatus('forgiven')}
                      className="px-4 py-2 rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-xs sm:text-sm text-[#FAF7F2] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      শুভ নববর্ষ ২০২৭, ধন্যবাদ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </article>
    </section>
  );
};
