import { describe, expect, it } from "vitest";
import { EMPTY_ANSWERS, QUESTIONS, SKIP, hasCriteria, isComplete, matchDrinks, scoreDrink } from "./match";
import type { LocalDrink } from "./types";

const drink = (id: string, strength: number, flavors: string[], foods: string[]): LocalDrink => ({
  id,
  name: id,
  kind: "",
  icon: "",
  strength: "",
  story: "",
  taste: "",
  pairing: [],
  profile: { strength, flavors, foods },
  makers: [],
});

const DRINKS = [
  drink("막걸리", 1, ["달콤", "구수"], ["해산물", "고기"]),
  drink("고소리술", 3, ["구수", "깔끔"], ["고기"]),
  drink("감귤 와인", 2, ["새콤", "달콤"], ["해산물", "가벼운 안주"]),
];

describe("scoreDrink", () => {
  it("세 가지가 다 맞으면 100%, 까닭 세 줄", () => {
    const r = scoreDrink(DRINKS[1], { strength: 3, flavor: "구수", food: "고기" });
    expect(r.percent).toBe(100);
    expect(r.reasons).toEqual(["진하게 마시기 좋은 도수", "구수한 맛", "고기와 잘 어울림"]);
  });

  it("도수가 한 칸 어긋나면 조금만 점수를 줌", () => {
    const near = scoreDrink(DRINKS[2], { strength: 3, flavor: null, food: null });
    const far = scoreDrink(DRINKS[0], { strength: 3, flavor: null, food: null });
    expect(near.score).toBeGreaterThan(far.score);
    expect(far.score).toBe(0);
  });

  it("술만 즐겨요(빈 글자)는 음식을 셈에 넣지 않음", () => {
    const r = scoreDrink(DRINKS[0], { strength: 1, flavor: "달콤", food: "" });
    expect(r.percent).toBe(100);
  });

  it("아무것도 답하지 않으면 0%", () => {
    expect(scoreDrink(DRINKS[0], EMPTY_ANSWERS).percent).toBe(0);
  });
});

describe("matchDrinks", () => {
  it("가장 잘 맞는 술이 맨 앞", () => {
    expect(matchDrinks(DRINKS, { strength: 2, flavor: "새콤", food: "해산물" })[0].drink.id).toBe("감귤 와인");
    expect(matchDrinks(DRINKS, { strength: 3, flavor: "깔끔", food: "고기" })[0].drink.id).toBe("고소리술");
  });

  it("점수가 같으면 받은 차례 그대로", () => {
    expect(matchDrinks(DRINKS, EMPTY_ANSWERS).map((r) => r.drink.id)).toEqual(["막걸리", "고소리술", "감귤 와인"]);
  });

  it("맛이 정해지지 않은 분류(꽃술 · 기타)는 견주지 않음", () => {
    const withOther = [...DRINKS, drink("기타", 2, [], [])];
    expect(matchDrinks(withOther, { strength: 2, flavor: null, food: null }).map((r) => r.drink.id)).not.toContain("기타");
  });

  it("받은 목록은 바꾸지 않음", () => {
    const copy = [...DRINKS];
    matchDrinks(DRINKS, { strength: 3, flavor: "구수", food: "고기" });
    expect(DRINKS).toEqual(copy);
  });
});

describe("물음", () => {
  it("세 물음 모두 답해야 완료", () => {
    expect(isComplete(EMPTY_ANSWERS)).toBe(false);
    expect(isComplete({ strength: 1, flavor: "달콤", food: "" })).toBe(true);
  });

  it("물음은 도수 · 맛 · 음식 셋", () => {
    expect(QUESTIONS.map((q) => q.key)).toEqual(["strength", "flavor", "food"]);
  });
});

describe("선택 안 함", () => {
  it("물음마다 맨 끝에 '선택 안 함'이 있다", () => {
    for (const q of QUESTIONS) expect(q.options.at(-1)).toMatchObject({ value: SKIP, label: "선택 안 함" });
  });

  it("'선택 안 함'도 답이라 세 물음을 다 고른 것으로 본다", () => {
    expect(isComplete({ strength: SKIP, flavor: SKIP, food: SKIP })).toBe(true);
  });

  it("고르지 않은 물음은 점수에서 빼고, 고른 것만으로 맞춤 정도를 낸다", () => {
    const r = scoreDrink(DRINKS[1], { strength: SKIP, flavor: "구수", food: SKIP });
    expect(r.percent).toBe(100);
    expect(r.reasons).toEqual(["구수한 맛"]);
  });

  it("모두 '선택 안 함'이면 따질 조건이 없고, 도감 차례대로 나온다", () => {
    const answers = { strength: SKIP, flavor: SKIP, food: SKIP } as const;
    expect(hasCriteria(answers)).toBe(false);
    expect(hasCriteria({ ...answers, strength: 2 })).toBe(true);
    expect(matchDrinks(DRINKS, answers).map((r) => r.drink.name)).toEqual(["막걸리", "고소리술", "감귤 와인"]);
  });
});
