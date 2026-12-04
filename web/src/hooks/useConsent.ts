"use client";

// 이 파일이 하는 일: 로그인했는데 지금 판의 개인정보 동의가 없으면(me.consented=false) 동의를 받아 서버에 적는 훅. ConsentGate 가 씁니다.
// 로그인 전에 LoginPanel 에서 이미 동의했다면(맡겨 둔 동의) 묻지 않고 바로 보냅니다.
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { errorMessage, giveConsent } from "@/lib/api";
import { takePending } from "@/lib/consent";

export function useConsent() {
  const { token, me, reloadMe, signOut } = useAuth();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const triedPending = useRef(false);

  // consented 가 아예 없으면(동의 기능 전의 서버) 묻지 않습니다. 서버가 막지도 않기 때문입니다.
  const needed = Boolean(token && me && me.consented === false && !me.suspended);

  const send = useCallback(
    async (agreed: string[]) => {
      if (!token || !me) return;
      setSending(true);
      setError(null);
      try {
        await giveConsent(token, me.consent_version, agreed);
        reloadMe();
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        setSending(false);
      }
    },
    [token, me, reloadMe],
  );

  // 구글에서 막 돌아온 경우: 로그인 전에 고른 동의를 한 번만 꺼내 보냅니다.
  useEffect(() => {
    if (!needed || triedPending.current) return;
    triedPending.current = true;
    const pending = takePending(window.localStorage);
    // send() 를 부르면 effect 안에서 바로 상태를 바꾸게 되므로, 여기서는 서버에 보내고 결과가 온 뒤에만 상태를 바꿉니다.
    if (pending && token && me) {
      giveConsent(token, me.consent_version, pending).then(reloadMe, (e) => setError(errorMessage(e)));
    }
  }, [needed, token, me, reloadMe]);

  return { needed, sending, error, send, decline: signOut };
}
