// 짝 맞추기(음식 × 술)의 계산. 화면 없이 테스트할 수 있게 순수 함수로 둡니다(앱의 dogam_pairing.dart 와 같은 규칙).
import { shortDrinkName } from "./breweryDrinks";
import type { LocalPairing } from "./types";

/** 음식 분류 — 서버의 food_group 값과 화면에 보일 이름. 취향 찾기의 "함께할 음식"과 같은 말입니다. */
export const FOOD_GROUPS = [
  { id: "해산물", label: "해산물" },
  { id: "고기", label: "고기" },
  { id: "가벼운 안주", label: "떡 · 가벼운 안주" },
] as const;

export type FoodGroupView = { id: string; label: string; items: LocalPairing[] };

/** 분류별로 묶은 음식. group 이 빈 글자면 모든 분류, 음식이 없는 분류는 뺍니다. 표에 없는 분류는 맨 뒤 "그 밖"으로. */
export function groupPairings(pairings: LocalPairing[], group = ""): FoodGroupView[] {
  const known: string[] = FOOD_GROUPS.map((g) => g.id);
  const views: FoodGroupView[] = [
    ...FOOD_GROUPS.map((g) => ({ id: g.id as string, label: g.label as string, items: pairings.filter((p) => p.food_group === g.id) })),
    { id: "그 밖", label: "그 밖", items: pairings.filter((p) => !known.includes(p.food_group)) },
  ];
  return views.filter((v) => v.items.length > 0 && (!group || v.id === group));
}

export type DrinkCount = { name: string; label: string; icon: string; count: number };

/** "술로 거르기" 단추 — 술 도감 차례대로, 짝이 하나라도 있는 술만, 짝 수와 함께. */
export function drinkCounts(pairings: LocalPairing[], drinks: { name: string; icon: string }[]): DrinkCount[] {
  return drinks
    .map((d) => ({ name: d.name, label: shortDrinkName(d.name), icon: d.icon, count: pairings.filter((p) => p.drink === d.name).length }))
    .filter((d) => d.count > 0);
}

/** 술로 거른 뒤 고른 음식이 그 술의 짝이 아니면, 그 술의 첫 짝으로 옮깁니다. 술을 안 골랐으면(빈 이름) 그대로. */
export function keepPicked(pairings: LocalPairing[], pickedId: string, drink: string): string {
  const picked = pairings.find((p) => p.id === pickedId);
  if (!drink || picked?.drink === drink) return pickedId;
  return pairings.find((p) => p.drink === drink)?.id ?? pickedId;
}

/** 홈에 보일 짝 n 개 — 술마다 첫 짝을 먼저 고르고(한 술로만 채워지지 않게), 모자라면 적어 둔 차례대로 채웁니다. */
export function pickVariety(pairings: LocalPairing[], n: number): LocalPairing[] {
  const firsts = pairings.filter((p, i) => pairings.findIndex((q) => q.drink === p.drink) === i);
  const rest = pairings.filter((p) => !firsts.includes(p));
  return [...firsts, ...rest].slice(0, n);
}

/** 같은 술과 어울리는 다른 음식 이름. */
export function sameDrinkFoods(pairings: LocalPairing[], picked: LocalPairing): string[] {
  return pairings.filter((p) => p.drink === picked.drink && p.id !== picked.id).map((p) => p.food);
}

export type BuyLink = { label: string; href: string; icon: "table" | "market" | "brewery" | "drinks" };

/**
 * 오른쪽 맨 밑 "사러 가기" 링크. 바깥 판매 사이트와는 잇지 않고 도감 안의 화면으로만 잇습니다
 * (음식점 · 시장 → 즐기기 · 알기, 양조장 · 술 → 경험하기 · 찾기).
 */
export function buyLinks(pages: { table: string; season: string; breweries: string; drinks: string }): { food: BuyLink[]; drink: BuyLink[] } {
  return {
    food: [
      { label: "곁들이는 음식점", href: pages.table, icon: "table" },
      { label: "시장 · 제철 재료", href: pages.season, icon: "market" },
    ],
    drink: [
      { label: "빚는 양조장", href: pages.breweries, icon: "brewery" },
      { label: "술 도감에서 보기", href: pages.drinks, icon: "drinks" },
    ],
  };
}

/** 술 이름이 드는 찾기 갈래의 id(서버 분류 표 drinks[].sool_group). 모르면 빈 글. */
export function drinkGroupId(name: string, drinks: { name: string; sool_group?: string }[]): string {
  return drinks.find((d) => d.name === name)?.sool_group ?? "";
}

export type PairingGroup = { id: string; name: string; icon: string; count: number };

/** 음식으로 찾기의 "술로 거르기" 단추 — 찾기 메뉴와 같은 갈래로, 짝이 하나라도 있는 갈래만(메뉴 차례대로). */
export function pairingGroups(
  pairings: LocalPairing[],
  drinks: { name: string; sool_group?: string }[],
  groups: { id: string; name: string; icon: string }[],
): PairingGroup[] {
  return groups
    .map((g) => ({ id: g.id, name: g.name, icon: g.icon, count: pairings.filter((p) => drinkGroupId(p.drink, drinks) === g.id).length }))
    .filter((g) => g.count > 0);
}

/** 갈래로 거른 뒤 고른 음식이 그 갈래의 짝이 아니면, 그 갈래의 첫 짝으로 옮깁니다. 갈래를 안 골랐으면(빈 id) 그대로. */
export function keepPickedInGroup(pairings: LocalPairing[], pickedId: string, group: string, drinks: { name: string; sool_group?: string }[]): string {
  const inGroup = (p: LocalPairing) => drinkGroupId(p.drink, drinks) === group;
  const picked = pairings.find((p) => p.id === pickedId);
  if (!group || (picked && inGroup(picked))) return pickedId;
  return pairings.find(inGroup)?.id ?? pickedId;
}
