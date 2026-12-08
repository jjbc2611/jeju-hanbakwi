// 06 즐기기의 계산 — 화면 없이 테스트하려고 순수 함수로 둡니다.
import type { EnjoyPromotion } from "./types";

export const ENJOY_CITIES = ["제주시", "서귀포시"] as const;

/** 구매처("구매처"로 적힌 곳)인지. 아니면 프로모션을 하는 음식점(술집 · 식당). */
export function isShop(promo: EnjoyPromotion): boolean {
  return promo.kind === "구매처";
}

export type PlaceKind = "" | "shop" | "promo";

/** 고른 갈래("" 이면 모두)와 맞는지. */
export function kindFits(promo: EnjoyPromotion, kind: PlaceKind): boolean {
  return !kind || (kind === "shop") === isShop(promo);
}

/** 구매처 · 프로모션 수. */
export function kindCounts(promos: EnjoyPromotion[]): { all: number; shop: number; promo: number } {
  const shop = promos.filter(isShop).length;
  return { all: promos.length, shop, promo: promos.length - shop };
}

/** 프로모션 술 단추에 둘 술 이름. 도감의 술 순서를 따르고, 하나라도 있는 술만(눌러서 빈 화면이 나오지 않게). */
export function promoDrinkNames(drinkNames: string[], promos: EnjoyPromotion[]): string[] {
  return drinkNames.filter((name) => promos.some((p) => p.drinks.includes(name)));
}

/** 고른 술("" 이면 모든 술)과 맞는 프로모션인지. */
export function promoFits(promo: EnjoyPromotion, drink: string): boolean {
  return !drink || promo.drinks.includes(drink);
}

/** 시 별로 묶기. 빈 시는 뺍니다. */
export function promosByCity(promos: EnjoyPromotion[]): { city: string; list: EnjoyPromotion[] }[] {
  return ENJOY_CITIES.map((city) => ({ city, list: promos.filter((p) => p.area === city) })).filter((g) => g.list.length > 0);
}
