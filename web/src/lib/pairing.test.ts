import { describe, expect, it } from "vitest";
import { buyLinks, drinkCounts, groupPairings, keepPicked, pickVariety, sameDrinkFoods } from "./pairing";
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
    const links = buyLinks({ table: "/dogam/table", season: "/dogam/season", breweries: "/dogam/breweries", drinks: "/dogam/drinks" });
    const all = [...links.food, ...links.drink];
    expect(all.every((l) => l.href.startsWith("/dogam/"))).toBe(true);
    expect(links.drink.map((l) => l.label)).toEqual(["빚는 양조장", "술 도감에서 보기"]);
  });
});
