import { createBrowserClient } from "@supabase/ssr";

// 브라우저에서 쓰는 Supabase 연결. 사진을 바로 올릴 때 씁니다.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
