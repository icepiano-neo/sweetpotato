"use client";

import { useState, useTransition } from "react";
import { updatePostStatus } from "@/app/posts/actions";
import { POST_STATUSES, type PostStatus } from "@/lib/post-status";

// 글쓴이에게만 보이는 판매 상태 변경 버튼입니다.
export function StatusPicker({
  postId,
  status,
}: {
  postId: number;
  status: PostStatus;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function change(next: PostStatus) {
    startTransition(async () => {
      const result = await updatePostStatus(postId, next);
      setError(result.error);
    });
  }

  return (
    <div>
      <p id={`status-${postId}`} className="mb-2 text-sm font-medium">
        판매 상태
      </p>
      <div
        role="group"
        aria-labelledby={`status-${postId}`}
        className="flex flex-wrap gap-2"
      >
        {Object.entries(POST_STATUSES).map(([value, label]) => {
          const selected = value === status;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              disabled={pending}
              onClick={() => {
                if (!selected) change(value as PostStatus);
              }}
              className={`rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-60 ${
                selected
                  ? "border-brand bg-brand text-white"
                  : "border-stone-300 hover:bg-stone-100"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-2 text-sm text-red-600">
        {error}
      </p>
    </div>
  );
}
