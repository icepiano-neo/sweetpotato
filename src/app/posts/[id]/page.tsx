import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeletePostButton } from "@/components/delete-post-button";
import { FreeBanner } from "@/components/free-badge";
import { PhotoGallery } from "@/components/photo-gallery";
import { PostChats } from "@/components/post-chats";
import { StatusBadge } from "@/components/status-badge";
import { StatusPicker } from "@/components/status-picker";
import { ViewCounter } from "@/components/view-counter";
import { defaultImage } from "@/lib/item-kinds";
import { formatDate, formatPrice, getPost } from "@/lib/posts";
import { getCurrentUser } from "@/lib/supabase/user";

export default function PostPage({ params }: PageProps<"/posts/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <Link href="/" className="text-sm text-stone-600 hover:underline">
        ← 목록으로
      </Link>
      <Suspense
        fallback={<p className="py-10 text-stone-500">불러오는 중...</p>}
      >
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
      <ViewCounter postId={post.id} />
      {post.photos.length > 0 ? (
        <PhotoGallery
          key={post.photos.join()}
          photos={post.photos}
          title={post.title}
          sold={post.status === "sold"}
        />
      ) : (
        <figure>
          <PhotoGallery
            photos={[post.ai_image ?? defaultImage(post.title)]}
            title={post.title}
            sold={post.status === "sold"}
          />
          <figcaption className="mt-2 text-sm text-stone-500">
            {post.ai_image
              ? "제목을 보고 AI가 그린 그림이에요."
              : "제목을 보고 고른 참고용 이미지예요."}{" "}
            실제 물건 사진이 아닙니다.
          </figcaption>
        </figure>
      )}

      <h1 className="mt-6 break-words text-3xl font-black tracking-tight">
        {post.title}
      </h1>
      <p className="mt-2 flex items-center gap-2 text-sm text-stone-500">
        <StatusBadge status={post.status} />
        {formatDate(post.created_at)}
      </p>
      {post.price === 0 ? (
        <div className="mt-5">
          <FreeBanner postId={post.id} />
        </div>
      ) : (
        <p className="mt-4 text-xl font-bold">{formatPrice(post.price)}</p>
      )}
      <p className="mt-6 whitespace-pre-wrap break-words leading-7">
        {post.description}
      </p>

      {/* 버튼을 숨기는 것은 편의일 뿐, 실제 권한은 서버와 DB가 검사합니다. */}
      {user?.id === post.author_id && (
        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-5">
          <div className="mb-3 w-full">
            <StatusPicker postId={post.id} status={post.status} />
          </div>
          <Link
            href={`/posts/${post.id}/edit`}
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-100"
          >
            수정
          </Link>
          <DeletePostButton id={post.id} />
        </div>
      )}

      <section className="mt-8 border-t border-stone-200 pt-6">
        <PostChats post={post} userId={user?.id} />
      </section>
    </article>
  );
}
