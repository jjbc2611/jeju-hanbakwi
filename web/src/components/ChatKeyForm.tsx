"use client";

// 이 파일이 하는 일: 챗봇 무료 3번이 끝났을 때 대화창 안에서 바로 내 AI 키를 넣는 작은 입력칸.
// 키는 이 브라우저에만 보관하고(lib/aiKey.ts), 질문할 때마다 서버에 함께 보냅니다. 서버는 저장하지 않습니다.
import { useState } from "react";
import { useAiKey } from "@/hooks/useAiKey";
import { CHAT } from "@/lib/brand";
import { btnPrimary } from "./ui";

export function ChatKeyForm({ onSaved, dogam }: { onSaved: () => void; dogam: boolean }) {
  const { save } = useAiKey();
  const [raw, setRaw] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = save(raw);
    if (result.ok) {
      setRaw("");
      onSaved();
    } else {
      setMessage(result.message);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded-card border border-line p-3">
      <p className="font-semibold">{CHAT.noFree}</p>
      <p className="text-xs text-muted">
        {CHAT.keyHelp}{" "}
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="font-semibold text-secondary underline">
          {CHAT.keyGet}
        </a>
      </p>
      <input
        type="password"
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        placeholder={CHAT.keyPlaceholder}
        aria-label={CHAT.keyPlaceholder}
        autoComplete="off"
        className="w-full rounded-pill border border-line bg-surface px-4 py-2.5 text-sm placeholder:text-muted"
      />
      {message && (
        <p role="alert" className="text-xs text-primary">
          {message}
        </p>
      )}
      <button type="submit" className={`${btnPrimary} w-full ${dogam ? "!bg-meok !text-gold-light" : ""}`}>
        {CHAT.keySave}
      </button>
    </form>
  );
}
