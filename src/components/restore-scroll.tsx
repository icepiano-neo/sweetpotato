"use client";

import { useEffect } from "react";

// 상세 화면을 보고 "뒤로" 돌아오면 보던 위치를 다시 보여줍니다.
// 브라우저가 스스로 되돌릴 때는 목록이 아직 그려지지 않아 화면이 짧아서 위쪽에서 멈춥니다.
export function RestoreScroll() {
  useEffect(() => {
    // 위치를 방문 기록에 적어두므로, 링크로 새로 들어올 때는 맨 위에서 시작합니다.
    const saved: unknown = history.state?.scrollY;
    if (typeof saved === "number") window.scrollTo(0, saved);

    let timer: ReturnType<typeof setTimeout>;
    const save = () => {
      clearTimeout(timer);
      timer = setTimeout(
        () =>
          history.replaceState(
            { ...history.state, scrollY: window.scrollY },
            "",
          ),
        150,
      );
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", save);
    };
  }, []);

  return null;
}
