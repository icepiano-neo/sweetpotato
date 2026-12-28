import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeletePostButton } from "@/components/delete-post-button";
import { formatDate, formatPrice, getPost } from "@/lib/posts";
import { getCurrentUser } from "@/lib/supabase/user";

export default function PostPage({ params }: PageProps<"/posts/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <Link href="/" className="text-sm text-stone-600 hover:underline">
        ← 목록으로
      </Link>
      <Suspense fallback={<p className="py-10 text-stone-500">불러오는 중...</p>}>
        <PostDetail params={params} />
      </Suspense>
    </main>
  );
}

async function PostDetail({
  params,
}: Pick<PageProps<"/posts/[id]">, "params">) {
  const { id } = await params;
  const [post, user] = await Promise.all([getPost(id), getCurrentUser()]);
  if (!post) notFound();

  return (
    <article className="mt-6">
      <h1 className="break-words text-2xl font-bold">{post.title}</h1>
      <p className="mt-1 text-sm text-stone-500">{formatDate(post.created_at)}</p>
      <p className="mt-4 text-xl font-bold">{formatPrice(post.price)}</p>
      <p className="mt-6 whitespace-pre-wrap break-words leading-7">
        {post.description}
      </p>

      {/* 버튼을 숨기는 것은 편의일 뿐, 실제 권한은 서버와 DB가 검사합니다. */}
      {user?.id === post.author_id && (
        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-5">
          <Link
            href={`/posts/${post.id}/edit`}
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-100"
          >
            수정
          </Link>
          <DeletePostButton id={post.id} />
        </div>
      )}
    </article>
  );
}
