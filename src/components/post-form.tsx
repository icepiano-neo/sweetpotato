"use client";

import {
  useActionState,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPost, updatePost, type PostFormState } from "@/app/posts/actions";
import { PhotoPicker, type Photo } from "@/components/photo-picker";
import { IMAGE_BUCKET, imageUrl } from "@/lib/images";
import type { Post } from "@/lib/posts";
import { createClient } from "@/lib/supabase/client";

const inputClass =
  "w-full rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

function savedPhotos(post?: Post): Photo[] {
  return (post?.photos ?? []).map((path) => ({ path, url: imageUrl(path) }));
}

// post를 넘기면 수정, 넘기지 않으면 새 글 쓰기입니다.
export function PostForm({ userId, post }: { userId: string; post?: Post }) {
  const id = useId();
  const [photos, setPhotos] = useState(() => savedPhotos(post));
  // 이미 올린 사진. 저장에 실패해 다시 누를 때 두 번 올리지 않습니다.
  const uploaded = useRef(new Set<string>());
  const saved = useRef(false);

  const [state, formAction, pending] = useActionState<PostFormState, FormData>(
    async (prevState, formData) => {
      // 1. 새 사진을 브라우저에서 Supabase로 바로 올립니다.
      const storage = createClient().storage.from(IMAGE_BUCKET);
      const results = await Promise.all(
        photos.map(async ({ path, blob }) => {
          if (!blob || uploaded.current.has(path)) return true;
          const { error } = await storage.upload(path, blob, {
            contentType: "image/jpeg",
          });
          if (!error) uploaded.current.add(path);
          return !error;
        }),
      );
      if (results.includes(false)) {
        return {
          error: "사진을 올리지 못했습니다. 다시 시도해 주세요.",
          values: {
            title: String(formData.get("title")),
            price: String(formData.get("price")),
            description: String(formData.get("description")),
          },
        };
      }

      // 2. 사진의 경로만 글과 함께 서버로 보냅니다.
      formData.set("photos", JSON.stringify(photos.map(({ path }) => path)));
      saved.current = true;
      const result = post
        ? await updatePost(post.id, prevState, formData)
        : await createPost(prevState, formData);
      if (result?.error) saved.current = false;
      return result ?? {};
    },
    {},
  );
  const values = state.values ?? post;

  // 저장하고 떠난 뒤 이 화면에 다시 왔을 때 지난 사진이 남지 않게 합니다.
  useLayoutEffect(
    () => () => {
      if (!saved.current) return;
      saved.current = false;
      setPhotos(savedPhotos(post));
    },
    [post],
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <PhotoPicker
        userId={userId}
        photos={photos}
        onChange={setPhotos}
        disabled={pending}
      />

      <div>
        <label htmlFor={`${id}-title`} className="mb-2 block text-sm font-medium">
          제목
        </label>
        <input
          id={`${id}-title`}
          name="title"
          defaultValue={values?.title}
          maxLength={60}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor={`${id}-price`} className="mb-2 block text-sm font-medium">
          가격(원) <span className="text-stone-500">0원은 나눔으로 표시돼요</span>
        </label>
        <input
          id={`${id}-price`}
          name="price"
          type="number"
          min={0}
          max={1000000000}
          step={1}
          defaultValue={values?.price}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor={`${id}-description`}
          className="mb-2 block text-sm font-medium"
        >
          자세한 설명
        </label>
        <textarea
          id={`${id}-description`}
          name="description"
          rows={8}
          defaultValue={values?.description}
          maxLength={2000}
          required
          placeholder="물건 상태, 사용 기간, 거래하고 싶은 장소를 적어 주세요."
          className={inputClass}
        />
      </div>

      <p aria-live="polite" className="text-sm text-red-600">
        {state.error}
      </p>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand py-3 font-bold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {pending
          ? photos.length > 0
            ? "저장 중..."
            : "저장 중... 그림을 만들면 시간이 조금 걸려요"
          : post
            ? "수정하기"
            : "올리기"}
      </button>
    </form>
  );
}
