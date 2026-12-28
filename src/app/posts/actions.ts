"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAiImage } from "@/lib/ai-image";
import { IMAGE_BUCKET, MAX_PHOTOS } from "@/lib/images";
import { categoryOf, hasMatchingImage } from "@/lib/item-kinds";
import { isPostStatus, type PostStatus } from "@/lib/post-status";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/user";

export type PostFormState = {
  error?: string;
  // 실패했을 때 입력한 내용을 되살리는 데 씁니다.
  values?: { title: string; price: string; description: string };
};

// 작성과 수정이 같은 규칙을 쓰도록 검사를 한곳에 모았습니다.
function readForm(formData: FormData, userId: string) {
  const values = {
    title: String(formData.get("title") ?? "").trim(),
    price: String(formData.get("price") ?? "").trim(),
    // 브라우저는 줄바꿈을 두 글자(\r\n)로 보내므로 한 글자로 맞춥니다.
    description: String(formData.get("description") ?? "")
      .replace(/\r\n/g, "\n")
      .trim(),
  };
  const photos = readPhotos(formData, userId);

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
  } else if (!photos) {
    error = `사진은 ${MAX_PHOTOS}장까지 올릴 수 있습니다. 사진을 다시 골라 주세요.`;
  }

  return { values, photos: photos ?? [], error };
}

// 브라우저가 올린 사진의 경로 목록을 읽습니다. 이상하면 null입니다.
function readPhotos(formData: FormData, userId: string): string[] | null {
  let photos: unknown;
  try {
    photos = JSON.parse(String(formData.get("photos") ?? "[]"));
  } catch {
    return null;
  }
  if (!Array.isArray(photos) || photos.length > MAX_PHOTOS) return null;
  if (new Set(photos).size !== photos.length) return null;

  // 내 폴더에 있는 사진만 쓸 수 있습니다.
  const isMine = (path: unknown) =>
    typeof path === "string" &&
    path.startsWith(`${userId}/`) &&
    /^[0-9a-f-]{36}\.jpg$/.test(path.slice(userId.length + 1));
  return photos.every(isMine) ? photos : null;
}

// 더 이상 쓰지 않는 파일을 지웁니다. 실패해도 글에는 영향이 없습니다.
async function removeFiles(paths: (string | null)[]) {
  const targets = paths.filter((path) => path !== null);
  if (targets.length === 0) return;

  const supabase = await createClient();
  const { error } = await supabase.storage.from(IMAGE_BUCKET).remove(targets);
  if (error) console.error("removeFiles", error);
}

// AI 그림을 새로 만들어 글에 붙입니다. 성공하면 true입니다.
async function attachAiImage(postId: number, userId: string, title: string) {
  const path = await createAiImage(userId, title);
  if (!path) return false;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .update({ ai_image: path })
    .eq("id", postId)
    .eq("author_id", userId)
    .select("id");
  if (error || data.length === 0) {
    if (error) console.error("attachAiImage", error);
    await removeFiles([path]);
    return false;
  }
  return true;
}

// C: 글 쓰기
export async function createPost(
  _prevState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { values, photos, error } = readForm(formData, user.id);
  if (error) return { error, values };

  const supabase = await createClient();
  // 글쓴이(author_id)는 DB가 로그인 정보를 보고 직접 채웁니다.
  const { data, error: dbError } = await supabase
    .from("posts")
    .insert({
      ...values,
      price: Number(values.price),
      photos,
      category: categoryOf(values.title),
    })
    .select("id")
    .single();

  if (dbError) {
    console.error("createPost", dbError);
    return { error: "글을 저장하지 못했습니다. 다시 시도해 주세요.", values };
  }

  // 사진이 없으면 제목에 맞는 기본 이미지가 보입니다. (lib/item-kinds.ts)
  // 맞는 기본 이미지도 없을 때만 AI 그림을 만들어 봅니다.
  if (photos.length === 0 && !hasMatchingImage(values.title)) {
    await attachAiImage(data.id, user.id, values.title);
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

  const { values, photos, error } = readForm(formData, user.id);
  if (error) return { error, values };

  const supabase = await createClient();
  const { data: before, error: readError } = await supabase
    .from("posts")
    .select("title, photos, ai_image")
    .eq("id", id)
    .eq("author_id", user.id)
    .maybeSingle();

  if (readError) {
    console.error("updatePost", readError);
    return { error: "글을 수정하지 못했습니다. 다시 시도해 주세요.", values };
  }
  // 찾지 못했다면 내 글이 아니거나 이미 지워진 글입니다.
  if (!before) return { error: "내가 쓴 글만 수정할 수 있습니다.", values };

  // 진짜 사진이 생기거나, 바뀐 제목에 맞는 기본 이미지가 있으면 AI 그림은 필요 없습니다.
  const hasPhotos = photos.length > 0;
  const titleChanged = before.title !== values.title;
  const hasDefault = hasMatchingImage(values.title);
  const dropAiImage = hasPhotos || (titleChanged && hasDefault);
  const { error: dbError } = await supabase
    .from("posts")
    .update({
      ...values,
      price: Number(values.price),
      photos,
      ai_image: dropAiImage ? null : before.ai_image,
      category: categoryOf(values.title),
    })
    .eq("id", id)
    .eq("author_id", user.id);

  if (dbError) {
    console.error("updatePost", dbError);
    return { error: "글을 수정하지 못했습니다. 다시 시도해 주세요.", values };
  }

  // 보여줄 이미지가 없거나 제목이 바뀌었다면 그림을 새로 만듭니다.
  const needsAiImage =
    !hasPhotos && !hasDefault && (!before.ai_image || titleChanged);
  const replaced =
    needsAiImage && (await attachAiImage(id, user.id, values.title));

  await removeFiles([
    ...before.photos.filter((path: string) => !photos.includes(path)),
    dropAiImage || replaced ? before.ai_image : null,
  ]);

  revalidatePath("/", "layout");
  redirect(`/posts/${id}`);
}

// U: 판매 상태 변경. 글쓴이만 바꿀 수 있습니다.
export async function updatePostStatus(
  id: number,
  status: PostStatus,
): Promise<{ error?: string }> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // 서버 함수는 누구나 부를 수 있으므로 들어온 값을 다시 확인합니다.
  if (!Number.isSafeInteger(id) || !isPostStatus(status)) {
    return { error: "판매 상태를 다시 골라 주세요." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .update({ status })
    .eq("id", id)
    .eq("author_id", user.id)
    .select("id");

  if (error) {
    console.error("updatePostStatus", error);
    return { error: "판매 상태를 바꾸지 못했습니다. 다시 시도해 주세요." };
  }
  if (data.length === 0) {
    return { error: "내가 쓴 글만 판매 상태를 바꿀 수 있습니다." };
  }

  revalidatePath("/", "layout");
  return {};
}

// 조회수 1 올리기. 로그인하지 않아도 셉니다.
export async function recordView(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("increment_post_views", { post_id: id });
  if (error) {
    // 조회수는 못 세더라도 글을 보는 데는 지장이 없습니다.
    console.error("recordView", error);
    return;
  }
  revalidatePath("/");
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
    .select("photos, ai_image");

  if (error) {
    console.error("deletePost", error);
    return { error: "글을 삭제하지 못했습니다. 다시 시도해 주세요." };
  }
  if (data.length === 0) {
    return { error: "내가 쓴 글만 삭제할 수 있습니다." };
  }

  await removeFiles([...data[0].photos, data[0].ai_image]);

  revalidatePath("/", "layout");
  redirect("/");
}
