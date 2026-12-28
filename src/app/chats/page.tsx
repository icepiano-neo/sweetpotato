import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ParallaxComponent } from "@/components/ui/parallax-scrolling";
import { ChatList } from "@/components/chat-list";
import { getChats, type Chat } from "@/lib/chats";
import { getCurrentUser } from "@/lib/supabase/user";

export const metadata: Metadata = { title: "채팅 | SweetPotato" };

export default function ChatsPage() {
  return (
    <>
      <ParallaxComponent compact title="채팅" />
      <main className="mx-auto w-full max-w-2xl px-5 py-10">
        <Suspense fallback={<p className="text-stone-500">불러오는 중...</p>}>
          <MyChats />
        </Suspense>
      </main>
    </>
  );
}

async function MyChats() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const chats = await getChats();
  const asked = chats.filter((chat) => chat.buyer_id === user.id);

  // 받은 문의는 물품별로 묶습니다.
  const received = new Map<number, Chat[]>();
  for (const chat of chats) {
    if (chat.seller_id !== user.id) continue;
    received.set(chat.post_id, [...(received.get(chat.post_id) ?? []), chat]);
  }

  return (
    <div className="flex flex-col gap-12">
      <section>
        <h2 className="mb-4 text-lg font-bold">내 물품에 온 문의</h2>
        {received.size === 0 && (
          <p className="text-stone-500">아직 받은 문의가 없어요.</p>
        )}
        <div className="flex flex-col gap-8">
          {[...received].map(([postId, postChats]) => (
            <div key={postId}>
              <h3 className="mb-2 break-words">
                <Link
                  href={`/posts/${postId}`}
                  className="font-medium text-brand hover:underline"
                >
                  {postChats[0].posts.title}
                </Link>{" "}
                <span className="text-sm text-stone-500">
                  문의 {postChats.length}개
                </span>
              </h3>
              <ChatList chats={postChats} userId={user.id} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-bold">내가 문의한 채팅</h2>
        {asked.length > 0 ? (
          <ChatList chats={asked} userId={user.id} />
        ) : (
          <p className="text-stone-500">아직 문의한 물품이 없어요.</p>
        )}
      </section>
    </div>
  );
}
