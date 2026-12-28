import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { sendMessage } from "@/app/chats/actions";
import { NeedsReplyBadge } from "@/components/chat-list";
import { MessageForm } from "@/components/message-form";
import { ScrollToLatest } from "@/components/scroll-to-latest";
import { formatDateTime, getChat, getMessages } from "@/lib/chats";
import { getCurrentUser } from "@/lib/supabase/user";

export const metadata: Metadata = { title: "채팅 | SweetPotato" };

export default function ChatPage({ params }: PageProps<"/chats/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-8">
      <Link href="/chats" className="text-sm text-stone-600 hover:underline">
        ← 채팅 목록으로
      </Link>
      <Suspense
        fallback={<p className="py-10 text-stone-500">불러오는 중...</p>}
      >
        <ChatRoom params={params} />
      </Suspense>
    </main>
  );
}

async function ChatRoom({ params }: Pick<PageProps<"/chats/[id]">, "params">) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // 질문자나 등록자가 아니면 DB가 돌려주지 않아 "없는 화면"이 됩니다.
  const chat = await getChat(id);
  if (!chat) notFound();

  const messages = await getMessages(chat.id);
  const isSeller = chat.seller_id === user.id;
  const partner = isSeller ? `질문자 ${chat.buyer_number}` : "등록자";

  return (
    <>
      <div className="mt-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold">{partner}</h1>
          <Link
            href={`/posts/${chat.post_id}`}
            className="mt-1 block break-words text-brand hover:underline"
          >
            {chat.posts.title}
          </Link>
        </div>
        {isSeller && chat.needs_reply && <NeedsReplyBadge />}
      </div>

      <ol
        aria-label="메시지"
        tabIndex={0}
        className="my-5 flex h-[55dvh] flex-col gap-4 overflow-y-auto rounded-xl bg-stone-100 p-4"
      >
        {messages.map((message) => {
          const isMine = message.sender_id === user.id;
          return (
            <li
              key={message.id}
              className={`flex max-w-[80%] flex-col ${
                isMine ? "items-end self-end" : "items-start self-start"
              }`}
            >
              <span className="sr-only">{isMine ? "나" : partner}</span>
              <p
                className={`max-w-full whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 ${
                  isMine ? "bg-brand text-white" : "bg-white"
                }`}
              >
                {message.body}
              </p>
              <time
                dateTime={message.created_at}
                className="mt-1 text-xs text-stone-600"
              >
                {formatDateTime(message.created_at)}
              </time>
            </li>
          );
        })}
        <ScrollToLatest messageId={messages.at(-1)?.id} />
      </ol>

      <MessageForm
        key={chat.id}
        action={sendMessage.bind(null, chat.id)}
        label="메시지"
        placeholder="메시지를 입력하세요"
        buttonText="보내기"
      />
    </>
  );
}
