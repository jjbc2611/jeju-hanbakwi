"use client";

// 이 파일이 하는 일: 모든 화면 오른쪽 아래에 떠 있는 AI 챗봇 말풍선과 대화창.
// 로그인한 사람만 물을 수 있고, 무료 3번이 지나면 설정에서 내 AI 키를 넣게 안내합니다. 상태는 hooks/useChat.ts 에 있습니다.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Loader2, MessageCircle, Send, X } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import { useAiKey } from "@/hooks/useAiKey";
import { CHAT } from "@/lib/brand";
import { freeLeftText } from "@/lib/chat";
import { ChatKeyForm } from "./ChatKeyForm";
import { btnPrimary } from "./ui";

// variant: "dogam" 은 제주 술 도감(/dogam)용 — 먹색 · 금빛 바탕에, 아래 탭이 없으므로 더 아래에 붙고 인사말이 술 이야기입니다.
export function ChatWidget({ variant = "main" }: { variant?: "main" | "dogam" }) {
  const dogam = variant === "dogam";
  const accent = dogam ? "bg-gold-light text-meok hover:bg-gold border border-gold" : "bg-primary text-white hover:bg-primary-dark";
  const bubbleMine = dogam ? "bg-meok text-hanji" : "bg-primary text-white";
  const bubbleBot = dogam ? "bg-hanji text-ink" : "bg-sand text-ink";
  const bottom0 = dogam ? "bottom-4 md:bottom-6" : "bottom-20 md:bottom-6";
  const [open, setOpen] = useState(false);
  const { lines, sending, error, freeLeft, send } = useChat(open, dogam ? "dogam" : "main");
  const { hasKey } = useAiKey();
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const lastQuestion = useRef("");

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [lines, sending, error, open]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = draft;
    setDraft("");
    lastQuestion.current = text;
    void send(text);
  }

  // 좁은 화면에는 아래 탭이 있어서 그 위에 띄웁니다.
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={CHAT.open}
        className={`fixed ${bottom0} right-4 z-40 flex h-14 items-center justify-center gap-2 rounded-full px-5 shadow-lg transition-colors ${accent}`}
      >
        <MessageCircle size={26} aria-hidden="true" />
        <span className="text-sm font-bold">{CHAT.openLabel}</span>
      </button>
    );
  }

  const needKey = error?.kind === "need-key";
  const noQuota = !hasKey && freeLeft === 0;

  return (
    <section
      aria-label={CHAT.title}
      className={`fixed inset-x-3 ${bottom0} z-50 flex max-h-[min(34rem,calc(100dvh-6rem))] flex-col overflow-hidden rounded-card border border-line bg-surface shadow-xl md:inset-x-auto md:right-6 md:w-96`}
    >
      <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <h2 className="font-bold">{dogam ? CHAT.titleDogam : CHAT.title}</h2>
          <p className="text-xs text-muted">{freeLeftText(freeLeft, hasKey)}</p>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label={CHAT.close} className="rounded-full p-1.5 text-muted hover:bg-sand">
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm" aria-live="polite">
            {lines.length === 0 && <p className="rounded-card bg-sand p-3 text-muted">{dogam ? CHAT.helloDogam : CHAT.hello}</p>}
            {lines.length === 0 && dogam && (
              <ul className="flex flex-col gap-1.5" aria-label={CHAT.faqTitle}>
                {CHAT.dogamQuestions.map((q) => (
                  <li key={q}>
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => {
                        lastQuestion.current = q;
                        void send(q);
                      }}
                      className="w-full rounded-pill border border-gold bg-surface px-3 py-2 text-left text-xs text-ink hover:bg-hanji disabled:opacity-50"
                    >
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {lines.map((line, i) => (
              <div key={i} className={line.role === "user" ? "flex justify-end" : "flex flex-col items-start gap-2"}>
                <p
                  className={`max-w-[85%] whitespace-pre-wrap rounded-card px-3 py-2 ${
                    line.role === "user" ? bubbleMine : bubbleBot
                  }`}
                >
                  {line.content}
                </p>
                {line.links && line.links.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5">
                    {line.links.map((link) => (
                      <li key={`${link.href}-${link.title}`}>
                        <Link href={link.href} className="rounded-pill border border-gold px-3 py-1 text-xs text-bam hover:bg-hanji">
                          {link.title} →
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {line.sources && line.sources.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5">
                    {line.sources.map((spot) => (
                      <li key={spot.id}>
                        <Link href={`/spots/${spot.id}`} className="rounded-pill border border-line px-3 py-1 text-xs text-secondary hover:border-primary">
                          {spot.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {sending && (
              <p role="status" className="flex items-center gap-2 text-muted">
                <Loader2 className="animate-spin" size={16} aria-hidden="true" />
                {CHAT.thinking}
              </p>
            )}
            {error && !(needKey && hasKey) && (
              <div role="alert" className="rounded-card border border-line p-3">
                <p>{error.message}</p>
              </div>
            )}
            {!hasKey && (needKey || noQuota) && (
              // 키를 저장하면 방금 묻던 질문을 입력칸에 다시 채워 줍니다.
              <ChatKeyForm dogam={dogam} onSaved={() => setDraft(lastQuestion.current)} />
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={submit} className="flex items-center gap-2 border-t border-line p-3">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={500}
              placeholder={dogam ? CHAT.placeholderDogam : CHAT.placeholder}
              aria-label={dogam ? CHAT.placeholderDogam : CHAT.placeholder}
              className="min-w-0 flex-1 rounded-pill border border-line bg-surface px-4 py-2.5 text-sm placeholder:text-muted"
            />
            <button type="submit" disabled={sending || !draft.trim()} aria-label={CHAT.send} className={`${dogam ? `${btnPrimary} !bg-meok !text-gold-light` : btnPrimary} h-10 w-10 shrink-0 !px-0`}>
              <Send size={18} aria-hidden="true" />
            </button>
          </form>
      </>
    </section>
  );
}
