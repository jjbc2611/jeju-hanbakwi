"use client";

// 이 파일이 하는 일: 구글 로그인 버튼(LoginPanel)과, 로그인이 필요한 버튼을 먼저 눌렀을 때 띄우는 안내창(LoginDialog).
// Supabase 설정이 비어 있으면 버튼 대신 안내 문구를 보여 줍니다. 로그인 기능은 AuthProvider 에서 가져다 씁니다.
import { useState } from "react";
import { Info, LogIn, X } from "lucide-react";
import { CONSENT } from "@/lib/brand";
import { allAgreed, savePending, type ConsentId } from "@/lib/consent";
import { useAuth } from "./AuthProvider";
import { ConsentChecklist } from "./ConsentChecklist";
import { btnPrimary, btnOutline } from "./ui";

/** next: 로그인 뒤 돌아올 경로. 생략하면 "/my". 로그인(처음이면 가입) 전에 개인정보 동의를 먼저 받습니다. */
export function LoginPanel({ next }: { next?: string }) {
  const { configured, signInWithGoogle } = useAuth();
  const [agreed, setAgreed] = useState<ConsentId[]>([]);

  if (!configured) {
    return (
      <p className="flex items-start gap-2 rounded-card bg-sand p-4 text-sm text-muted">
        <Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          로그인 설정이 아직 없어요. <code>web/.env.local</code> 에 Supabase 주소와 키를 넣으면 로그인할 수 있어요.
        </span>
      </p>
    );
  }
  const login = () => {
    // 구글에 다녀오는 동안 동의를 맡겨 두고, 돌아오면 ConsentGate 가 서버에 보냅니다.
    savePending(window.localStorage, agreed);
    signInWithGoogle(next);
  };
  return (
    <div className="space-y-4 text-left">
      <p className="text-sm text-muted">{CONSENT.intro}</p>
      <ConsentChecklist agreed={agreed} onChange={setAgreed} />
      <button type="button" onClick={login} disabled={!allAgreed(agreed)} className={`${btnPrimary} w-full`}>
        <LogIn size={18} aria-hidden="true" />
        {CONSENT.login}
      </button>
    </div>
  );
}

/** 로그인이 필요한 버튼(찜·저장)을 로그인 전에 눌렀을 때 띄우는 안내창 */
/** next: 로그인 뒤 돌아올 경로(예: 플래너는 "/planner"). 생략하면 "/my". */
export function LoginDialog({ message, next, onClose }: { message: string; next?: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="로그인 안내"
        onClick={(event) => event.stopPropagation()} // 창 안쪽을 눌렀을 때는 닫히지 않게
        className="w-full max-w-sm space-y-4 rounded-card bg-surface p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <p className="font-semibold">{message}</p>
          <button type="button" onClick={onClose} aria-label="닫기" className="text-muted hover:text-ink">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <LoginPanel next={next} />
        <button type="button" onClick={onClose} className={`${btnOutline} w-full`}>
          나중에 할게요
        </button>
      </div>
    </div>
  );
}
