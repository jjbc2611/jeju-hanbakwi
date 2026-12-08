// 나의 제주술 — 네 갈래(색 · 취향 · 음식 · 전통)로 술을 찾는 화면의 계산. 화면 없이 테스트할 수 있게 순수 함수로 둡니다.
// 색 짝은 서버(guide.colors), 취향 · 음식 계산은 match.ts · pairing.ts 를 그대로 씁니다.
import type { LocalColor, LocalDrink, LocalHeritage, LocalRestaurant } from "./types";

/** 네 갈래. key 는 주소의 ?way= 값, mark 는 로마 숫자, ask 는 홈 목차에 나오는 질문입니다. */
export const WAYS = [
  { key: "color", mark: "I", label: "색으로 찾기", ask: "어떤 빛이 끌리세요?", head: "제주의 빛 여덟 가지", big: "끌리는 빛 하나가\n오늘의 술이 돼요", line: "제주 계절과 자연의 색 중 하나를 고르면, 어울리는 술이 나와요." },
  { key: "taste", mark: "II", label: "취향으로 찾기", ask: "어떤 맛을 좋아하세요?", head: "질문 세 개 · 1분", big: "세 가지만 고르면\n내 취향의 술이 나와요", line: "진하기 · 맛 · 안주를 고르면 어울리는 술을 찾아 드려요." },
  { key: "food", mark: "III", label: "음식으로 찾기", ask: "오늘은 뭘 드세요?", head: "제철 향토음식 20가지", big: "오늘의 음식에\n어울리는 한 잔", line: "옥돔구이, 전복죽, 돔베고기… 음식을 고르면 술이 나와요." },
  { key: "heritage", mark: "IV", label: "전통주로 찾기", ask: "제주의 전통은요?", head: "이야기와 맛", big: "제주 향토 전통주의\n이야기와 맛", line: "오메기술과 고소리술, 한 잔에 담긴 제주의 이야기를 만나 보세요." },
] as const;

export type WayKey = (typeof WAYS)[number]["key"];

/** 주소의 ?way= 값을 갈래로. 모르는 값이면 첫 갈래(색). */
export function wayOf(value: string | null | undefined): WayKey {
  return WAYS.find((w) => w.key === value)?.key ?? "color";
}

export const SEASONS = [
  { id: "", label: "전체", months: [] as number[] },
  { id: "봄", label: "봄", months: [3, 4, 5] },
  { id: "여름", label: "여름", months: [6, 7, 8] },
  { id: "가을", label: "가을", months: [9, 10, 11] },
  { id: "겨울", label: "겨울", months: [12, 1, 2] },
];

/** month 월이 속한 계절의 id(봄 · 여름 · 가을 · 겨울). */
export function seasonOfMonth(month: number): string {
  return SEASONS.find((s) => s.months.includes(month))?.id ?? "";
}

/** 지금(month) 제철인 빛. */
export function colorsInMonth(colors: LocalColor[], month: number): LocalColor[] {
  return colors.filter((c) => c.months.includes(month));
}

/** 제철 달들을 "11월 – 3월" 처럼 한 줄로(연말을 넘어도 이어서). 12달 모두면 "사계절", 비면 "". */
export function monthRange(months: number[]): string {
  if (months.length === 0) return "";
  if (new Set(months).size >= 12) return "사계절";
  const has = new Set(months);
  const start = months.find((m) => !has.has(m === 1 ? 12 : m - 1)) ?? months[0];
  const end = months.find((m) => !has.has(m === 12 ? 1 : m + 1)) ?? months[months.length - 1];
  return start === end ? `${start}월` : `${start}월 – ${end}월`;
}

/** 계절 탭에 맞는 빛의 id. 전체(빈 글자)면 모든 빛. 겹치는 달이 하나라도 있으면 그 계절의 빛입니다. */
export function colorIdsInSeason(colors: LocalColor[], season: string): string[] {
  const months = SEASONS.find((s) => s.id === season)?.months ?? [];
  if (months.length === 0) return colors.map((c) => c.id);
  return colors.filter((c) => c.months.some((m) => months.includes(m))).map((c) => c.id);
}

/** 빛이 말하는 술 이름을 도감의 술로. 도감에 없는 이름(자료가 어긋난 때)은 뺍니다. 앞이 으뜸. */
export function drinksOfColor(color: LocalColor, drinks: LocalDrink[]): LocalDrink[] {
  return color.drinks.map((n) => drinks.find((d) => d.name === n)).filter((d): d is LocalDrink => !!d);
}

/** 전통주로 찾기에 보일 술 — heritage 에 적힌 차례대로, 도감에 있는 술만, 역사 한 줄과 함께. */
export function heritageDrinks(heritage: LocalHeritage[], drinks: LocalDrink[]): { drink: LocalDrink; history: string }[] {
  return heritage.flatMap((h) => {
    const drink = drinks.find((d) => d.name === h.drink);
    return drink ? [{ drink, history: h.history }] : [];
  });
}

/** 사진 주소. */
export const colorPhoto = (id: string) => `/mine/${id}.jpg`;

/** 홈 대문의 "오늘의 나의 제주술" 단추 — 0 ≤ r < 1 의 무작위 수로 네 갈래 중 하나. 화면은 Math.random() 을 넘깁니다. */
export function randomWay(r: number) {
  const i = Math.min(WAYS.length - 1, Math.max(0, Math.floor(r * WAYS.length)));
  return WAYS[i];
}

/** 고리의 한 조각(부채꼴 띠) 그림 경로. a0 ~ a1 은 도(°), R 바깥 · r 안쪽 반지름, (cx, cy) 가운데. */
export function arcPath(a0: number, a1: number, R: number, r: number, cx: number, cy: number): string {
  const pt = (a: number, rad: number) => [cx + rad * Math.cos((a * Math.PI) / 180), cy + rad * Math.sin((a * Math.PI) / 180)].map((n) => +n.toFixed(2));
  const [x1, y1] = pt(a0, R);
  const [x2, y2] = pt(a1, R);
  const [x3, y3] = pt(a1, r);
  const [x4, y4] = pt(a0, r);
  return `M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${r} ${r} 0 0 0 ${x4} ${y4}Z`;
}

/**
 * 음식으로 찾기 아래의 곁들이는 곳 — 고른 음식을 내는 곳 → 고른 술과 어울리는 곳 → 나머지 차례(같으면 적힌 차례 그대로).
 * food · drink 가 비면 그 기준은 건너뜁니다.
 */
export function placesForFood(places: LocalRestaurant[], food: string, drink = ""): LocalRestaurant[] {
  const rank = (p: LocalRestaurant) => (food && p.dishes.includes(food) ? 0 : 2) + (drink && p.drinks.includes(drink) ? 0 : 1);
  return places.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map(({ p }) => p);
}
