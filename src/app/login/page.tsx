import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/supabase/user";

export const metadata: Metadata = { title: "로그인 | SweetPotato" };

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <Suspense>
      <LoginContent {...props} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: PageProps<"/login">) {
  if (await getCurrentUser()) redirect("/");

  const { error } = await searchParams;

  return (
    <AuthForm
      key="login"
      mode="login"
      notice={
        error === "confirm"
          ? "인증 링크를 처리하지 못했습니다. 이미 인증했다면 로그인해 주세요. 안 된다면 가입했던 브라우저에서 링크를 열어 주세요."
          : undefined
      }
    />
  );
}
