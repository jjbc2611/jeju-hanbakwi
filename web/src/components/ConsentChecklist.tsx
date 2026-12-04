"use client";

// 이 파일이 하는 일: 개인정보 동의 체크 상자 묶음(모두 동의 + [필수] 셋 + 요약). 로그인 안내(LoginPanel)와 동의창(ConsentGate)이 함께 씁니다.
// 고른 상태는 부모가 쥐고(agreed), 계산은 lib/consent.ts 의 순수 함수가 합니다.
import Link from "next/link";
import { Check } from "lucide-react";
import { CONSENT } from "@/lib/brand";
import { allAgreed, toggle, toggleAll, type ConsentId } from "@/lib/consent";

function Box({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-5 shrink-0 items-center justify-center rounded-md border-2 ${
        on ? "border-primary bg-primary text-white" : "border-line bg-surface"
      }`}
    >
      {on && <Check size={13} strokeWidth={3} />}
    </span>
  );
}

export function ConsentChecklist({ agreed, onChange }: { agreed: ConsentId[]; onChange: (next: ConsentId[]) => void }) {
  const all = allAgreed(agreed);
  return (
    <div className="space-y-1">
      <label className="flex cursor-pointer items-center gap-2.5 rounded-card border-[1.5px] border-primary bg-primary/5 px-3.5 py-3 text-sm font-bold">
        <input type="checkbox" className="sr-only" checked={all} onChange={() => onChange(toggleAll(agreed))} />
        <Box on={all} />
        {CONSENT.all}
      </label>
      {CONSENT.items.map((item) => {
        const on = agreed.includes(item.id);
        return (
          <div key={item.id} className="flex items-center gap-2.5 border-b border-line px-1 py-2.5 text-sm">
            <label className="flex flex-1 cursor-pointer items-center gap-2.5">
              <input type="checkbox" className="sr-only" checked={on} onChange={() => onChange(toggle(agreed, item.id))} />
              <Box on={on} />
              <span className="text-xs font-bold text-primary">[필수]</span>
              {item.label}
            </label>
            {item.link && (
              // 새 탭으로 열어, 고르던 체크 상자가 그대로 남게 합니다.
              <Link href="/privacy" target="_blank" className="text-xs text-secondary underline">
                보기
              </Link>
            )}
          </div>
        );
      })}
      <p className="mt-3 space-y-0.5 rounded-xl bg-sand px-3 py-2.5 text-xs leading-relaxed text-muted">
        {(all ? CONSENT.summary : [CONSENT.needAll]).map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
    </div>
  );
}
