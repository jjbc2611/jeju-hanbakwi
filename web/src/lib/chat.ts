// 챗봇의 순수 계산: 서버에 보낼 대화를 다듬고, 오류가 어떤 종류인지 가립니다. (화면 없이 테스트합니다)
import type { ChatTurn } from "./types";

// 서버(api/schemas.py 의 ChatRequest)와 같은 한도입니다. 넘기면 서버가 422 로 거절합니다.
export const MAX_TURNS = 10;
export const MAX_LENGTH = 500;

/** 앞선 대화 + 새 질문을 서버가 받는 모양으로 줄입니다. 오래된 말부터 버리고, 한 말이 길면 잘라 냅니다. */
export function buildRequest(history: ChatTurn[], question: string): ChatTurn[] {
  return [...history, { role: "user" as const, content: question }]
    .slice(-MAX_TURNS)
    .map((turn) => ({ role: turn.role, content: turn.content.slice(0, MAX_LENGTH) }));
}

export type FailureKind = "login" | "need-key" | "busy" | "other";

/** 서버가 준 오류 번호를 화면이 할 일로 바꿉니다. 401 → 로그인 · 402 → 내 키 필요 · 429 → 잠시 뒤. */
export function failureKind(status: number): FailureKind {
  if (status === 401) return "login";
  if (status === 402) return "need-key";
  if (status === 429) return "busy";
  return "other";
}

/** 남은 무료 횟수를 보여 줄 글. */
export function freeLeftText(freeLeft: number | null, hasOwnKey: boolean): string {
  if (hasOwnKey) return "내 AI 키로 이용 중";
  if (freeLeft === null) return "";
  return freeLeft > 0 ? `무료 ${freeLeft}번 남았어요` : "무료 횟수를 모두 썼어요";
}
