import { POST_STATUSES, type PostStatus } from "@/lib/post-status";

const COLORS: Record<PostStatus, string> = {
  selling: "bg-green-100 text-green-800",
  reserved: "bg-amber-100 text-amber-900",
  sold: "bg-stone-700 text-white",
};

export function StatusBadge({ status }: { status: PostStatus }) {
  return (
    <span
      className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-bold ${COLORS[status]}`}
    >
      {POST_STATUSES[status]}
    </span>
  );
}

// 판매완료된 글의 이미지를 어둡게 덮고 큰 글씨를 보여줍니다.
// relative인 이미지 상자 안에 넣어서 씁니다.
export function SoldOverlay({ className }: { className: string }) {
  return (
    <span
      className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-black/60 font-extrabold text-white ${className}`}
    >
      {POST_STATUSES.sold}
    </span>
  );
}
