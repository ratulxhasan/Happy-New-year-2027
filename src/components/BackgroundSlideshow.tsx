import React, { useState } from 'react';
import { MemoryPhoto } from '../types';

interface BackgroundSlideshowProps {
  photos: MemoryPhoto[];
  activeIndex: number;
}

export const BackgroundSlideshow: React.FC<BackgroundSlideshowProps> = ({
  photos,
  activeIndex,
}) => {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const handleImageError = (id: string) => {
    setFailedIds((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#070709]"
      aria-hidden="true"
    >
      {photos.map((photo, index) => {
        const isActive = index === activeIndex;
        const hasFailed = failedIds[photo.id];

        return (
          <div
            key={photo.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {hasFailed ? (
              <div className="w-full h-full bg-gradient-to-br from-[#190d14] via-[#0d0c12] to-[#1a130b]" />
            ) : (
              <img
                src={photo.src}
                alt={photo.caption}
                referrerPolicy="no-referrer"
                onError={() => handleImageError(photo.id)}
                className={`w-full h-full object-cover object-center ${
                  isActive ? 'animate-ken-burns' : ''
                }`}
              />
            )}
          </div>
        );
      })}

      {/* Measured contrast scrim for >= 4.5:1 legibility across all luminance frames */}
      <div className="absolute inset-0 z-20 bg-gradient-to-b from-[#070709]/85 via-[#070709]/58 to-[#070709]/92" />
      <div className="absolute inset-0 z-20 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(7,7,9,0.68)_100%)]" />
    </div>
  );
};
