"use client";

import { useActionState, useId } from "react";
import { createPost, updatePost, type PostFormState } from "@/app/posts/actions";
import type { Post } from "@/lib/posts";

const inputClass =
  "w-full rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

// post를 넘기면 수정, 넘기지 않으면 새 글 쓰기입니다.
export function PostForm({ post }: { post?: Post }) {
  const id = useId();
  const [state, formAction, pending] = useActionState<PostFormState, FormData>(
    post ? updatePost.bind(null, post.id) : createPost,
    {},
  );
  const values = state.values ?? post;

  return (
    <form action={formAction} className="flex flex-col gap-5">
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
        {pending ? "저장 중..." : post ? "수정하기" : "올리기"}
      </button>
    </form>
  );
}
