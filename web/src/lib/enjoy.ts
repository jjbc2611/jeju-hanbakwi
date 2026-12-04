// 06 즐기기의 계산 — 화면 없이 테스트하려고 순수 함수로 둡니다.
import type { EnjoyPromotion } from "./types";

export const ENJOY_CITIES = ["제주시", "서귀포시"] as const;

/** 프로모션 술 단추에 둘 술 이름. 도감의 술 순서를 따르고, 프로모션이 하나라도 있는 술만(눌러서 빈 화면이 나오지 않게). */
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
