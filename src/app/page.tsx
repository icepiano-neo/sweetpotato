import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FreeBadge } from "@/components/free-badge";
import { MarketStall } from "@/components/market-stall";
import { imageUrl } from "@/lib/images";
import { formatDate, formatPrice, getPosts, type Post } from "@/lib/posts";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10">
      <MarketStall>
        <h1 className="break-keep text-xl font-extrabold sm:text-2xl">우리 동네 중고거래</h1>
        <Link
          href="/posts/new"
          className="shrink-0 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-dark"
        >
          글쓰기
        </Link>
      </MarketStall>
      <Suspense fallback={<p className="py-10 text-stone-500">불러오는 중...</p>}>
        <PostList />
      </Suspense>
    </main>
  );
}

async function PostList() {
  const posts = await getPosts();

  if (posts.length === 0) {
    return (
      <p className="py-16 text-center text-stone-500">
        아직 거래글이 없어요. 첫 글을 올려 보세요.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-stone-200 border-y border-stone-200">
      {posts.map((post) => (
        <li key={post.id}>
          <Link
            href={`/posts/${post.id}`}
            className="flex gap-4 px-2 py-4 hover:bg-stone-50"
          >
            <Thumbnail post={post} />
            <div className="min-w-0 flex-1">
              <h2 className="break-words text-lg">{post.title}</h2>
              {post.price === 0 ? (
                <p className="mt-2">
                  <FreeBadge postId={post.id} />
                </p>
              ) : (
                <p className="mt-1 font-bold">{formatPrice(post.price)}</p>
              )}
              <p className="mt-2 text-sm text-stone-500">
                {formatDate(post.created_at)} · 조회{" "}
                {post.views.toLocaleString("ko-KR")}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// 대표 사진 → AI 그림 → 기본 그림 순서로 있는 것을 보여줍니다.
function Thumbnail({ post }: { post: Post }) {
  const photo = post.photos[0];
  const path = photo ?? post.ai_image;

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-100 text-4xl">
      {path ? (
        <Image
          src={imageUrl(path)}
          alt=""
          fill
          sizes="112px"
          className="object-cover"
        />
      ) : (
        <span aria-hidden>🍠</span>
      )}
      {!photo && post.ai_image && (
        <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white">
          AI 그림
        </span>
      )}
    </div>
  );
}
