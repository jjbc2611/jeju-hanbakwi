// 제주 술 · 특산품 도감(탐라아라길) 화면들의 계산. 화면 없이 테스트할 수 있게 순수 함수로 뺐습니다.
import type { Brewery, DrinkMaker, LocalCompany, LocalDrink, LocalProduct, LocalShop, SoolGroup } from "./types";

/**
 * 술 한 가지의 색. bg 는 도장 · 띠 바탕, text 는 그 위 글자, accent 는 카드 위에 쓰는 글자 · 무늬 색입니다.
 * night 면 카드를 먹색 바탕으로 칠합니다 — 흰 꽃(메밀꽃)은 한지 위에서 보이지 않아, 달밤의 메밀밭처럼 어둠 위에 띄웁니다.
 */
export type Tone = { bg: string; text: string; accent: string; night?: boolean };

// Tailwind 는 소스에 통째로 적힌 클래스만 만들어 줍니다. 그래서 "bg-" + 이름 처럼 이어 붙이지 않고 전부 적어 둡니다.
// 꽃술은 서버가 주는 차례(동백 → 유채 → 메밀꽃)대로 색을 입힙니다.
export const FLOWER_TONES: Tone[] = [
  { bg: "bg-dongbaek", text: "text-white", accent: "text-dongbaek" },
  { bg: "bg-yuchae", text: "text-meok", accent: "text-yuchae" },
  // 메밀꽃은 흰 꽃입니다. 흰 도장(금빛 테)과 흰 글씨를 먹색 카드 위에 둡니다.
  { bg: "bg-white", text: "text-meok", accent: "text-white", night: true },
];

export const PAIRING_TONES: Tone[] = [
  { bg: "bg-meok", text: "text-hanji", accent: "text-meok" },
  { bg: "bg-gold", text: "text-white", accent: "text-gold" },
  { bg: "bg-dongbaek", text: "text-white", accent: "text-dongbaek" },
  { bg: "bg-bada", text: "text-white", accent: "text-bada" },
];

/** n 번째 색. 술이 색보다 많아지면 처음 색부터 다시 씁니다(화면이 깨지지 않게). */
/** 꽃술 이름에 든 꽃(동백 · 유채 · 메밀)으로 FLOWER_TONES 의 색을 고릅니다. 다른 술이면 null. */
export function flowerSealTone(name: string): Tone | null {
  const index = ["동백", "유채", "메밀"].findIndex((flower) => name.includes(flower));
  return index < 0 ? null : FLOWER_TONES[index];
}

export function toneAt(tones: Tone[], index: number): Tone {
  return tones[index % tones.length];
}

/**
 * 소개의 lineup 에서 이름에 keyword 가 든 묶음의 술 이름들. ("꽃술" → ["동백꽃", "유채꽃", "메밀꽃"])
 * 묶음 이름이 "꽃술 3종" 처럼 개수까지 붙어 오므로 앞부분만 맞춰 봅니다. 없으면 빈 목록입니다.
 */
export function lineupItems(company: Pick<LocalCompany, "lineup">, keyword: string): string[] {
  return company.lineup.find((group) => group.group.includes(keyword))?.items ?? [];
}

/**
 * 양조장 내력 한 줄의 앞머리 표시. 줄 맨 앞의 연 · 월을 큰 글씨로 따로 보이려고 뽑습니다.
 * ("2017년부터 …" → "2017", "2026년 4월, …" → "2026.4") 연도가 없는 줄은 오늘의 일이라 "지금"입니다.
 */
export function historyMark(line: string): string {
  const found = line.trim().match(/^(\d{4})년(?:\s*(\d{1,2})월)?/);
  if (!found) return "지금";
  return found[2] ? `${found[1]}.${found[2]}` : found[1];
}

/** 도장에 새길 첫 글자. ("동백꽃" → "동") 앞뒤 빈칸은 무시합니다. */
export function sealChar(name: string): string {
  return name.trim().charAt(0);
}

