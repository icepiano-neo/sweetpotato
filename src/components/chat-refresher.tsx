"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

const INTERVAL = 5000;

// 5초마다 새 메시지가 있는지 확인하고, 있으면 화면을 새로 고칩니다.
// latest는 지금 화면이 알고 있는 마지막 메시지 시간입니다.
export function ChatRefresher({ latest }: { latest: string | null }) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(async () => {
      // 다른 탭을 보고 있을 때는 확인하지 않습니다.
      if (document.hidden) return;

      const { data, error } = await createClient()
        .from("chats")
        .select("last_message_at")
        .not("last_message_at", "is", null)
        .order("last_message_at", { ascending: false })
        .limit(1);
      if (!error && data[0] && data[0].last_message_at !== latest) {
        router.refresh();
      }
    }, INTERVAL);
    return () => clearInterval(timer);
  }, [latest, router]);

  return null;
}
