import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 서버(페이지, 서버 액션, 라우트)에서 쓰는 Supabase 연결.
// 로그인 정보(세션)를 쿠키에서 읽고 씁니다.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // 페이지를 그리는 중에는 쿠키를 쓸 수 없습니다.
            // 세션 갱신은 proxy.ts가 대신 하므로 무시해도 됩니다.
          }
        },
      },
    },
  );
}
