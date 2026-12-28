// 판매 상태입니다. 왼쪽은 DB에 저장하는 값, 오른쪽은 화면에 보이는 이름입니다.
export const POST_STATUSES = {
  selling: "판매중",
  reserved: "예약중",
  sold: "판매완료",
} as const;

export type PostStatus = keyof typeof POST_STATUSES;

export function isPostStatus(value: unknown): value is PostStatus {
  return typeof value === "string" && Object.hasOwn(POST_STATUSES, value);
}
