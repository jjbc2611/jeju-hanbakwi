import { describe, expect, it } from "vitest";
import { breweryGroups, drinkFilters, groupFilters, kindHint, kindWord, makesDrink, makesGroup, shortDrinkName } from "./breweryDrinks";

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

describe("양조장 · 찾기 갈래", () => {
  const groups = [{ id: "makgeolli" }, { id: "yakju" }, { id: "soju" }, { id: "flower" }];
  const sool = [
    { makers: [{ brewery: "제주샘주", type: "yakju" }, { brewery: "제주술익는집", type: "yakju" }] },
    { makers: [{ brewery: "제주샘주", type: "soju" }, { brewery: "제주샘주", type: "soju" }, { brewery: "탐라아라길", type: "flower" }] },
    { makers: [{ brewery: "멜", type: "makgeolli" }] },
  ];
  const places = [{ name: "제주샘주" }, { name: "제주술익는집" }, { name: "멜" }];

  it("양조장이 빚는 술을 갈래별로 센다(메뉴 차례대로)", () => {
    expect(breweryGroups("제주샘주", sool, groups)).toEqual([
      { id: "yakju", count: 1 },
      { id: "soju", count: 2 },
    ]);
    expect(breweryGroups("없는 곳", sool, groups)).toEqual([]);
  });

  it("갈래를 고르지 않으면 모두, 고르면 그 갈래를 빚는 곳만", () => {
    expect(makesGroup("멜", sool, "")).toBe(true);
    expect(makesGroup("멜", sool, "makgeolli")).toBe(true);
    expect(makesGroup("멜", sool, "soju")).toBe(false);
  });

  it("단추는 지도에 있는 양조장이 빚는 갈래만 — 탐라아라길 꽃술은 빠진다", () => {
    expect(groupFilters(places, sool, groups).map((f) => [f.group.id, f.count])).toEqual([
      ["makgeolli", 1],
      ["yakju", 2],
      ["soju", 1],
    ]);
  });
});
