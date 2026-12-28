"use client";

import { useEffect, useRef } from "react";

// 메시지 목록의 맨 끝에 두면, 새 메시지가 올 때 그곳까지 내려갑니다.
export function ScrollToLatest({ messageId }: { messageId?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = ref.current?.parentElement;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messageId]);

  return <div ref={ref} />;
}
