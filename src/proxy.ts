import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// 페이지 요청이 들어올 때마다 가장 먼저 실행됩니다.
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  // 이미지 같은 정적 파일에는 실행하지 않습니다.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
