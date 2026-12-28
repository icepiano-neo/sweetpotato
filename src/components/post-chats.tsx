import Link from "next/link";
import { askSeller } from "@/app/chats/actions";
import { ChatList } from "@/components/chat-list";
import { MessageForm } from "@/components/message-form";
import { getChats } from "@/lib/chats";
import type { Post } from "@/lib/posts";

// 물품 상세 화면의 채팅 영역. 보는 사람에 따라 내용이 다릅니다.
export async function PostChats({
  post,
  userId,
}: {
  post: Post;
  userId?: string;
}) {
  if (!userId) {
    return (
      <Link
        href="/login"
        className="block rounded-lg bg-brand py-3 text-center font-bold text-white hover:bg-brand-dark"
      >
        로그인하고 채팅으로 문의하기
      </Link>
    );
  }

  const chats = await getChats(post.id);

  if (userId === post.author_id) {
    return (
      <>
        <h2 className="mb-3 text-lg font-bold">받은 문의 {chats.length}개</h2>
        {chats.length > 0 ? (
          <ChatList chats={chats} userId={userId} />
        ) : (
          <p className="text-stone-500">아직 문의가 없어요.</p>
        )}
      </>
    );
  }

  // 질문자는 물품마다 자기 채팅방이 하나뿐입니다.
  if (chats.length > 0) {
    return (
      <Link
        href={`/chats/${chats[0].id}`}
        className="block rounded-lg bg-brand py-3 text-center font-bold text-white hover:bg-brand-dark"
      >
        문의한 채팅 이어가기
      </Link>
    );
  }

  return (
    <MessageForm
      action={askSeller.bind(null, post.id)}
      label="등록자에게 문의하기 (나와 등록자만 볼 수 있어요)"
      placeholder="아직 구매할 수 있나요?"
      buttonText="문의하기"
    />
  );
}