/** 지금 피는 꽃을 앞으로. 꽃이 아홉 가지라, 흐린 꽃 뒤에 묻히지 않게 합니다(같은 무리 안은 받은 차례 그대로). */
export function bloomFirst<T extends { in_bloom: boolean }>(flowers: T[]): T[] {
  return [...flowers].sort((a, b) => Number(b.in_bloom) - Number(a.in_bloom));
}

// ---------- 구매 · 판매처 링크 ----------

/** 쇼핑 검색 주소. 공식 구매처를 아직 모를 때 "어디서 파는지 찾아보기"로 씁니다. */
export function shoppingSearch(query: string): string {
  return `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(query.trim())}`;
}

/**
 * 탐라아라길 술의 구매 링크. 회사가 알려 준 공식 구매처(shop_url)가 있으면 그곳으로,
 * 아직 없으면 쇼핑 검색으로 잇습니다. 지어낸 가게 주소를 넣지 않으려고 이렇게 나눴습니다.
 * name 이 비어 있으면 양조장 전체를 찾습니다.
 */
export function buyLink(company: Pick<LocalCompany, "name" | "shop_url">, name = ""): { href: string; label: string; official: boolean } {
  const brand = company.name.replace(/\s*양조장$/, ""); // "탐라아라길 양조장" → "탐라아라길"
  const what = name ? `${brand} ${name}` : brand;
  if (company.shop_url) return { href: company.shop_url, label: `${what} 구매하기`, official: true };
  return { href: shoppingSearch(what), label: `${what} 구매처 찾아보기`, official: false };
}

/** 특산품을 파는 시장들. 서버가 준 id 차례대로, 목록에 없는 id 는 건너뜁니다. */
export function shopsOf(product: Pick<LocalProduct, "shops">, shops: LocalShop[]): LocalShop[] {
  return product.shops.flatMap((id) => shops.filter((shop) => shop.id === id));
}

/** 장날 글. "매일" 은 그대로, 오일장은 "2 · 7일 장" 처럼. */
export function marketDays(days: string): string {
  return days === "매일" ? "매일 열림" : `${days} 장`;
}

// ---------- 술 도감 ----------

/** 술의 분류(kind) — 처음 나온 차례대로, 겹치지 않게. 술을 더하면 분류 단추도 저절로 늘어납니다. */
export function drinkKinds(drinks: Pick<LocalDrink, "kind">[]): string[] {
  return [...new Set(drinks.map((drink) => drink.kind))];
}

/** 분류로 거르기. 빈 글자("")면 전부. */
export function filterDrinks<T extends Pick<LocalDrink, "kind">>(drinks: T[], kind: string): T[] {
  return kind ? drinks.filter((drink) => drink.kind === kind) : drinks;
}

/** 찾기의 술 카드 한 장: 술(maker)과 그 술이 속한 분류(drink). */
export type SoolCard = { maker: DrinkMaker; drink: LocalDrink };

/**
 * 찾기 화면의 술 카드들. group 분류(막걸리 · 소주 …)의 술만, group 이 ""이면 모든 술을 서버가 준 차례대로.
 * first 에 양조장 이름(탐라아라길)을 주면 그 양조장의 술을 맨 앞으로 올립니다. 나머지 차례는 그대로입니다.
 */
export function soolCards(drinks: LocalDrink[], group: string, first = ""): SoolCard[] {
  const cards = drinks
    .flatMap((drink) => (drink.makers ?? []).map((maker) => ({ maker, drink })))
    .filter((card) => !group || card.maker.type === group);
  if (!first) return cards;
  return [...cards.filter((c) => c.maker.brewery === first), ...cards.filter((c) => c.maker.brewery !== first)];
}

/** 이름만으로 열쇠말을 못 잡는 특산품의 열쇠말. */
const KEYWORD_OVERRIDES: Record<string, string[]> = { 오메기떡: ["오메기"] };

/**
 * 꽃 · 특산품 이름에서 술 소개글에서 찾을 열쇠말. ("메밀꽃" → 메밀, "노지 감귤" → 감귤, "녹차 (햇차)" → 녹차)
 * 괄호 안 설명을 빼고 마지막 낱말을 쓰며, 꽃 이름 끝의 "꽃"은 뗍니다. 두 글자 미만이면 맞는 술을 찾지 않습니다.
 */
