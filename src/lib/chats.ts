import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type Chat = {
  id: number;
  post_id: number;
  seller_id: string;
  buyer_id: string;
  buyer_number: number;
  last_message: string;
  last_message_at: string;
  // 질문자가 마지막으로 말해서 등록자의 답변을 기다리는 중
  needs_reply: boolean;
  posts: { title: string };
};

export type Message = {
  id: number;
  sender_id: string;
  body: string;
  created_at: string;
};

const COLUMNS =
  "id, post_id, seller_id, buyer_id, buyer_number, last_message, last_message_at, needs_reply, posts(title)";

// 내가 볼 수 있는 채팅방을 최근 순으로 가져옵니다.
// 질문자와 등록자가 아닌 사람의 채팅방은 DB가 아예 돌려주지 않습니다.
export async function getChats(postId?: number): Promise<Chat[]> {
  await io();
  const supabase = await createClient();
  let query = supabase
    .from("chats")
    .select(COLUMNS)
    .not("last_message_at", "is", null)
    .order("last_message_at", { ascending: false })
    .limit(200);
  if (postId !== undefined) query = query.eq("post_id", postId);

  const { data, error } = await query.overrideTypes<Chat[], { merge: false }>();
  if (error) throw new Error(`채팅 목록을 불러오지 못했습니다: ${error.message}`);
  return data;
}

// 채팅방 하나를 가져옵니다. 없거나 볼 수 없으면 null입니다.
export async function getChat(id: string): Promise<Chat | null> {
  if (!/^\d{1,15}$/.test(id)) return null;

  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chats")
    .select(COLUMNS)
    .eq("id", Number(id))
    .maybeSingle()
    .overrideTypes<Chat, { merge: false }>();

  if (error) throw new Error(`채팅을 불러오지 못했습니다: ${error.message}`);
  return data;
}

// 최근 메시지 200개를 오래된 것부터 돌려줍니다.
export async function getMessages(chatId: number): Promise<Message[]> {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("id, sender_id, body, created_at")
    .eq("chat_id", chatId)
    .order("id", { ascending: false })
    .limit(200);

  if (error) throw new Error(`메시지를 불러오지 못했습니다: ${error.message}`);
  return data.reverse();
}

// 머리글에 쓰는 정보: 답변할 채팅 수와 마지막 메시지 시간
export async function getChatStatus(userId: string) {
  await io();
  const supabase = await createClient();
  const [unanswered, latest] = await Promise.all([
    supabase
      .from("chats")
      .select("id", { count: "exact", head: true })
      .eq("seller_id", userId)
      .eq("needs_reply", true),
    supabase
      .from("chats")
      .select("last_message_at")
      .not("last_message_at", "is", null)
      .order("last_message_at", { ascending: false })
      .limit(1),
  ]);

  // 숫자를 못 가져와도 다른 화면은 쓸 수 있어야 합니다.
  if (unanswered.error || latest.error) {
    console.error("getChatStatus", unanswered.error ?? latest.error);
  }
  return {
    unanswered: unanswered.count ?? 0,
    latest: (latest.data?.[0]?.last_message_at as string | undefined) ?? null,
  };
}

export function formatDateTime(date: string) {
  return new Date(date).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    dateStyle: "medium",
    timeStyle: "short",
  });
}
