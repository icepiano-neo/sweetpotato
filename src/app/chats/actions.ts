"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/user";

export type MessageFormState = {
  error?: string;
  // 실패했을 때 쓰던 내용을 되살립니다.
  body?: string;
};

function readBody(formData: FormData) {
  const body = String(formData.get("body") ?? "")
    .replace(/\r\n/g, "\n")
    .trim();
  const error =
    body.length < 1 || body.length > 1000
      ? "메시지는 1~1000자로 입력해 주세요."
      : undefined;
  return { body, error };
}

// 물품에 처음 문의하기. 채팅방이 이미 있으면 그 방에 이어서 보냅니다.
export async function askSeller(
  postId: number,
  _prevState: MessageFormState,
  formData: FormData,
): Promise<MessageFormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { body, error } = readBody(formData);
  if (error) return { error, body };

  const supabase = await createClient();
  const { data: chatId, error: dbError } = await supabase.rpc("start_chat", {
    p_post_id: postId,
    p_body: body,
  });
  if (dbError) {
    console.error("askSeller", dbError);
    return { error: "문의를 보내지 못했습니다. 다시 시도해 주세요.", body };
  }

  revalidatePath("/", "layout");
  redirect(`/chats/${chatId}`);
}

// 채팅방에서 메시지 보내기. 질문자와 등록자가 아니면 DB가 거절합니다.
export async function sendMessage(
  chatId: number,
  _prevState: MessageFormState,
  formData: FormData,
): Promise<MessageFormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { body, error } = readBody(formData);
  if (error) return { error, body };

  const supabase = await createClient();
  const { error: dbError } = await supabase
    .from("messages")
    .insert({ chat_id: chatId, body });
  if (dbError) {
    console.error("sendMessage", dbError);
    return { error: "메시지를 보내지 못했습니다. 다시 시도해 주세요.", body };
  }

  revalidatePath("/", "layout");
  return {};
}
