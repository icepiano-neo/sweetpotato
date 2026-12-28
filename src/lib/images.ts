// 브라우저와 서버가 함께 쓰는 사진 규칙입니다.
export const IMAGE_BUCKET = "post-images";
export const MAX_PHOTOS = 5;

// 저장된 경로를 화면에 보여줄 수 있는 주소로 바꿉니다.
export function imageUrl(path: string) {
  // 기본 이미지는 우리 사이트의 public/defaults 폴더에 있습니다.
  if (path.startsWith("/defaults/")) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${IMAGE_BUCKET}/${path}`;
}

// 파일 이름이 겹치지 않게 매번 새로 만듭니다.
export function newImagePath(userId: string) {
  return `${userId}/${crypto.randomUUID()}.jpg`;
}
