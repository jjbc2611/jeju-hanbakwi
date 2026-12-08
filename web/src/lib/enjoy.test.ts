import { describe, expect, it } from "vitest";
import { isShop, kindCounts, kindFits, promoDrinkNames, promoFits, promosByCity } from "./enjoy";
import type { EnjoyPromotion } from "./types";

const promo = (id: string, area: string, drinks: string[]): EnjoyPromotion => ({
  id, name: id, kind: "술집", region: "", area, town: "", lat: 33.4, lng: 126.5,
  offer: "", period: "", hours: "", closed: "", detail: "", drinks, image: "", credit: null, dummy: true,
});
const promos = [promo("a", "서귀포시", ["오메기술"]), promo("b", "제주시", ["고소리술", "오메기술"])];

describe("즐기기 프로모션", () => {
  it("프로모션이 있는 술만 도감 순서대로 단추에 둔다", () => {
    expect(promoDrinkNames(["감귤 와인", "고소리술", "오메기술"], promos)).toEqual(["고소리술", "오메기술"]);
  });
  it("모든 술이면 다 맞고, 술을 고르면 그 술이 있는 곳만 맞다", () => {
    expect(promoFits(promos[0], "")).toBe(true);
    expect(promoFits(promos[0], "고소리술")).toBe(false);
    expect(promoFits(promos[1], "고소리술")).toBe(true);
  });
  it("제주시 · 서귀포시 순서로 묶고 빈 시는 뺀다", () => {
    expect(promosByCity(promos).map((g) => [g.city, g.list.map((p) => p.id)])).toEqual([["제주시", ["b"]], ["서귀포시", ["a"]]]);
    expect(promosByCity([promos[0]]).map((g) => g.city)).toEqual(["서귀포시"]);
  });
  it("구매처와 프로모션 음식점을 가르고 수를 센다", () => {
    const shop = { ...promo("s", "제주시", []), kind: "구매처" };
    expect(isShop(shop)).toBe(true);
    expect(isShop(promos[0])).toBe(false);
    const all = [shop, ...promos];
    expect(kindCounts(all)).toEqual({ all: 3, shop: 1, promo: 2 });
    expect(all.filter((p) => kindFits(p, "shop")).map((p) => p.id)).toEqual(["s"]);
    expect(all.filter((p) => kindFits(p, "promo")).map((p) => p.id)).toEqual(["a", "b"]);
    expect(all.filter((p) => kindFits(p, "")).length).toBe(3);
  });
});