export function relatedKeywords(name: string): string[] {
  if (KEYWORD_OVERRIDES[name]) return KEYWORD_OVERRIDES[name];
  const last = name.replace(/\(.*?\)/g, "").trim().split(/\s+/).pop() ?? "";
  const key = last.length > 2 && last.endsWith("꽃") ? last.slice(0, -1) : last;
  return key.length >= 2 ? [key] : [];
}

/**
 * 이 꽃 · 특산품을 쓴 술 카드. 양조장이 적은 술 이름 · 소개글(maker.name · note)과 술 갈래 이름에 열쇠말이 든 것만 고릅니다.
 * first 에 양조장 이름을 주면 그 양조장의 술을 앞에 둡니다. 맞는 술이 없으면 빈 목록입니다.
 */
export function drinksMadeWith(name: string, drinks: LocalDrink[], first = ""): SoolCard[] {
  const keys = relatedKeywords(name);
  if (keys.length === 0) return [];
  return soolCards(drinks, "", first).filter(({ maker, drink }) => keys.some((k) => `${maker.name} ${maker.note} ${drink.name}`.includes(k)));
}

/** 찾기에서 이 술 카드를 바로 보여 주는 주소 — 그 술의 분류를 열고, 카드가 있는 쪽으로 넘겨 눈에 띄게 합니다. */
export function soolMakerHref(maker: Pick<DrinkMaker, "type" | "name">): string {
  return `/dogam/drinks?group=${encodeURIComponent(maker.type)}&maker=${encodeURIComponent(maker.name)}`;
}

/** 카드들이 드는 찾기의 큰 주제(갈래) — 같은 갈래는 한 번만, 카드 차례대로, 그 갈래의 카드 수와 함께. 분류 표에 없는 갈래는 뺍니다. */
export function topicsOfCards(cards: SoolCard[], groups: SoolGroup[]): { group: SoolGroup; count: number }[] {
  const out: { group: SoolGroup; count: number }[] = [];
  for (const { maker } of cards) {
    const group = groups.find((g) => g.id === maker.type);
    if (!group) continue;
    const found = out.find((o) => o.group.id === group.id);
    if (found) found.count += 1;
    else out.push({ group, count: 1 });
  }
  return out;
}

/** 카드 목록에서 maker 이름의 카드가 있는 쪽(1부터). 없으면 1. */
export function pageOfMaker(cards: { maker: Pick<DrinkMaker, "name"> }[], makerName: string, size = SOOL_PAGE_SIZE): number {
  const i = cards.findIndex((c) => c.maker.name === makerName);
  return i < 0 ? 1 : Math.floor(i / size) + 1;
}

/** 분류 가운데 술이 하나라도 있는 것만(서버가 준 차례대로). 빈 분류는 메뉴에 두지 않습니다. */
export function filledGroups(groups: SoolGroup[], drinks: LocalDrink[]): SoolGroup[] {
  return groups.filter((g) => soolCards(drinks, g.id).length > 0);
}

/** 찾기의 한 갈래를 여는 주소. 다른 메뉴는 이 주소로 술을 찾기와 잇습니다(빈 id 면 찾기 첫 화면). */
export function soolGroupHref(id: string): string {
  return id ? `/dogam/drinks?group=${encodeURIComponent(id)}` : "/dogam/drinks";
}

/** 갈래마다 한 술만(앞의 것) — 한 화면에서 서로 다른 갈래의 술을 고루 추천할 때 씁니다. 분류 표에 없는 술은 뺍니다. */
export function onePerGroup<T extends Pick<LocalDrink, "sool_group">>(drinks: T[], n = 2): T[] {
  const out: T[] = [];
  for (const d of drinks) {
    if (out.length >= n) break;
    if (d.sool_group && !out.some((o) => o.sool_group === d.sool_group)) out.push(d);
  }
  return out;
}

