// 이 파일이 하는 일: 동의 체크 상자의 계산(모두 동의 · 필수 확인)과, 구글로 다녀오는 동안 동의를 잠시 맡겨 두는 일.
// 화면 없이 테스트하려고 순수 함수로 뺐습니다.
import { CONSENT } from "./brand";

export type ConsentId = (typeof CONSENT.items)[number]["id"];
export const CONSENT_IDS: ConsentId[] = CONSENT.items.map((item) => item.id);

/** 셋 모두 [필수]라, 다 골라야 로그인 · 동의 단추가 켜집니다. */
export function allAgreed(agreed: readonly string[]): boolean {
  return CONSENT_IDS.every((id) => agreed.includes(id));
}

/** 한 항목을 켜고 끕니다. 순서는 화면의 차례대로 맞춥니다(서버로 보낼 때 늘 같은 모양). */
export function toggle(agreed: readonly string[], id: ConsentId): ConsentId[] {
  const next = agreed.includes(id) ? agreed.filter((a) => a !== id) : [...agreed, id];
  return CONSENT_IDS.filter((x) => next.includes(x));
}

/** "모두 동의"를 누르면: 다 골라져 있으면 모두 끄고, 아니면 모두 켭니다. */
export function toggleAll(agreed: readonly string[]): ConsentId[] {
  return allAgreed(agreed) ? [] : [...CONSENT_IDS];
}

// 구글 로그인은 다른 사이트에 다녀오므로, 로그인 전에 고른 동의를 이 브라우저에 잠시 적어 둡니다.
// 돌아와서 서버에 보내면(ConsentGate) 바로 지웁니다. 개인정보가 아니라 "무엇에 동의했는지"만 적습니다.
const PENDING_KEY = "consent-pending";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function savePending(store: Store, agreed: readonly string[]) {
  store.setItem(PENDING_KEY, JSON.stringify(agreed));
}

/** 맡겨 둔 동의를 꺼내고 지웁니다. 모두 동의한 것이 아니면 null. */
export function takePending(store: Store): ConsentId[] | null {
  const raw = store.getItem(PENDING_KEY);
  store.removeItem(PENDING_KEY);
  try {
    const agreed = JSON.parse(raw ?? "null");
    return Array.isArray(agreed) && allAgreed(agreed) ? CONSENT_IDS.filter((id) => agreed.includes(id)) : null;
  } catch {
    return null;
  }
}
