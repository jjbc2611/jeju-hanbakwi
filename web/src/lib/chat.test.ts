import { describe, expect, it } from "vitest";
import { MAX_LENGTH, MAX_TURNS, buildRequest, failureKind, freeLeftText } from "./chat";

describe("buildRequest", () => {
  it("새 질문을 맨 뒤에 붙인다", () => {
    expect(buildRequest([{ role: "user", content: "안녕" }, { role: "assistant", content: "반가워요" }], "추천해 줘")).toEqual([
      { role: "user", content: "안녕" },
      { role: "assistant", content: "반가워요" },
      { role: "user", content: "추천해 줘" },
    ]);
  });
  it("오래된 말부터 버려 10개 안으로 줄인다", () => {
    const history = Array.from({ length: 14 }, (_, i) => ({ role: "user" as const, content: `말${i}` }));
    const sent = buildRequest(history, "마지막");
    expect(sent).toHaveLength(MAX_TURNS);
    expect(sent.at(-1)?.content).toBe("마지막");
    expect(sent[0].content).toBe("말5");
  });
  it("긴 말은 500자로 자른다", () => {
    expect(buildRequest([], "가".repeat(900))[0].content).toHaveLength(MAX_LENGTH);
  });
  it("관광지 카드 같은 덧붙임은 보내지 않는다", () => {
    const sent = buildRequest([{ role: "assistant", content: "답", sources: [1] } as never], "질문");
    expect(Object.keys(sent[0])).toEqual(["role", "content"]);
  });
});

describe("failureKind", () => {
  it("오류 번호를 할 일로 바꾼다", () => {
    expect(failureKind(401)).toBe("login");
    expect(failureKind(402)).toBe("need-key");
    expect(failureKind(429)).toBe("busy");
    expect(failureKind(502)).toBe("other");
    expect(failureKind(0)).toBe("other");
  });
});

describe("freeLeftText", () => {
  it("내 키가 있으면 무료 횟수를 말하지 않는다", () => {
    expect(freeLeftText(2, true)).toBe("내 AI 키로 이용 중");
  });
  it("남은 횟수를 알려 준다", () => {
    expect(freeLeftText(2, false)).toBe("무료 2번 남았어요");
    expect(freeLeftText(0, false)).toBe("무료 횟수를 모두 썼어요");
    expect(freeLeftText(null, false)).toBe("");
  });
});
