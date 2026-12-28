import Link from "next/link";
import { ParallaxComponent } from "@/components/ui/parallax-scrolling";

export default function NotFound() {
  return (
    <>
      <ParallaxComponent compact title="찾을 수 없어요" />
      <main className="mx-auto w-full max-w-2xl px-5 py-12 text-center">
        <p className="text-stone-600">삭제되었거나 주소가 잘못되었어요.</p>
        <Link
          href="/"
          className="mt-6 inline-block font-bold text-brand hover:underline"
        >
          목록으로 가기
        </Link>
      </main>
    </>
  );
}
