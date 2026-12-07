import { describe, expect, it } from "vitest";
import { drinkFilters, kindHint, kindWord, makesDrink, shortDrinkName } from "./breweryDrinks";

const drinks = [
  { name: "오메기술", icon: "amphora" },
  { name: "고소리술", icon: "still" },
  { name: "제주 막걸리", icon: "bowl" },
  { name: "제주 수제 맥주", icon: "beer" },
];
const breweries = [
  { drinks: ["오메기술", "고소리술"] },
  { drinks: ["고소리술", "오메기술"] },
  { drinks: ["제주 수제 맥주"] },
];

describe("술 이름 · 종류를 짧게", () => {
  it("앞의 '제주 '를 뗀다", () => {
    expect(shortDrinkName("제주 수제 맥주")).toBe("수제 맥주");
    expect(shortDrinkName("오메기술")).toBe("오메기술");
  });

  it("종류는 한 낱말로 — 표, 괄호 속 말, 그대로", () => {
    expect(kindWord("증류식 소주")).toBe("증류주");
    expect(kindWord("희석식 소주")).toBe("소주");
    expect(kindWord("맑은 술(약주)")).toBe("약주");
    expect(kindWord("과실주")).toBe("과실주");
  });
});

describe("술 종류로 보기", () => {
  it("도감 차례대로, 빚는 곳이 있는 술만, 양조장 수와 함께", () => {
    expect(drinkFilters(breweries, drinks)).toEqual([
      { name: "오메기술", label: "오메기술", icon: "amphora", count: 2 },
      { name: "고소리술", label: "고소리술", icon: "still", count: 2 },
      { name: "제주 수제 맥주", label: "수제 맥주", icon: "beer", count: 1 },
    ]);
  });

  it("고른 술을 빚는 양조장만, 고르지 않으면 모두", () => {
    expect(breweries.filter((b) => makesDrink(b, "고소리술"))).toHaveLength(2);
    expect(breweries.filter((b) => makesDrink(b, "제주 막걸리"))).toHaveLength(0);
    expect(breweries.filter((b) => makesDrink(b, ""))).toHaveLength(3);
  });
});

describe("kindHint", () => {
  it("이름에 종류 말이 이미 있으면 빈 글, 아니면 한 낱말", () => {
    expect(kindHint("제주 증류주", "증류주")).toBe("");
    expect(kindHint("제주 과일 리큐르", "리큐르")).toBe("");
    expect(kindHint("고소리술", "증류식 소주")).toBe("증류주");
    expect(kindHint("제주 막걸리", "탁주")).toBe("탁주");
  });
});
