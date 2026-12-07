import { describe, expect, it } from "vitest";
import { buyLinks, drinkCounts, drinkGroupId, groupPairings, keepPicked, keepPickedInGroup, pairingGroups, pickVariety, sameDrinkFoods, splitPopular, foodSections, sectionOf } from "./pairing";
import type { LocalPairing } from "./types";

const pair = (id: string, food: string, food_group: string, drink: string): LocalPairing => ({
  id, food, food_group, drink, motif: "soup", months: [1], season: "겨울", tags: ["구수"], reason: "이유", dummy: true,
});
const PAIRS = [
  pair("a", "옥돔구이", "해산물", "오메기술"),
  pair("b", "돔베고기", "고기", "고소리술"),
  pair("c", "빙떡", "가벼운 안주", "오메기술"),
  pair("d", "방어회", "해산물", "고소리술"),
];
const DRINKS = [
  { name: "오메기술", icon: "amphora" },
  { name: "고소리술", icon: "still" },
  { name: "제주 수제 맥주", icon: "beer" },
];

describe("groupPairings", () => {
  it("분류 차례(해산물 · 고기 · 떡 · 가벼운 안주)로 묶는다", () => {
    const groups = groupPairings(PAIRS);
    expect(groups.map((g) => g.label)).toEqual(["해산물", "고기", "떡 · 가벼운 안주"]);
    expect(groups[0].items.map((p) => p.food)).toEqual(["옥돔구이", "방어회"]);
  });
  it("분류를 고르면 그 분류만", () => {
    expect(groupPairings(PAIRS, "고기").map((g) => g.id)).toEqual(["고기"]);
  });
  it("표에 없는 분류는 맨 뒤 '그 밖'으로, 빈 분류는 뺀다", () => {
    const groups = groupPairings([pair("x", "몸국", "국", "고소리술")]);
    expect(groups.map((g) => g.id)).toEqual(["그 밖"]);
  });
});

describe("drinkCounts", () => {
  it("술 도감 차례대로, 짝이 있는 술만, 짧은 이름과 수", () => {
    expect(drinkCounts(PAIRS, DRINKS)).toEqual([
      { name: "오메기술", label: "오메기술", icon: "amphora", count: 2 },
      { name: "고소리술", label: "고소리술", icon: "still", count: 2 },
    ]);
  });
});

describe("keepPicked", () => {
  it("술을 안 골랐거나 고른 음식이 그 술의 짝이면 그대로", () => {
    expect(keepPicked(PAIRS, "a", "")).toBe("a");
    expect(keepPicked(PAIRS, "a", "오메기술")).toBe("a");
  });
  it("짝이 아니면 그 술의 첫 짝으로", () => {
    expect(keepPicked(PAIRS, "a", "고소리술")).toBe("b");
  });
});

describe("pickVariety", () => {
  it("술마다 첫 짝을 먼저, 모자라면 차례대로", () => {
    expect(pickVariety(PAIRS, 3).map((p) => p.id)).toEqual(["a", "b", "c"]);
    expect(pickVariety(PAIRS, 2).map((p) => p.drink)).toEqual(["오메기술", "고소리술"]);
  });
});

describe("sameDrinkFoods", () => {
  it("같은 술의 다른 음식만", () => {
    expect(sameDrinkFoods(PAIRS, PAIRS[0])).toEqual(["빙떡"]);
  });
});

describe("buyLinks", () => {
  it("도감 안 화면으로만 잇는다(바깥 사이트 없음)", () => {
    const links = buyLinks({ table: "/dogam/table" });
    expect(links.food.every((l) => l.href.startsWith("/dogam/"))).toBe(true);
    // 시장 · 제철 재료는 빼고 곁들이는 음식점만 — 술은 찾기 카드로 잇습니다
    expect(links.food.map((l) => l.label)).toEqual(["곁들이는 음식점"]);
  });
});

describe("splitPopular", () => {
  it("한 무리를 향토 음식과 대중 음식으로 나누고 차례는 그대로", () => {
    const items = [PAIRS[0], { ...PAIRS[1], id: "x", food: "치킨", popular: true }, PAIRS[3], { ...PAIRS[1], id: "y", food: "피자", popular: true }];
    const r = splitPopular(items);
    expect(r.local.map((p) => p.food)).toEqual(["옥돔구이", "방어회"]);
    expect(r.popular.map((p) => p.food)).toEqual(["치킨", "피자"]);
  });
});

describe("술로 거르기 — 찾기 갈래", () => {
  const table = [
    { name: "오메기술", sool_group: "yakju" },
    { name: "고소리술", sool_group: "soju" },
  ];
  const groups = [
    { id: "makgeolli", name: "제주 막걸리", icon: "bowl" },
    { id: "yakju", name: "제주 약주 · 청주", icon: "glass" },
    { id: "soju", name: "제주 소주", icon: "still" },
  ];

  it("술 이름을 분류 표로 갈래 id 로 — 모르면 빈 글", () => {
    expect(drinkGroupId("오메기술", table)).toBe("yakju");
    expect(drinkGroupId("모르는 술", table)).toBe("");
  });

  it("단추는 짝이 있는 갈래만, 메뉴 차례대로 짝 수와 함께", () => {
    expect(pairingGroups(PAIRS, table, groups).map((g) => [g.name, g.count])).toEqual([
      ["제주 약주 · 청주", 2],
      ["제주 소주", 2],
    ]);
  });

  it("갈래를 고르면 고른 음식이 그 갈래 짝이 아닐 때 그 갈래의 첫 짝으로", () => {
    expect(keepPickedInGroup(PAIRS, "a", "soju", table)).toBe("b");
    expect(keepPickedInGroup(PAIRS, "b", "soju", table)).toBe("b");
    expect(keepPickedInGroup(PAIRS, "a", "", table)).toBe("a");
  });
});

describe("foodSections", () => {
  const chicken = { ...PAIRS[1], id: "x", food: "닭강정", popular: true };

  it("음식 무리별 섹션 — 01부터 번호, 대중 음식도 제 무리 섹션에", () => {
    const r = foodSections([...PAIRS, chicken]);
    expect(r.map((s) => [s.no, s.label, s.items.length])).toEqual([
      ["01", "해산물", 2],
      ["02", "고기", 2],
      ["03", "떡 · 가벼운 안주", 1],
    ]);
  });

  it("빈 섹션은 빼고 번호를 당깁니다", () => {
    expect(foodSections([PAIRS[1], chicken]).map((s) => [s.no, s.id])).toEqual([["01", "고기"]]);
  });

  it("짝이 드는 섹션은 음식 무리", () => {
    expect(sectionOf(PAIRS[0])).toBe("해산물");
    expect(sectionOf(chicken)).toBe("고기");
  });
});
