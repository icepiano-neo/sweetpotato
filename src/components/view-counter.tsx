"use client";

import { useEffect } from "react";
import { recordView } from "@/app/posts/actions";

// 화면에는 아무것도 그리지 않고, 글을 열면 조회수를 1 올립니다.
// 서버에서 세면 미리 불러오기만 해도 올라가므로 실제로 보일 때 셉니다.
export function ViewCounter({ postId }: { postId: number }) {
  useEffect(() => {
    // 개발 모드에서 두 번 실행되어도 한 번만 세도록 잠깐 기다립니다.
    const timer = setTimeout(() => recordView(postId), 300);
    return () => clearTimeout(timer);
  }, [postId]);

  return null;
}
