import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/supabase/user";

export const metadata: Metadata = { title: "회원가입 | SweetPotato" };

export default function SignupPage() {
  return (
    <Suspense>
      <SignupContent />
    </Suspense>
  );
}

async function SignupContent() {
  if (await getCurrentUser()) redirect("/");

  return <AuthForm key="signup" mode="signup" />;
}
