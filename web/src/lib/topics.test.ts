import { describe, expect, it } from "vitest";
import { addressMapLink, filterCoast, osmLink, quizResult, seasonText, stepIndex, telLink } from "./topics";
import type { CoastSpot } from "./types";

const spot = (id: number, section: CoastSpot["section"], kind: string) => ({ id, section, kind }) as CoastSpot;

describe("filterCoast", () => {
  const items = [spot(1, "north", "해변"), spot(2, "east", "포구 · 항"), spot(3, "east", "해변")];

  it("조건이 비어 있으면 모두, 순서 그대로", () => {
    expect(filterCoast(items, "", "").map((s) => s.id)).toEqual([1, 2, 3]);
  });

  it("구간과 종류를 함께 거른다", () => {
    expect(filterCoast(items, "east", "").map((s) => s.id)).toEqual([2, 3]);
    expect(filterCoast(items, "", "해변").map((s) => s.id)).toEqual([1, 3]);
    expect(filterCoast(items, "east", "해변").map((s) => s.id)).toEqual([3]);
    expect(filterCoast(items, "south", "")).toEqual([]);
  });
});

describe("stepIndex", () => {
  it("끝에서 넘기면 처음으로, 처음에서 뒤로 가면 끝으로", () => {
    expect(stepIndex(0, 1, 3)).toBe(1);
    expect(stepIndex(2, 1, 3)).toBe(0);
    expect(stepIndex(0, -1, 3)).toBe(2);
  });

  it("목록이 비어 있으면 0", () => {
    expect(stepIndex(5, 1, 0)).toBe(0);
  });

  it("거른 뒤 목록이 짧아져도 범위 안으로 들어온다", () => {
    expect(stepIndex(7, 0, 3)).toBe(1);
  });
});

describe("quizResult", () => {
  it("가장 많이 고른 테마", () => {
    expect(quizResult(["바다", "카페", "바다"])).toBe("바다");
  });

  it("같은 수면 먼저 고른 것", () => {
    expect(quizResult(["숲", "시장", "오름"])).toBe("숲");
  });

  it("아직 고르지 않은 질문은 세지 않고, 하나도 없으면 null", () => {
    expect(quizResult([undefined, "역사", undefined])).toBe("역사");
    expect(quizResult([undefined, undefined])).toBeNull();
    expect(quizResult([])).toBeNull();
  });
});

describe("seasonText", () => {
  it("이어지는 달은 처음 ~ 끝", () => {
    expect(seasonText([4, 5])).toBe("4 ~ 5월");
    expect(seasonText([11, 12, 1, 2])).toBe("11 ~ 2월"); // 해를 넘겨도 이어진 것으로 봅니다
  });

  it("띄엄띄엄이면 모두 적는다", () => {
    expect(seasonText([6, 7, 10, 11])).toBe("6 · 7 · 10 · 11월");
  });

  it("한 달 · 열두 달 · 없음", () => {
    expect(seasonText([9])).toBe("9월");
    expect(seasonText([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBe("연중");
    expect(seasonText([])).toBe("");
  });
});

describe("양조장 방문 정보 링크", () => {
  it("주소는 네이버 지도 검색으로, 전화는 숫자만 남긴 tel: 로", () => {
    expect(addressMapLink("제주시 애월읍 애원로 283")).toBe(
      "https://map.naver.com/p/search/%EC%A0%9C%EC%A3%BC%EC%8B%9C%20%EC%95%A0%EC%9B%94%EC%9D%8D%20%EC%95%A0%EC%9B%90%EB%A1%9C%20283",
    );
    expect(telLink("064-799-4225")).toBe("tel:0647994225");
    expect(telLink("0507-1416-5046")).toBe("tel:050714165046");
  });
});

describe("osmLink", () => {
  it("위치를 여는 지도 주소를 만든다", () => {
    expect(osmLink(33.4, 126.3)).toBe("https://www.openstreetmap.org/?mlat=33.4&mlon=126.3#map=14/33.4/126.3");
  });
});
