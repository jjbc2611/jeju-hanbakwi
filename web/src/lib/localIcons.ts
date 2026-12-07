// 술 · 양조장 · 특산품의 아기자기한 그림과 색. 서버가 준 이름(icon, kind)으로 고릅니다.
// 모르는 이름이 와도 기본 그림을 돌려주므로, 서버 자료에 술을 더해도 화면은 고치지 않아도 됩니다.
// 새 그림이 필요하면 아래 표에 한 줄 더하세요.
import {
  Amphora,
  Beef,
  Beer,
  Bird,
  Camera,
  Carrot,
  Cheese,
  Cherry,
  Citrus,
  Cookie,
  CookingPot,
  Cylinder,
  Drumstick,
  EggFried,
  Fish,
  FishSymbol,
  Flame,
  GlassWater,
  Ham,
  IceCreamBowl,
  Leaf,
  Milk,
  Mountain,
  Nut,
  PartyPopper,
  Salad,
  ShoppingBasket,
  Shrimp,
  Soup,
  Sparkles,
  Sprout,
  Store,
  Tractor,
  UtensilsCrossed,
  Wheat,
  Wine,
  createLucideIcon,
  type LucideIcon,
} from "lucide-react";

// 꽃술 그림 — 메인 화면 꽃술 도장(LocalParts 의 FlowerSeal)과 같은 갸름한 꽃잎 다섯 장. 40 그림을 24 로 줄여 옮겼습니다.
// 꽃잎 다섯 장을 겹친 바깥 테두리만 한 줄로 따서(꽃잎끼리 겹친 안쪽 선 없이) 다른 분류 그림처럼 선으로만 그립니다.
export const JejuFlower = createLucideIcon("JejuFlower", [["path", { d: "M3.35 11.92L2.97 11.45L2.66 10.94L2.44 10.4L2.28 9.85L2.19 9.28L2.22 8.73L2.59 8.29L3.02 7.91L3.48 7.57L4.01 7.29L4.56 7.08L5.16 6.94L5.82 6.9L6.47 6.93L7.16 7.07L7.84 7.3L8.52 7.63L9.06 7.88L8.88 7.1L8.8 6.35L8.83 5.63L8.94 4.97L9.13 4.33L9.4 3.75L9.73 3.24L10.13 2.79L10.57 2.41L11.05 2.09L11.56 1.83L12.09 1.68L12.62 1.91L13.12 2.19L13.59 2.53L14.01 2.94L14.38 3.41L14.7 3.93L14.94 4.54L15.11 5.17L15.19 5.87L15.19 6.59L15.08 7.34L15.01 7.93L15.7 7.52L16.39 7.21L17.07 7.01L17.75 6.92L18.41 6.9L19.04 6.98L19.63 7.14L20.18 7.37L20.68 7.67L21.13 8.03L21.53 8.44L21.84 8.9L21.79 9.47L21.67 10.03L21.5 10.58L21.23 11.11L20.91 11.61L20.51 12.07L20 12.49L19.46 12.85L18.82 13.14L18.13 13.36L17.38 13.49L16.8 13.61L17.41 14.13L17.91 14.69L18.31 15.28L18.61 15.89L18.83 16.52L18.95 17.14L18.98 17.76L18.93 18.35L18.8 18.92L18.6 19.45L18.33 19.96L17.99 20.4L17.43 20.53L16.86 20.59L16.29 20.59L15.7 20.51L15.12 20.35L14.56 20.11L14.01 19.76L13.5 19.35L13.02 18.83L12.6 18.25L12.24 17.58L11.96 17.06L11.65 17.8L11.26 18.45L10.83 19.02L10.34 19.49L9.81 19.89L9.26 20.2L8.68 20.42L8.1 20.55L7.52 20.6L6.95 20.58L6.38 20.48L5.86 20.3L5.57 19.8L5.33 19.28L5.15 18.73L5.05 18.15L5.02 17.55L5.08 16.94L5.24 16.31L5.47 15.7L5.82 15.08L6.24 14.5L6.77 13.96L7.17 13.52L6.38 13.45L5.64 13.29L4.96 13.05L4.36 12.74L3.82 12.36Z", key: "outline" }]]);

/** soft 는 동그란 그림 바탕(옅은 색), ink 는 그림 · 글자 색, solid 는 지도 위 표시처럼 진하게 칠할 때의 바탕입니다. */
export type IconTone = { soft: string; ink: string; solid: string };

export type IconEntry = { icon: LucideIcon; label: string; tone: IconTone };

const TONE = {
  gold: { soft: "bg-gold/15", ink: "text-gold", solid: "bg-gold" },
  dongbaek: { soft: "bg-dongbaek/10", ink: "text-dongbaek", solid: "bg-dongbaek" },
  yuchae: { soft: "bg-yuchae/20", ink: "text-meok", solid: "bg-yuchae" },
  memil: { soft: "bg-memil/15", ink: "text-memil", solid: "bg-memil" },
  bada: { soft: "bg-bada/10", ink: "text-bada", solid: "bg-bada" },
  meok: { soft: "bg-meok/10", ink: "text-meok", solid: "bg-meok" },
} satisfies Record<string, IconTone>;

