"use client";

// 이 파일이 하는 일: 챗봇 화면의 상태(대화 · 보내는 중 · 남은 무료 횟수 · 오류 종류)를 맡는 훅.
// 서버 호출은 lib/api.ts, 대화를 다듬는 계산은 lib/chat.ts 에 있습니다. 대화는 이 화면이 열려 있는 동안만 기억합니다.
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { loadKey } from "@/lib/aiKey";
import { ApiError, askChat, errorMessage, getChatQuota } from "@/lib/api";
import { buildRequest, failureKind, type FailureKind } from "@/lib/chat";
import type { ChatLink, ChatSite, Spot } from "@/lib/types";

export type ChatLine = { role: "user" | "assistant"; content: string; sources?: Spot[]; links?: ChatLink[] };

export function useChat(open: boolean, site: ChatSite = "main") {
  const { token } = useAuth();
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<{ kind: FailureKind; message: string } | null>(null);
  const [freeLeft, setFreeLeft] = useState<number | null>(null);

  // 열릴 때 남은 무료 횟수를 알아 옵니다. 못 받아도 챗봇은 쓸 수 있습니다.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getChatQuota(token).then(
      (quota) => !cancelled && setFreeLeft(quota.free_left),
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [open, token]);

  const send = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || sending) return;
      const history = lines.map(({ role, content }) => ({ role, content }));
      setLines((prev) => [...prev, { role: "user", content: question }]);
      setSending(true);
      setError(null);
      try {
        const result = await askChat(token, buildRequest(history, question), loadKey(window.localStorage), site);
        setLines((prev) => [...prev, { role: "assistant", content: result.reply, sources: result.sources, links: result.links }]);
        setFreeLeft(result.free_left);
      } catch (e) {
        setError({ kind: e instanceof ApiError ? failureKind(e.status) : "other", message: errorMessage(e) });
        if (e instanceof ApiError && e.status === 402) setFreeLeft(0);
      } finally {
        setSending(false);
      }
    },
    [lines, sending, token, site],
  );

  return { lines, sending, error, freeLeft, send };
}
