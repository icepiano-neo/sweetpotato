"use client";

import Image from "next/image";
import { useState } from "react";
import { SoldOverlay } from "@/components/status-badge";
import { imageUrl } from "@/lib/images";

// 큰 사진 하나와, 눌러서 바꿀 수 있는 작은 사진들입니다.
export function PhotoGallery({
  photos,
  title,
  sold,
}: {
  photos: string[];
  title: string;
  sold: boolean;
}) {
  const [selected, setSelected] = useState(0);
  const current = photos[selected] ?? photos[0];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-xl bg-stone-100">
        <Image
          key={current}
          src={imageUrl(current)}
          alt={`${title} 사진`}
          fill
          preload
          sizes="(max-width: 672px) 100vw, 672px"
          className="object-contain"
        />
        {sold && <SoldOverlay className="text-5xl sm:text-7xl" />}
      </div>

      {photos.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {photos.map((path, index) => (
            <li key={path}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`사진 ${index + 1} 크게 보기`}
                aria-pressed={path === current}
                className={`relative block aspect-square w-full overflow-hidden rounded-lg border-2 ${
                  path === current ? "border-brand" : "border-transparent"
                }`}
              >
                <Image
                  src={imageUrl(path)}
                  alt=""
                  fill
                  sizes="130px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
