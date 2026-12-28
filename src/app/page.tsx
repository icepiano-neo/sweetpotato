import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FreeBadge } from "@/components/free-badge";
import { MarketStall } from "@/components/market-stall";
import { imageUrl } from "@/lib/images";
import { formatDate, formatPrice, getPosts, type Post } from "@/lib/posts";

export default function Home({ searchParams }: PageProps<"/">) {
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
        <SearchBox searchParams={searchParams} />
        <PostList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

type SearchProps = Pick<PageProps<"/">, "searchParams">;

// 주소의 ?q=검색어 를 읽습니다. 제목이 최대 60자라 검색어도 60자까지만 씁니다.
async function readSearch(searchParams: SearchProps["searchParams"]) {
  const { q } = await searchParams;
  return typeof q === "string" ? q.trim().slice(0, 60) : "";
}

async function SearchBox({ searchParams }: SearchProps) {
  const search = await readSearch(searchParams);

  return (
    <Form action="/" role="search" className="mb-6 flex gap-2">
      <input
        // 검색어가 바뀌면 입력칸도 새 검색어로 바뀝니다.
        key={search}
        type="search"
        name="q"
        defaultValue={search}
        maxLength={60}
        aria-label="제목으로 검색"
        placeholder="제목으로 검색"
        className="min-w-0 flex-1 rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
      />
      <button
        type="submit"
        className="shrink-0 rounded-lg border border-brand px-5 py-3 font-bold text-brand hover:bg-brand hover:text-white"
      >
        검색
      </button>
    </Form>
  );
}

async function PostList({ searchParams }: SearchProps) {
  const search = await readSearch(searchParams);
  const posts = await getPosts(search);

  if (posts.length === 0) {
    return (
      <p className="break-words py-16 text-center text-stone-500">
        {search ? (
          <>
            제목에 “{search}”이(가) 들어간 글이 없어요.{" "}
            <Link href="/" className="text-brand underline">
              전체 글 보기
            </Link>
          </>
        ) : (
          "아직 거래글이 없어요. 첫 글을 올려 보세요."
        )}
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
                <p className="mt-1 flex items-center justify-between gap-3 font-bold">
                  0원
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
