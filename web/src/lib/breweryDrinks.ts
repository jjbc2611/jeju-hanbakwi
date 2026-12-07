// 양조장 찾아가기의 "술 종류로 보기" 계산. 화면 없이 테스트할 수 있게 순수 함수로 둡니다(앱의 dogam.dart 와 같은 규칙).

/** 꼬리표 · 단추에 쓰는 짧은 술 이름. "제주 수제 맥주" → "수제 맥주" 처럼 앞의 "제주 "를 뗍니다. */
export function shortDrinkName(name: string): string {
  return name.startsWith("제주 ") ? name.slice(3) : name;
}

// 술 종류를 한 낱말로 — 표에 없으면 괄호 속 말("맑은 술(약주)" → "약주"), 그것도 없으면 그대로
const KIND_WORDS: Record<string, string> = { "증류식 소주": "증류주", "희석식 소주": "소주" };

/** 술 종류(서버의 kind)를 꼬리표에 넣을 한 낱말로. */
export function kindWord(kind: string): string {
  if (KIND_WORDS[kind]) return KIND_WORDS[kind];
  const inner = kind.match(/\(([^)]+)\)/);
  return inner ? inner[1] : kind;
}

/** 꼬리표의 종류 낱말. 이름에 이미 그 말이 있으면("제주 증류주" · "증류주") 겹치지 않게 빈 글. */
export function kindHint(name: string, kind: string): string {
  const word = kindWord(kind);
  return shortDrinkName(name).includes(word) ? "" : word;
}

/** 이 양조장이 그 술을 빚는지. 술을 고르지 않았으면(빈 이름) 모두 보입니다. */
export function makesDrink(brewery: { drinks: string[] }, drink: string): boolean {
  return !drink || brewery.drinks.includes(drink);
}

export type DrinkFilter = { name: string; label: string; icon: string; count: number };

/**
 * "술 종류로 보기" 단추 목록 — 술 도감 차례대로, 한 곳이라도 빚는 술만, 빚는 양조장 수와 함께.
 * 도감에 없는 술 이름은 단추를 만들지 않습니다(그림 · 이름을 알 수 없어서).
 */
export function drinkFilters(
  breweries: { drinks: string[] }[],
  drinks: { name: string; icon: string }[],
): DrinkFilter[] {
  return drinks
    .map((d) => ({
      name: d.name,
      label: shortDrinkName(d.name),
      icon: d.icon,
      count: breweries.filter((b) => b.drinks.includes(d.name)).length,
    }))
    .filter((f) => f.count > 0);
}

type MakerLike = { makers?: { brewery: string; type: string }[] };

/** 양조장이 빚는 술을 찾기 갈래별로 센 것 — 술 카드(makers) 가운데 이 양조장 것만, 갈래는 메뉴 차례대로. */
export function breweryGroups(brewery: string, drinks: MakerLike[], groups: { id: string }[]): { id: string; count: number }[] {
  const makers = drinks.flatMap((d) => d.makers ?? []).filter((m) => m.brewery === brewery);
  return groups.map((g) => ({ id: g.id, count: makers.filter((m) => m.type === g.id).length })).filter((g) => g.count > 0);
}

/** 이 양조장이 그 갈래의 술을 빚는지. 갈래를 고르지 않았으면(빈 id) 모두 보입니다. */
export function makesGroup(brewery: string, drinks: MakerLike[], group: string): boolean {
  return !group || drinks.some((d) => (d.makers ?? []).some((m) => m.brewery === brewery && m.type === group));
}

/** "술 종류로 보기" 단추 — 찾기와 같은 갈래, 한 곳이라도 빚는 갈래만, 빚는 양조장 수와 함께. */
export function groupFilters<G extends { id: string }>(breweries: { name: string }[], drinks: MakerLike[], groups: G[]): { group: G; count: number }[] {
  return groups
    .map((group) => ({ group, count: breweries.filter((b) => makesGroup(b.name, drinks, group.id)).length }))
    .filter((f) => f.count > 0);
}
