// 기업 주제 화면의 계산. 화면 없이 테스트할 수 있게 순수 함수로 뺐습니다.
import type { CoastSpot } from "./types";

/** 구간 · 종류로 거릅니다. 빈 글자("")면 그 조건은 보지 않습니다. 받은 순서(한 바퀴 순서)는 그대로 둡니다. */
export function filterCoast(items: CoastSpot[], section: string, kind: string): CoastSpot[] {
  return items.filter((s) => (!section || s.section === section) && (!kind || s.kind === kind));
}

/** 앞뒤로 넘길 때의 다음 차례. 끝에서 넘기면 처음으로, 처음에서 뒤로 가면 끝으로 돌아갑니다(한 바퀴니까요). */
export function stepIndex(index: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return (((index + delta) % length) + length) % length;
}

/**
 * 퀴즈의 결과: 가장 많이 고른 테마. 같은 수면 먼저 고른 것이 이깁니다.
 * 아직 고르지 않은 질문(undefined)은 세지 않고, 하나도 없으면 null 입니다.
 */
export function quizResult(answers: (string | undefined)[]): string | null {
  const counts = new Map<string, number>(); // Map 은 넣은 순서를 기억합니다 → "먼저 고른 것"을 가릴 수 있습니다
  for (const theme of answers) {
    if (theme) counts.set(theme, (counts.get(theme) ?? 0) + 1);
  }
  let best: string | null = null;
  let bestCount = 0;
  for (const [theme, count] of counts) {
    if (count > bestCount) {
      best = theme;
      bestCount = count;
    }
  }
  return best;
}

/** 제철 달을 "11 ~ 2월"처럼 짧게. 열두 달이면 "연중", 띄엄띄엄이면 "6 · 7 · 10 · 11월". */
export function seasonText(months: number[]): string {
  if (months.length === 0) return "";
  if (months.length >= 12) return "연중";
  // 한 달씩 이어지는지 봅니다(12월 다음은 1월).
  const continuous = months.every((m, i) => i === 0 || m === (months[i - 1] % 12) + 1);
  if (months.length > 1 && continuous) return `${months[0]} ~ ${months[months.length - 1]}월`;
  return `${months.join(" · ")}월`;
}

/** 지도 밖(오픈스트리트맵)에서 그 위치를 여는 주소. 양조장처럼 우리 상세 화면이 없는 곳에 씁니다. */
export function osmLink(lat: number, lng: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=14/${lat}/${lng}`;
}

/** 주소로 네이버 지도를 찾는 주소. 양조장의 주소(공개 정보)만 넣습니다. */
export function addressMapLink(address: string): string {
  return `https://map.naver.com/p/search/${encodeURIComponent(address)}`;
}

/** 전화 걸기 주소. 하이픈 · 빈칸을 뺀 숫자만 남깁니다. */
export function telLink(phone: string): string {
  return `tel:${phone.replace(/[^0-9+]/g, "")}`;
}
