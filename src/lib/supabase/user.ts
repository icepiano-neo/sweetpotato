import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// 지금 로그인한 사용자를 돌려줍니다. 로그인하지 않았으면 null입니다.
// 이 함수를 쓰는 컴포넌트는 <Suspense>로 감싸야 합니다.
export async function getCurrentUser() {
  // Supabase가 토큰 만료를 확인하며 현재 시각을 읽으므로,
  // 미리 만들어 두지 말고 요청이 올 때 실행하라고 알려줍니다.
  await io();

  const supabase = await createClient();
  // 쿠키는 위조될 수 있으므로 getClaims로 검증된 정보만 믿습니다.
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;

  return { id: data.claims.sub, email: data.claims.email };
}
