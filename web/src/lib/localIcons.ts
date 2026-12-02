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
  Citrus,
  Cookie,
  Fish,
  Flame,
  Leaf,
  Milk,
  Mountain,
  Nut,
  PartyPopper,
  ShoppingBasket,
  Soup,
  Sprout,
  Store,
  Tractor,
  UtensilsCrossed,
  Wheat,
  Wine,
  type LucideIcon,
} from "lucide-react";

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

/**
 * 양조장이 빚는 술들의 그림 이름. 양조장의 drinks(술 이름)를 술 목록에서 찾아 그 술의 icon 을 차례대로 돌려줍니다.
 * 양조장 자체를 나타내는 그림(까치 · 한라산) 대신 "무슨 술을 만드는 곳인지"가 지도에서 바로 보이게 하려는 것입니다.
 * 목록에 없는 술은 건너뛰고, 하나도 못 찾으면 양조장의 icon 하나를 돌려줍니다. 같은 그림은 한 번만 넣습니다.
 */
export function breweryDrinkIcons(
  brewery: { drinks: string[]; icon: string },
  drinks: { name: string; icon: string }[],
): string[] {
  const found = brewery.drinks
    .map((name) => drinks.find((d) => d.name === name)?.icon)
    .filter((icon): icon is string => Boolean(icon));
  const unique = [...new Set(found)];
  return unique.length > 0 ? unique : [brewery.icon];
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

/** 다루는 곳 · 음식점 종류의 그림. 모르는 종류면 가게 그림. */
export function placeIcon(kind: string): IconEntry {
  return PLACE_ICONS[kind] ?? PLACE_DEFAULT;
}