// 술 · 양조장 그림 (서버의 icon 값). label 은 그림을 설명하는 짧은 말(화면 읽기 프로그램용)입니다.
const DRINK_ICONS: Record<string, IconEntry> = {
  amphora: { icon: Amphora, label: "술 항아리", tone: TONE.gold },
  still: { icon: Flame, label: "고소리(소줏고리)의 불", tone: TONE.dongbaek },
  citrus: { icon: Citrus, label: "감귤", tone: TONE.yuchae },
  bowl: { icon: Soup, label: "막걸리 사발", tone: TONE.memil },
  beer: { icon: Beer, label: "맥주잔", tone: TONE.yuchae },
  bottle: { icon: Milk, label: "술병", tone: TONE.bada },
  wheat: { icon: Wheat, label: "밀 이삭", tone: TONE.yuchae },
  mountain: { icon: Mountain, label: "한라산", tone: TONE.bada },
  bird: { icon: Bird, label: "까치", tone: TONE.meok },
  berry: { icon: Cherry, label: "제주 열매", tone: TONE.dongbaek },
  flower: { icon: JejuFlower, label: "제주 꽃", tone: TONE.dongbaek },
  sparkle: { icon: Sparkles, label: "그 밖의 술", tone: TONE.bada },
  glass: { icon: GlassWater, label: "맑은 술잔", tone: TONE.bada },
};
const DRINK_DEFAULT: IconEntry = { icon: Wine, label: "술잔", tone: TONE.gold };

// 특산품 종류(서버의 kind 값)
const PRODUCT_ICONS: Record<string, IconEntry> = {
  과일: { icon: Citrus, label: "과일", tone: TONE.yuchae },
  채소: { icon: Carrot, label: "채소", tone: TONE.dongbaek },
  나물: { icon: Sprout, label: "나물", tone: TONE.memil },
  차: { icon: Leaf, label: "차", tone: TONE.gold },
  수산물: { icon: Fish, label: "수산물", tone: TONE.bada },
  견과: { icon: Nut, label: "견과", tone: TONE.gold },
  곡물: { icon: Wheat, label: "곡물", tone: TONE.yuchae },
  축산물: { icon: Beef, label: "축산물", tone: TONE.meok },
  떡: { icon: Cookie, label: "떡", tone: TONE.memil },
};
const PRODUCT_DEFAULT: IconEntry = { icon: ShoppingBasket, label: "특산품", tone: TONE.gold };

/** 술 · 양조장의 그림. 모르는 이름이면 술잔. */
export function drinkIcon(name: string): IconEntry {
  return DRINK_ICONS[name] ?? DRINK_DEFAULT;
}

/** 특산품 종류의 그림. 모르는 종류면 장바구니. */
export function productIcon(kind: string): IconEntry {
  return PRODUCT_ICONS[kind] ?? PRODUCT_DEFAULT;
}

// 특산품을 다루는 곳 · 음식점의 종류(서버의 kind 값)
const PLACE_ICONS: Record<string, IconEntry> = {
  시장: { icon: Store, label: "시장", tone: TONE.gold },
  "음식점 거리": { icon: UtensilsCrossed, label: "음식점 거리", tone: TONE.dongbaek },
  "마을 식당": { icon: UtensilsCrossed, label: "마을 식당", tone: TONE.dongbaek },
  가게: { icon: ShoppingBasket, label: "가게", tone: TONE.bada },
  축제: { icon: PartyPopper, label: "축제", tone: TONE.yuchae },
  체험: { icon: Tractor, label: "체험", tone: TONE.memil },
  구경: { icon: Camera, label: "구경", tone: TONE.meok },
};
const PLACE_DEFAULT: IconEntry = { icon: Store, label: "다루는 곳", tone: TONE.gold };

// 짝 맞추기의 음식 그림(서버의 motif 값). 색은 음식 무리(food_group)로 칠합니다 — 해산물은 바다, 고기는 먹, 떡 · 가벼운 안주는 메밀.
const FOOD_MOTIFS: Record<string, { icon: LucideIcon; label: string }> = {
  fish: { icon: Fish, label: "생선구이" },
  sashimi: { icon: FishSymbol, label: "회" },
  squid: { icon: Shrimp, label: "물회" },
  soup: { icon: Soup, label: "국" },
  porridge: { icon: Soup, label: "죽" },
  "cold-bowl": { icon: IceCreamBowl, label: "물회" },
  noodle: { icon: Wheat, label: "국수" },
  pot: { icon: CookingPot, label: "조림" },
  board: { icon: Ham, label: "삶은 고기" },
  grill: { icon: Beef, label: "고기구이" },
  pancake: { icon: EggFried, label: "전" },
  roll: { icon: Cylinder, label: "말이떡" },
  "rice-cake": { icon: Cookie, label: "떡" },
  chicken: { icon: Drumstick, label: "치킨" },
  cheese: { icon: Cheese, label: "치즈" },
  salad: { icon: Salad, label: "무침" },
};
const FOOD_TONES: Record<string, IconTone> = { 해산물: TONE.bada, 고기: TONE.meok, "가벼운 안주": TONE.memil };

/** 짝 맞추기 음식의 그림. 모르는 motif 면 수저, 모르는 무리면 금빛. */
export function foodIcon(motif: string, group: string): IconEntry {
  const found = FOOD_MOTIFS[motif];
  return { icon: found?.icon ?? UtensilsCrossed, label: found?.label ?? "음식", tone: FOOD_TONES[group] ?? TONE.gold };
}

/** 다루는 곳 · 음식점 종류의 그림. 모르는 종류면 가게 그림. */
export function placeIcon(kind: string): IconEntry {
  return PLACE_ICONS[kind] ?? PLACE_DEFAULT;
}
