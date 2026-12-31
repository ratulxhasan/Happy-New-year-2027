import React from 'react';
import { QUIET_PROMISES } from '../data/defaults';

export const PromisesSection: React.FC = () => {
  return (
    <section
      id="promises"
      className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16"
    >
      <div className="pb-8 border-b border-white/12">
        <p className="text-xs text-[#B8B2A8] tracking-wide">
          ২০২৭ · আমাদের নতুন শুরু
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#FAF7F2]">
          নতুন বছরের জন্য কয়েকটি নীরব প্রতিশ্রুতি
        </h2>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {QUIET_PROMISES.map((item) => (
          <div
            key={item.number}
            className="bg-[#0F0F14]/75 backdrop-blur-md border border-white/10 rounded-2xl p-6 sm:p-8"
          >
            <p className="font-display text-lg font-semibold text-rose-300">
              {item.number}
            </p>
            <h3 className="mt-2 text-lg sm:text-xl font-semibold text-[#FAF7F2]">
              {item.title}
            </h3>
            <p className="mt-2.5 text-sm sm:text-[15px] text-[#D7D2CA] leading-[1.8]">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
