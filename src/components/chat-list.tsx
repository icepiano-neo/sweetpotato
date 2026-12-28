import Link from "next/link";
import { formatDateTime, type Chat } from "@/lib/chats";

export function NeedsReplyBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white">
      <span aria-hidden>🔔</span>
      답변 필요
    </span>
  );
}

// 등록자에게는 "질문자 1"로, 질문자에게는 물품 제목으로 보여줍니다.
export function ChatList({ chats, userId }: { chats: Chat[]; userId: string }) {
  return (
    <ul className="divide-y divide-stone-200 border-y border-stone-200">
      {chats.map((chat) => {
        const isSeller = chat.seller_id === userId;
        return (
          <li key={chat.id}>
            <Link
              href={`/chats/${chat.id}`}
              className="block px-2 py-4 hover:bg-stone-50"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 truncate font-bold">
                  {isSeller ? `질문자 ${chat.buyer_number}` : chat.posts.title}
                </span>
                {isSeller && chat.needs_reply && <NeedsReplyBadge />}
              </div>
              <p className="mt-1 truncate text-stone-700">{chat.last_message}</p>
              <time
                dateTime={chat.last_message_at}
                className="mt-1 block text-sm text-stone-500"
              >
                {formatDateTime(chat.last_message_at)}
              </time>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
