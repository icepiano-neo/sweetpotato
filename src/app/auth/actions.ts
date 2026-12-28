"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// 내 컴퓨터에서는 .env.local의 주소를, Vercel에서는 자동으로 제공되는 배포 주소를 씁니다.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;

// 폼 아래에 보여줄 결과. email은 실패했을 때 입력값을 되살리는 데 씁니다.
export type AuthState = {
  error?: string;
  success?: string;
  email?: string;
};

// Supabase의 오류 코드를 사용자가 읽을 수 있는 문장으로 바꿉니다.
function toKorean(code: string | undefined) {
  switch (code) {
    case "invalid_credentials":
      return "이메일 또는 비밀번호가 올바르지 않습니다.";
    case "email_not_confirmed":
      return "이메일 인증이 아직 끝나지 않았습니다. 받은 메일의 링크를 눌러 주세요.";
    case "user_already_exists":
    case "email_exists":
      return "이미 가입된 이메일입니다. 로그인해 주세요.";
    case "weak_password":
      return "비밀번호가 너무 쉽습니다. 더 복잡하게 만들어 주세요.";
    case "email_address_invalid":
      return "사용할 수 없는 이메일 주소입니다.";
    case "email_address_not_authorized":
      return "이 주소로는 인증 메일을 보낼 수 없습니다. Supabase 메일 설정을 확인해 주세요.";
    case "over_email_send_rate_limit":
      return "인증 메일을 너무 많이 보냈습니다. 잠시 후 다시 시도해 주세요.";
    case "over_request_rate_limit":
      return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";
    default:
      return "문제가 생겼습니다. 잠시 후 다시 시도해 주세요.";
  }
}

export async function signup(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

  // 브라우저 검사는 우회할 수 있으므로 서버에서도 다시 검사합니다.
  if (!email.includes("@")) {
    return { error: "이메일을 올바르게 입력해 주세요.", email };
  }
  if (password.length < 8) {
    return { error: "비밀번호는 8자 이상이어야 합니다.", email };
  }
  if (password !== passwordConfirm) {
    return { error: "비밀번호가 서로 다릅니다.", email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/confirm`,
    },
  });

  if (error) {
    return { error: toKorean(error.code), email };
  }

  // 이메일 인증을 끈 프로젝트라면 가입 즉시 로그인됩니다.
  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/");
  }

  return {
    success:
      "인증 메일을 확인해 주세요. 메일의 링크를 누르면 가입이 끝납니다. 이미 가입한 이메일이라면 메일이 오지 않으니 로그인해 주세요.",
  };
}

export async function login(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "이메일과 비밀번호를 모두 입력해 주세요.", email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: toKorean(error.code), email };
  }

  // 헤더의 로그인 상태까지 새로 그린 뒤 홈으로 이동합니다.
  revalidatePath("/", "layout");
  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  // local: 지금 이 브라우저에서만 로그아웃합니다.
  await supabase.auth.signOut({ scope: "local" });

  revalidatePath("/", "layout");
  redirect("/");
}