/**
 * 찾기 바로가기 카드에 보일 것 — 그 갈래의 술 수와 앞의 몇 가지(같은 이름은 한 번만).
 * 다른 메뉴가 "이 갈래에 이런 술이 있어요"를 짧게 보여 주고 찾기로 잇는 데 씁니다.
 */
export function groupPreview(drinks: LocalDrink[], group: string, n = 3): { count: number; picks: { name: string; strength: string }[] } {
  const cards = soolCards(drinks, group);
  const picks: { name: string; strength: string }[] = [];
  for (const { maker } of cards) {
    if (picks.length >= n) break;
    if (!picks.some((p) => p.name === maker.name)) picks.push({ name: maker.name, strength: maker.strength });
  }
  return { count: cards.length, picks };
}

/** 술 이름(오메기술 · 제주 소주 …)이 드는 찾기 갈래 — 서버의 분류 표(drinks[].sool_group). 모르는 이름이면 undefined. */
export function groupOfDrink(name: string, drinks: Pick<LocalDrink, "name" | "sool_group">[], groups: SoolGroup[]): SoolGroup | undefined {
  const id = drinks.find((d) => d.name === name)?.sool_group;
  return id ? groups.find((g) => g.id === id) : undefined;
}

/** 한 쪽에 보여 줄 카드 수. 넓은 화면에서 4장씩 3줄입니다. */
export const SOOL_PAGE_SIZE = 12;

/** 목록을 쪽으로 나눈 것 가운데 page 쪽(1부터). 쪽 번호가 넘치면 처음 · 끝 쪽으로 맞춥니다. */
export function pageOf<T>(items: T[], page: number, size = SOOL_PAGE_SIZE): { items: T[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const now = Math.min(Math.max(1, page), pages);
  return { items: items.slice((now - 1) * size, now * size), page: now, pages };
}

/** 술 사진의 출처. 더술닷컴 사진은 공공누리 제1유형(출처표시)이라 사진마다 출처를 밝힙니다. 출처가 없으면 "". */
export function photoCredit(image: string): string {
  return image.includes("thesool.com") ? "더술닷컴" : "";
}

/**
 * 술 카드를 눌렀을 때 갈 곳. 상세 페이지(더술닷컴 등)가 있으면 그곳, 없으면 양조장 누리집,
 * 그것도 없으면 "양조장 술이름" 검색으로 잇습니다.
 */
export function soolLink(maker: DrinkMaker, breweries: Pick<Brewery, "name" | "url">[]): { href: string; label: string } {
  // "/" 로 시작하면 우리 사이트 안의 화면(탐라아라길 소개)입니다
  if (maker.url.startsWith("/")) return { href: maker.url, label: "탐라아라길 소개에서 보기" };
  if (maker.url) {
    return { href: maker.url, label: maker.url.includes("thesool.com") ? "더술닷컴에서 자세히" : "자세히 보기" };
  }
  const site = breweries.find((b) => b.name === maker.brewery)?.url;
  if (site) return { href: site, label: "양조장 누리집에서 보기" };
  return { href: `https://search.naver.com/search.naver?query=${encodeURIComponent(`${maker.brewery} ${maker.name}`)}`, label: "검색해서 보기" };
}

// ---------- 도감 홈페이지 ----------

/** 도감 홈페이지(/dogam 과 그 아래)의 주소인지. 이 주소에서는 제주 한 바퀴의 머리 · 아래 탭을 그리지 않습니다. */
export function isDogamPath(pathname: string | null): boolean {
  // 루트(/)도 도감 홈입니다 — next.config.ts 의 rewrites 가 / 에 /dogam 화면을 보여 줍니다.
  return pathname === "/" || pathname === "/dogam" || (pathname ?? "").startsWith("/dogam/");
}

/** 메뉴의 href 가 지금 주소에 해당하는지. 아래 주소(/dogam/season/…)도 그 메뉴로 봅니다. */
export function isCurrent(pathname: string | null, href: string): boolean {
  return pathname === href || (pathname ?? "").startsWith(`${href}/`);
}
