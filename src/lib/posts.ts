import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type Post = {
  id: number;
  author_id: string;
  title: string;
  price: number;
  description: string;
  photos: string[];
  ai_image: string | null;
  views: number;
  created_at: string;
};

const COLUMNS =
  "id, author_id, title, price, description, photos, ai_image, views, created_at";

// 최신 글 50개를 가져옵니다.
export async function getPosts(): Promise<Post[]> {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(COLUMNS)
    .order("id", { ascending: false })
    .limit(50);

  if (error) throw new Error(`거래글 목록을 불러오지 못했습니다: ${error.message}`);
  return data;
}

// 글 하나를 가져옵니다. 없으면 null입니다.
export async function getPost(id: string): Promise<Post | null> {
  // 주소에는 아무 글자나 올 수 있으므로 숫자인지 먼저 확인합니다.
  if (!/^\d{1,15}$/.test(id)) return null;

  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(COLUMNS)
    .eq("id", Number(id))
    .maybeSingle();

  if (error) throw new Error(`거래글을 불러오지 못했습니다: ${error.message}`);
  return data;
}

export function formatPrice(price: number) {
  return price === 0 ? "나눔" : `${price.toLocaleString("ko-KR")}원`;
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
