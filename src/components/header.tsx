import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/auth/actions";
import { ChatRefresher } from "@/components/chat-refresher";
import { getChatStatus } from "@/lib/chats";
import { getCurrentUser } from "@/lib/supabase/user";

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-cream/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="shrink-0 text-xl font-extrabold text-brand">
          🍠 SweetPotato
        </Link>
        {/* 로그인 상태는 사람마다 다르므로, 나머지를 먼저 보여주고 나중에 채웁니다. */}
        <Suspense>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();

  if (user) {
    const { unanswered, latest } = await getChatStatus(user.id);
    return (
      <div className="flex min-w-0 items-center gap-3 text-sm sm:gap-4">
        <ChatRefresher latest={latest} />
        <span className="hidden truncate text-stone-600 sm:inline">{user.email}</span>
        <Link
          href="/chats"
          className="flex shrink-0 items-center gap-1.5 whitespace-nowrap font-medium hover:underline"
        >
          채팅
          {unanswered > 0 && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
              <span aria-hidden>🔔 </span>
              <span className="sr-only">답변 필요 </span>
              {unanswered}
            </span>
          )}
        </Link>
        <form action={logout}>
          <button
            type="submit"
            className="whitespace-nowrap rounded-lg border border-stone-300 px-3 py-2 font-medium sm:px-4 hover:bg-stone-100"
          >
            로그아웃
          </button>
        </form>
      </div>
    );
  }

  return (
    <nav className="flex items-center gap-2 whitespace-nowrap text-sm font-medium">
      <Link href="/login" className="rounded-lg px-3 py-2 hover:bg-stone-100">
        로그인
      </Link>
      <Link
        href="/signup"
        className="rounded-lg bg-brand px-4 py-2 text-white hover:bg-brand-dark"
      >
        회원가입
      </Link>
    </nav>
  );
}
