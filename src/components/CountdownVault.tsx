import React from 'react';
import { Lock, Music, Pause, Play } from 'lucide-react';
import { LetterConfig } from '../types';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface CountdownVaultProps {
  config: LetterConfig;
  timeLeft: TimeLeft;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
}

function padTwo(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

export const CountdownVault: React.FC<CountdownVaultProps> = ({
  config,
  timeLeft,
  isPlayingMusic,
  onToggleMusic,
}) => {
  const units = [
    { label: 'দিন', value: padTwo(timeLeft.days) },
    { label: 'ঘণ্টা', value: padTwo(timeLeft.hours) },
    { label: 'মিনিট', value: padTwo(timeLeft.minutes) },
    { label: 'সেকেন্ড', value: padTwo(timeLeft.seconds) },
  ];

  return (
    <section
      id="letter"
      className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16"
    >
      <div className="bg-[#0F0F14]/82 backdrop-blur-xl border border-white/14 rounded-2xl p-6 sm:p-10 md:p-12 shadow-2xl">
        {/* Unboxed editorial metadata line */}
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-amber-200/85 tracking-wide">
          <Lock className="w-3.5 h-3.5 shrink-0 text-amber-300/90" />
          <span>০১-০১-২০২৭ · ঠিক রাত ০০:০০ টায় খুলবে</span>
        </div>

        <h1
          className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-[#FAF7F2] leading-[1.22] tracking-tight"
          style={{ textWrap: 'balance' }}
        >
          নতুন বছরের অপেক্ষায়, {config.herName}
        </h1>

        <p className="mt-5 text-[15.5px] sm:text-base text-[#DED9D0] leading-[1.85] max-w-2xl">
          {config.lockedTeaser}
        </p>

        {/* Live Tabular Countdown ending at 00:00 1-1-2027 */}
        <div className="mt-8 pt-8 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <p className="text-xs sm:text-sm text-[#B8B2A8]">
              কাউন্টডাউন শেষ হবে · ০০:০০ · ০১-০১-২০২৭
            </p>
          </div>
          <div className="grid grid-cols-4 gap-3 sm:gap-5">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="bg-white/[0.04] border border-white/12 rounded-xl py-4 sm:py-5 px-2 text-center"
              >
                <div className="font-mono-tabular text-2xl sm:text-4xl md:text-5xl font-medium text-[#FAF7F2] tracking-tight">
                  {unit.value}
                </div>
                <div className="mt-1.5 text-xs sm:text-sm text-[#B8B2A8]">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Locked items notice */}
        <p className="mt-6 text-xs sm:text-sm text-[#A7A198] leading-relaxed">
          হৃদয়ের চিঠি, আমাদের প্রিয় মুহূর্তগুলোর অ্যালবাম এবং ২০২৭-এর প্রতিশ্রুতিগুলো
          রাত ০০:০০ না বাজা পর্যন্ত লক করা থাকবে।
        </p>

        {/* Primary Action: Romantic Song */}
        <div className="mt-7 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onToggleMusic}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
          >
            {isPlayingMusic ? (
              <>
                <Pause className="w-4 h-4 shrink-0" />
                <span>ভালোবাসার সুর থামান</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 shrink-0" />
                <span>ভালোবাসার সুর চালু করুন</span>
              </>
            )}
          </button>

          <span className="inline-flex items-center gap-2 text-xs text-[#B8B2A8]">
            <Music className="w-3.5 h-3.5 text-rose-300/80 shrink-0" />
            <span className="truncate max-w-[220px]">{config.songTitle}</span>
          </span>
        </div>
      </div>
    </section>
  );
};
