"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup, type AuthState } from "@/app/auth/actions";
import { ParallaxComponent } from "@/components/ui/parallax-scrolling";

const inputClass =
  "w-full rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

// 로그인과 회원가입은 모양이 거의 같아서 하나의 폼을 함께 씁니다.
export function AuthForm({
  mode,
  notice,
}: {
  mode: "login" | "signup";
  notice?: string;
}) {
  const isSignup = mode === "signup";
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    isSignup ? signup : login,
    {},
  );
  const error = state.error ?? (state.success ? undefined : notice);

  return (
    <>
      <ParallaxComponent compact title={isSignup ? "회원가입" : "로그인"} />
      <main className="mx-auto w-full max-w-sm px-5 py-12">
        <form action={formAction} className="flex flex-col gap-5">
          <div>
            <label
              htmlFor={`${mode}-email`}
              className="mb-2 block text-sm font-medium"
            >
              이메일
            </label>
            <input
              id={`${mode}-email`}
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={state.email}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor={`${mode}-password`}
              className="mb-2 block text-sm font-medium"
            >
              비밀번호{isSignup && " (8자 이상)"}
            </label>
            <input
              id={`${mode}-password`}
              name="password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength={isSignup ? 8 : undefined}
              required
              className={inputClass}
            />
          </div>

          {isSignup && (
            <div>
              <label
                htmlFor={`${mode}-password-confirm`}
                className="mb-2 block text-sm font-medium"
              >
                비밀번호 확인
              </label>
              <input
                id={`${mode}-password-confirm`}
                name="passwordConfirm"
                type="password"
                autoComplete="new-password"
                required
                className={inputClass}
              />
            </div>
          )}

          <div aria-live="polite" className="text-sm">
            {error && <p className="text-red-600">{error}</p>}
            {state.success && <p className="text-green-700">{state.success}</p>}
          </div>

          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-brand py-3 font-bold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {pending ? "처리 중..." : isSignup ? "가입하기" : "로그인"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          {isSignup ? "이미 계정이 있나요?" : "아직 계정이 없나요?"}{" "}
          <Link
            href={isSignup ? "/login" : "/signup"}
            className="font-bold text-brand underline-offset-4 hover:underline"
          >
            {isSignup ? "로그인" : "회원가입"}
          </Link>
        </p>
      </main>
    </>
  );
}
