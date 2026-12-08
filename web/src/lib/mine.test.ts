import { describe, expect, it } from "vitest";
import { WAYS, arcPath, placesForFood, colorIdsInSeason, colorsInMonth, drinksOfColor, heritageDrinks, monthRange, randomWay, seasonOfMonth, wayOf } from "./mine";
import type { LocalColor, LocalDrink, LocalRestaurant } from "./types";

const color = (id: string, months: number[], drinks: string[]): LocalColor => ({
  id, no: "01", name: id, en: id, hex: "#000", place: "", line: "", notes: [], drinks, food: [], months, credit: { author: "a", license: "CC0" },
});
const drink = (name: string) => ({ id: name, name }) as unknown as LocalDrink;

describe("나의 제주술 계산", () => {
  it("갈래는 네 개이고 모르는 주소 값은 색으로 돌아간다", () => {
    expect(WAYS.map((w) => w.mark)).toEqual(["I", "II", "III", "IV"]);
    expect(wayOf("food")).toBe("food");
    expect(wayOf("nope")).toBe("color");
    expect(wayOf(null)).toBe("color");
  });
  it("달로 계절을 안다(12월은 겨울, 3월은 봄)", () => {
    expect(seasonOfMonth(12)).toBe("겨울");
    expect(seasonOfMonth(1)).toBe("겨울");
    expect(seasonOfMonth(3)).toBe("봄");
    expect(seasonOfMonth(99)).toBe("");
  });
  it("지금 제철인 빛과 계절 탭을 거른다", () => {
    const cs = [color("a", [12, 1], []), color("b", [3, 4], []), color("c", [7], [])];
    expect(colorsInMonth(cs, 12).map((c) => c.id)).toEqual(["a"]);
    expect(colorIdsInSeason(cs, "")).toEqual(["a", "b", "c"]);
    expect(colorIdsInSeason(cs, "겨울")).toEqual(["a"]);
    expect(colorIdsInSeason(cs, "여름")).toEqual(["c"]);
  });
  it("제철 달을 한 줄로 쓴다(연말을 넘겨도 이어서)", () => {
    expect(monthRange([11, 12, 1, 2, 3])).toBe("11월 – 3월");
    expect(monthRange([3, 4, 5])).toBe("3월 – 5월");
    expect(monthRange([7])).toBe("7월");
    expect(monthRange([])).toBe("");
    expect(monthRange([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBe("사계절");
  });
  it("빛의 술은 도감에 있는 것만, 으뜸이 앞", () => {
    const c = color("a", [], ["고소리술", "없는술", "오메기술"]);
    expect(drinksOfColor(c, [drink("오메기술"), drink("고소리술")]).map((d) => d.name)).toEqual(["고소리술", "오메기술"]);
  });
  it("고리 조각 경로는 바깥 호와 안쪽 호로 닫힌다", () => {
    const d = arcPath(-90, -45, 96, 82, 108, 108);
    expect(d.startsWith("M108 12")).toBe(true);
    expect(d.match(/A/g)).toHaveLength(2);
    expect(d.endsWith("Z")).toBe(true);
  });
  it("전통주는 적힌 차례, 도감에 없는 술은 뺀다", () => {
    const out = heritageDrinks([{ drink: "고소리술", history: "x" }, { drink: "없음", history: "y" }], [drink("오메기술"), drink("고소리술")]);
    expect(out).toHaveLength(1);
    expect(out[0].history).toBe("x");
  });
  it("곁들이는 곳은 음식이 있는 곳 → 술이 맞는 곳 → 나머지 차례", () => {
    const place = (id: string, dishes: string[], drinks: string[]) => ({ id, dishes, drinks }) as unknown as LocalRestaurant;
    const ps = [place("a", [], []), place("b", [], ["오메기술"]), place("c", ["돔베고기"], []), place("d", ["돔베고기"], ["오메기술"])];
    expect(placesForFood(ps, "돔베고기", "오메기술").map((p) => p.id)).toEqual(["d", "c", "b", "a"]);
    expect(placesForFood(ps, "", "").map((p) => p.id)).toEqual(["a", "b", "c", "d"]);
  });

  it("randomWay: 0 ~ 1 의 수를 네 갈래 중 하나로(끝값도 안전하게)", () => {
    expect(randomWay(0).key).toBe("color");
    expect(randomWay(0.3).key).toBe("taste");
    expect(randomWay(0.6).key).toBe("food");
    expect(randomWay(0.99).key).toBe("heritage");
    expect(randomWay(1).key).toBe("heritage");
  });
});
