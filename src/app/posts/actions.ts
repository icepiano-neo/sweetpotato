"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/user";

export type PostFormState = {
  error?: string;
  // 실패했을 때 입력한 내용을 되살리는 데 씁니다.
  values?: { title: string; price: string; description: string };
};

// 작성과 수정이 같은 규칙을 쓰도록 검사를 한곳에 모았습니다.
function readForm(formData: FormData) {
  const values = {
    title: String(formData.get("title") ?? "").trim(),
    price: String(formData.get("price") ?? "").trim(),
    // 브라우저는 줄바꿈을 두 글자(\r\n)로 보내므로 한 글자로 맞춥니다.
    description: String(formData.get("description") ?? "")
      .replace(/\r\n/g, "\n")
      .trim(),
  };

  let error: string | undefined;
  if (values.title.length < 1 || values.title.length > 60) {
    error = "제목은 1~60자로 입력해 주세요.";
  } else if (
    !/^\d{1,10}$/.test(values.price) ||
    Number(values.price) > 1_000_000_000
  ) {
    error = "가격은 0원부터 10억 원까지 숫자로 입력해 주세요.";
  } else if (values.description.length < 1 || values.description.length > 2000) {
    error = "설명은 1~2000자로 입력해 주세요.";
  }

  return { values, error };
}

// C: 글 쓰기
export async function createPost(
  _prevState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  if (!(await getCurrentUser())) redirect("/login");

  const { values, error } = readForm(formData);
  if (error) return { error, values };

  const supabase = await createClient();
  // 글쓴이(author_id)는 DB가 로그인 정보를 보고 직접 채웁니다.
  const { data, error: dbError } = await supabase
    .from("posts")
    .insert({ ...values, price: Number(values.price) })
    .select("id")
    .single();

  if (dbError) {
    console.error("createPost", dbError);
    return { error: "글을 저장하지 못했습니다. 다시 시도해 주세요.", values };
  }

  revalidatePath("/", "layout");
  redirect(`/posts/${data.id}`);
}

// U: 글 수정
export async function updatePost(
  id: number,
  _prevState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { values, error } = readForm(formData);
  if (error) return { error, values };

  const supabase = await createClient();
  const { data, error: dbError } = await supabase
    .from("posts")
    .update({ ...values, price: Number(values.price) })
    .eq("id", id)
    .eq("author_id", user.id)
    .select("id");

  if (dbError) {
    console.error("updatePost", dbError);
    return { error: "글을 수정하지 못했습니다. 다시 시도해 주세요.", values };
  }
  // 바뀐 줄이 없다면 내 글이 아니거나 이미 지워진 글입니다.
  if (data.length === 0) {
    return { error: "내가 쓴 글만 수정할 수 있습니다.", values };
  }

  revalidatePath("/", "layout");
  redirect(`/posts/${data[0].id}`);
}

// D: 글 삭제
export async function deletePost(id: number): Promise<{ error?: string }> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .delete()
    .eq("id", id)
    .eq("author_id", user.id)
    .select("id");

  if (error) {
    console.error("deletePost", error);
    return { error: "글을 삭제하지 못했습니다. 다시 시도해 주세요." };
  }
  if (data.length === 0) {
    return { error: "내가 쓴 글만 삭제할 수 있습니다." };
  }

  revalidatePath("/", "layout");
  redirect("/");
}
