import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ParallaxComponent } from "@/components/ui/parallax-scrolling";
import { PostForm } from "@/components/post-form";
import { getPost } from "@/lib/posts";
import { getCurrentUser } from "@/lib/supabase/user";

export const metadata: Metadata = { title: "글 수정 | SweetPotato" };

export default function EditPostPage({
  params,
}: PageProps<"/posts/[id]/edit">) {
  return (
    <>
      <ParallaxComponent compact title="글 수정" />
      <main className="mx-auto w-full max-w-2xl px-5 py-10">
        <Suspense>
          <EditPost params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function EditPost({
  params,
}: Pick<PageProps<"/posts/[id]/edit">, "params">) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const post = await getPost(id);
  if (!post) notFound();
  // 남의 글이면 수정 화면 대신 상세 화면을 보여줍니다.
  if (post.author_id !== user.id) redirect(`/posts/${post.id}`);

  // Next.js는 이전 화면의 입력값을 보관합니다. 글이 바뀌면 key도 바뀌어
  // 옛 내용이 남지 않은 새 폼이 만들어집니다.
  // 조회수는 수시로 바뀌므로 key에서 뺍니다. 넣으면 쓰던 내용이 사라집니다.
  const key = JSON.stringify({ ...post, views: undefined });
  return <PostForm key={key} userId={user.id} post={post} />;
}
