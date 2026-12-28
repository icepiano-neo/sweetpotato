import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-20 text-center">
      <h1 className="text-2xl font-bold">찾을 수 없어요</h1>
      <p className="mt-3 text-stone-600">삭제되었거나 주소가 잘못되었어요.</p>
      <Link href="/" className="mt-6 inline-block font-bold text-brand hover:underline">
        목록으로 가기
      </Link>
    </main>
  );
}
