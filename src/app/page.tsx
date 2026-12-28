import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FreeBadge } from "@/components/free-badge";
import { MarketStall } from "@/components/market-stall";
import { RestoreScroll } from "@/components/restore-scroll";
import { SoldOverlay, StatusBadge } from "@/components/status-badge";
import { ParallaxComponent } from "@/components/ui/parallax-scrolling";
import {
  type MorphItem,
  ScrollMorphList,
} from "@/components/ui/scroll-morph-hero";
import { imageUrl } from "@/lib/images";
import {
  CATEGORIES,
  type Category,
  defaultImage,
  isCategory,
} from "@/lib/item-kinds";
import { formatDate, formatPrice, getPosts, type Post } from "@/lib/posts";

// 내용이 놓이는 가운데 폭입니다.
const CONTAINER = "mx-auto w-full max-w-6xl px-5";
// 카드 효과는 물건이 이만큼은 있어야 모양이 납니다.
const MIN_MORPH_ITEMS = 5;

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <ParallaxComponent title="SweetPotato" subtitle="우리 동네 중고거래" />
      {/* 야채 코너가 풍경 위에 놓인 것처럼 위로 겹칩니다. */}
      <main className="relative z-10 -mt-36 w-full pb-16">
        <div className={CONTAINER}>
          <MarketStall>
            <h2 className="break-keep text-xl font-extrabold sm:text-2xl">
              오늘 나온 물건
            </h2>
            <Link
              href="/posts/new"
              className="shrink-0 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-dark"
            >
              글쓰기
            </Link>
          </MarketStall>
        </div>
        <Suspense
          fallback={
            <p className={`${CONTAINER} py-10 text-stone-500`}>
              불러오는 중...
            </p>
          }
        >
          <SearchBox searchParams={searchParams} />
          <PostList searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

type SearchProps = Pick<PageProps<"/">, "searchParams">;

// 주소의 ?q=검색어&category=분류 를 읽습니다.
// 제목이 최대 60자라 검색어도 60자까지만 씁니다.
async function readSearch(searchParams: SearchProps["searchParams"]) {
  const { q, category } = await searchParams;
  return {
    search: typeof q === "string" ? q.trim().slice(0, 60) : "",
    category: isCategory(category) ? category : undefined,
  };
}

// 검색어와 분류를 함께 담은 주소를 만듭니다.
function listUrl(search: string, category?: Category) {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  if (category) params.set("category", category);
  return params.size > 0 ? `/?${params}` : "/";
}

const FILTERS: { label: string; value?: Category }[] = [
  { label: "전체" },
  ...Object.entries(CATEGORIES).map(([value, label]) => ({
    label,
    value: value as Category,
  })),
];

async function SearchBox({ searchParams }: SearchProps) {
  const { search, category } = await readSearch(searchParams);

  return (
    <div className={`${CONTAINER} mb-6`}>
      <Form action="/" scroll={false} role="search" className="flex gap-2">
        {/* 고른 분류를 유지한 채 검색합니다. */}
        {category && <input type="hidden" name="category" value={category} />}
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
      <nav aria-label="분류" className="mt-3 flex flex-wrap gap-2">
        {FILTERS.map(({ label, value }) => (
          <Link
            key={label}
            href={listUrl(search, value)}
            scroll={false}
            aria-current={value === category ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
              value === category
                ? "border-brand bg-brand text-white"
                : "border-stone-300 hover:bg-stone-100"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

async function PostList({ searchParams }: SearchProps) {
  const { search, category } = await readSearch(searchParams);
  const posts = await getPosts(search, category);

  if (posts.length === 0) {
    return (
      <p
        className={`${CONTAINER} break-words py-16 text-center text-stone-500`}
      >
        {search || category ? (
          <>
            {category && `‘${CATEGORIES[category]}’ 분류에 `}
            {search && `제목에 “${search}”이(가) 들어간 `}글이 없어요.{" "}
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
    <>
      {/* 찾는 물건이 있을 때는 결과를 바로 볼 수 있게 카드 효과를 건너뜁니다. */}
      {!search && !category && posts.length >= MIN_MORPH_ITEMS && (
        <ScrollMorphList items={posts.slice(0, 20).map(toMorphItem)} />
      )}
      {/* 화면이 넓어질수록 한 줄에 1 → 2 → 3 → 4 → 5개씩 나열합니다. */}
      <ul
        id="posts"
        className={`${CONTAINER} grid scroll-mt-24 grid-cols-1 gap-x-4 gap-y-6 min-[30rem]:grid-cols-2 min-[30rem]:gap-y-8 sm:grid-cols-3 min-[54rem]:grid-cols-4 lg:grid-cols-5`}
      >
        {posts.map((post) => (
          <li key={post.id}>
            <Link
              href={`/posts/${post.id}`}
              className="group flex gap-4 min-[30rem]:flex-col min-[30rem]:gap-3"
            >
              <Thumbnail post={post} />
              <div className="min-w-0 flex-1">
                <h2 className="line-clamp-2 break-words group-hover:underline">
                  {post.title}
                </h2>
                <p className="mt-1 line-clamp-2 break-words text-sm text-stone-600">
                  {post.description}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-2 font-bold">
                  <StatusBadge status={post.status} />
                  {priceLabel(post)}
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  {formatDate(post.created_at)} · 조회{" "}
                  {post.views.toLocaleString("ko-KR")}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {/* 목록이 다 그려진 뒤에 위치를 되돌려야 해서 여기에 둡니다. */}
      <RestoreScroll />
    </>
  );
}

function priceLabel(post: Post) {
  return post.price === 0 ? "0원" : formatPrice(post.price);
}

function postImage(post: Post) {
  return imageUrl(post.photos[0] ?? post.ai_image ?? defaultImage(post.title));
}

function toMorphItem(post: Post): MorphItem {
  return {
    id: post.id,
    title: post.title,
    price: priceLabel(post),
    image: postImage(post),
    status: post.status,
  };
}

// 대표 사진 → AI 그림 → 제목에 맞는 기본 이미지 순서로 있는 것을 보여줍니다.
function Thumbnail({ post }: { post: Post }) {
  const photo = post.photos[0];

  return (
    <div className="relative aspect-square w-28 shrink-0 self-start overflow-hidden rounded-2xl bg-stone-100 min-[30rem]:w-full">
      <Image
        src={postImage(post)}
        alt=""
        fill
        sizes="(min-width: 64rem) 210px, (min-width: 40rem) 33vw, (min-width: 30rem) 50vw, 112px"
        className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
      />
      {post.price === 0 && (
        <span className="absolute right-1.5 top-1.5 flex">
          <FreeBadge postId={post.id} />
        </span>
      )}
      {!photo && (
        <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white">
          {post.ai_image ? "AI 그림" : "참고용"}
        </span>
      )}
      {post.status === "sold" && (
        <SoldOverlay className="text-2xl min-[30rem]:text-4xl" />
      )}
    </div>
  );
}
