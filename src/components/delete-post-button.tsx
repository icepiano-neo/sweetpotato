"use client";

import { useActionState, useLayoutEffect, useState } from "react";
import { deletePost } from "@/app/posts/actions";

// 실수로 지우지 않도록 한 번 더 물어봅니다.
export function DeletePostButton({ id }: { id: number }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState<{ error?: string }>(
    () => deletePost(id),
    {},
  );

  // 다른 화면으로 떠나면 확인 상태를 닫습니다.
  useLayoutEffect(() => () => setConfirming(false), []);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
      >
        삭제
      </button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2 text-sm">
      <span>정말 삭제할까요? 받은 채팅도 함께 지워지고 되돌릴 수 없어요.</span>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-60"
      >
        {pending ? "삭제 중..." : "삭제하기"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => setConfirming(false)}
        className="rounded-lg border border-stone-300 px-4 py-2 font-medium hover:bg-stone-100"
      >
        취소
      </button>
      {state.error && (
        <p role="alert" className="w-full text-red-600">
          {state.error}
        </p>
      )}
    </form>
  );
}
