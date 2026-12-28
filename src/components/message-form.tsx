"use client";

import { useActionState, useId } from "react";
import type { MessageFormState } from "@/app/chats/actions";

export function MessageForm({
  action,
  label,
  placeholder,
  buttonText,
}: {
  action: (
    prevState: MessageFormState,
    formData: FormData,
  ) => Promise<MessageFormState>;
  label: string;
  placeholder: string;
  buttonText: string;
}) {
  const id = useId();
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <div className="flex items-end gap-2">
        <textarea
          id={id}
          name="body"
          rows={2}
          maxLength={1000}
          required
          defaultValue={state.body}
          placeholder={placeholder}
          onKeyDown={(event) => {
            // Enter는 보내기, Shift+Enter는 줄바꿈입니다.
            // 한글을 조합하는 중의 Enter는 글자를 완성하는 것이므로 보내지 않습니다.
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              if (!pending) event.currentTarget.form?.requestSubmit();
            }
          }}
          className="min-w-0 flex-1 resize-none rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-lg bg-brand px-5 py-3 font-bold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "보내는 중..." : buttonText}
        </button>
      </div>
      <p aria-live="polite" className="mt-2 text-sm text-red-600">
        {state.error}
      </p>
    </form>
  );
}
