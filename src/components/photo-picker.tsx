"use client";

import Image from "next/image";
import { useState } from "react";
import { MAX_PHOTOS, newImagePath } from "@/lib/images";
import { resizeImage } from "@/lib/resize-image";

export type Photo = {
  path: string;
  // 미리보기 주소
  url: string;
  // 새로 고른 사진의 파일 내용. 이미 저장된 사진에는 없습니다.
  blob?: Blob;
};

export function PhotoPicker({
  userId,
  photos,
  onChange,
  disabled,
}: {
  userId: string;
  photos: Photo[];
  onChange: (photos: Photo[]) => void;
  disabled: boolean;
}) {
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState("");
  const locked = disabled || working;

  async function addFiles(files: File[]) {
    const room = MAX_PHOTOS - photos.length;
    setWorking(true);
    setMessage("");

    const results = await Promise.allSettled(
      files.slice(0, room).map(async (file): Promise<Photo> => {
        const blob = await resizeImage(file);
        return {
          path: newImagePath(userId),
          url: URL.createObjectURL(blob),
          blob,
        };
      }),
    );
    const added = results.flatMap((result) =>
      result.status === "fulfilled" ? [result.value] : [],
    );

    onChange([...photos, ...added]);
    setWorking(false);
    if (files.length > room) {
      setMessage(`사진은 ${MAX_PHOTOS}장까지 올릴 수 있어서 일부는 빠졌어요.`);
    } else if (added.length < files.length) {
      setMessage("열 수 없는 사진이 있어요. JPG나 PNG 사진으로 올려 주세요.");
    }
  }

  function remove(photo: Photo) {
    if (photo.blob) URL.revokeObjectURL(photo.url);
    onChange(photos.filter((item) => item.path !== photo.path));
    setMessage("");
  }

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">
        사진 ({photos.length}/{MAX_PHOTOS}){" "}
        <span className="text-stone-500">
          없어도 글을 올릴 수 있어요
        </span>
      </legend>

      <ul className="flex flex-wrap gap-3">
        {photos.map((photo, index) => (
          <li key={photo.path} className="relative h-24 w-24">
            <Image
              src={photo.url}
              alt={`고른 사진 ${index + 1}`}
              fill
              sizes="96px"
              unoptimized={Boolean(photo.blob)}
              className="rounded-lg border border-stone-200 object-cover"
            />
            {index === 0 && (
              <span className="absolute inset-x-0 bottom-0 rounded-b-lg bg-black/60 py-0.5 text-center text-xs text-white">
                대표 사진
              </span>
            )}
            <button
              type="button"
              disabled={locked}
              onClick={() => remove(photo)}
              aria-label={`사진 ${index + 1} 빼기`}
              className="absolute -right-2 -top-2 h-7 w-7 rounded-full bg-stone-900 text-sm text-white disabled:opacity-60"
            >
              ✕
            </button>
          </li>
        ))}

        {photos.length < MAX_PHOTOS && (
          <li>
            <label
              className={`flex h-24 w-24 flex-col items-center justify-center rounded-lg border border-dashed border-stone-400 text-sm text-stone-600 focus-within:ring-2 focus-within:ring-brand/40 ${
                locked ? "opacity-60" : "cursor-pointer hover:bg-stone-50"
              }`}
            >
              {working ? "준비 중..." : "＋ 사진 추가"}
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={locked}
                className="sr-only"
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  // 같은 사진을 다시 고를 수 있게 비웁니다.
                  event.target.value = "";
                  if (files.length > 0) addFiles(files);
                }}
              />
            </label>
          </li>
        )}
      </ul>

      <p aria-live="polite" className="mt-2 text-sm text-red-600">
        {message}
      </p>
    </fieldset>
  );
}
