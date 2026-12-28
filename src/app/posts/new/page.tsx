import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ParallaxComponent } from "@/components/ui/parallax-scrolling";
import { PostForm } from "@/components/post-form";
import { getCurrentUser } from "@/lib/supabase/user";

export const metadata: Metadata = { title: "글쓰기 | SweetPotato" };

export default function NewPostPage() {
  return (
    <>
      <ParallaxComponent compact title="내 물건 팔기" />
      <main className="mx-auto w-full max-w-2xl px-5 py-10">
        <Suspense>
          <NewPost />
        </Suspense>
      </main>
    </>
  );
}

async function NewPost() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // 다른 사람이 로그인하면 이전 사람이 쓰던 내용이 보이지 않게 합니다.
  return <PostForm key={user.id} userId={user.id} />;
}
