import { io } from "next/cache";
import type { Category } from "@/lib/item-kinds";
import type { PostStatus } from "@/lib/post-status";
import { createClient } from "@/lib/supabase/server";

export type Post = {
  id: number;
  author_id: string;
  title: string;
  price: number;
  description: string;
  photos: string[];
  ai_image: string | null;
  category: Category;
  status: PostStatus;
  views: number;
  created_at: string;
};

const COLUMNS =
  "id, author_id, title, price, description, photos, ai_image, category, status, views, created_at";

// 최신 글 50개를 가져옵니다. 검색어가 있으면 제목에 들어 있는 글만,
// 분류가 있으면 그 분류의 글만 찾습니다.
export async function getPosts(
  search = "",
  category?: Category,
): Promise<Post[]> {
  await io();
  const supabase = await createClient();
  let query = supabase
    .from("posts")
    .select(COLUMNS)
    .order("id", { ascending: false })
    .limit(50);
  if (search) {
    // *나 ( 같은 특수 기호도 글자 그대로 찾도록 앞에 \를 붙입니다.
    const literal = search.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
    // imatch: 대소문자를 구분하지 않고 찾기
    query = query.filter("title", "imatch", literal);
  }
  if (category) query = query.eq("category", category);
  const { data, error } = await query;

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
