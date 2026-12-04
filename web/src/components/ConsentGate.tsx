"use client";

// 이 파일이 하는 일: 로그인했지만 개인정보 동의가 없는 사람(이전부터 쓰던 사람 · 처리방침이 바뀐 경우)에게 동의창을 띄웁니다.
// 동의하지 않으면 로그아웃합니다. 동의 전에는 서버가 찜 · 일정 저장을 막습니다(403).
import { useState } from "react";
import { CONSENT } from "@/lib/brand";
import { allAgreed, type ConsentId } from "@/lib/consent";
import { useConsent } from "@/hooks/useConsent";
import { ConsentChecklist } from "./ConsentChecklist";
import { btnOutline, btnPrimary } from "./ui";

export function ConsentGate() {
  const { needed, sending, error, send, decline } = useConsent();
  const [agreed, setAgreed] = useState<ConsentId[]>([]);
  if (!needed) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div role="dialog" aria-modal="true" aria-label={CONSENT.gateTitle} className="w-full max-w-sm space-y-4 rounded-card bg-surface p-6">
        <div>
          <p className="font-semibold">{CONSENT.gateTitle}</p>
          <p className="mt-1 text-sm text-muted">{CONSENT.gateIntro}</p>
        </div>
        <ConsentChecklist agreed={agreed} onChange={setAgreed} />
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button type="button" disabled={!allAgreed(agreed) || sending} onClick={() => send(agreed)} className={`${btnPrimary} w-full`}>
          {sending ? "보내는 중…" : CONSENT.gateAgree}
        </button>
        <button type="button" onClick={() => void decline()} className={`${btnOutline} w-full`}>
          {CONSENT.gateDecline}
        </button>
      </div>
    </div>
  );
}
