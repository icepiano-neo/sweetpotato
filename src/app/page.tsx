import Link from "next/link";
import { Suspense } from "react";
import { formatDate, formatPrice, getPosts } from "@/lib/posts";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold">우리 동네 중고거래</h1>
        <Link
          href="/posts/new"
          className="shrink-0 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-dark"
        >
          글쓰기
        </Link>
      </div>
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
            className="block px-2 py-5 hover:bg-stone-50"
          >
            <h2 className="break-words text-lg">{post.title}</h2>
            <p className="mt-1 font-bold">{formatPrice(post.price)}</p>
            <p className="mt-1 text-sm text-stone-500">
              {formatDate(post.created_at)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
