import { describe, expect, it } from "vitest";
import {
  topicsOfCards,
  drinksMadeWith,
  pageOfMaker,
  relatedKeywords,
  soolMakerHref,
  groupOfDrink,
  groupPreview,
  onePerGroup,
  soolGroupHref,
  FLOWER_TONES,
  flowerSealTone,
  PAIRING_TONES,
  bloomFirst,
  buyLink,
  drinkKinds,
  filterDrinks,
  photoCredit,
  filledGroups,
  pageOf,
  soolCards,
  soolLink,
  historyMark,
  isCurrent,
  isDogamPath,
  lineupItems,
  marketDays,
  sealChar,
  shopsOf,
  shoppingSearch,
  toneAt,
} from "./aragil";
import type { LocalDrink, LocalShop } from "./types";

const company = {
  lineup: [
    { group: "꽃술 3종", items: ["동백꽃", "유채꽃", "메밀꽃"] },
    { group: "푸드페어링 4종", items: ["흑돈주", "어우야", "주작", "바다유"] },
  ],
};

describe("lineupItems", () => {
  it("묶음 이름의 앞부분만 맞아도 찾는다", () => {
    expect(lineupItems(company, "꽃술")).toEqual(["동백꽃", "유채꽃", "메밀꽃"]);
    expect(lineupItems(company, "푸드페어링")).toEqual(["흑돈주", "어우야", "주작", "바다유"]);
  });

  it("없는 묶음은 빈 목록", () => {
    expect(lineupItems(company, "증류주")).toEqual([]);
    expect(lineupItems({ lineup: [] }, "꽃술")).toEqual([]);
  });
});

describe("toneAt", () => {
  it("술 수만큼 서로 다른 색이 있다", () => {
    expect(new Set(FLOWER_TONES.map((t) => t.bg)).size).toBe(3);
    expect(new Set(PAIRING_TONES.map((t) => t.bg)).size).toBe(4);
  });

  it("색보다 술이 많으면 처음 색부터 다시", () => {
    expect(toneAt(FLOWER_TONES, 0)).toBe(FLOWER_TONES[0]);
    expect(toneAt(FLOWER_TONES, 3)).toBe(FLOWER_TONES[0]);
    expect(toneAt(PAIRING_TONES, 5)).toBe(PAIRING_TONES[1]);
  });
});

describe("sealChar", () => {
  it("첫 글자, 앞 빈칸은 무시", () => {
    expect(sealChar("동백꽃")).toBe("동");
    expect(sealChar("  바다유")).toBe("바");
    expect(sealChar("")).toBe("");
  });
});

describe("buyLink", () => {
  it("공식 구매처가 없으면 쇼핑 검색으로, 브랜드 이름에서 '양조장'은 뺀다", () => {
    const link = buyLink({ name: "탐라아라길 양조장", shop_url: "" }, "동백꽃");
    expect(link.official).toBe(false);
    expect(link.href).toBe(shoppingSearch("탐라아라길 동백꽃"));
    expect(link.label).toBe("탐라아라길 동백꽃 구매처 찾아보기");
  });

  it("공식 구매처가 있으면 그 주소로", () => {
    const link = buyLink({ name: "탐라아라길 양조장", shop_url: "https://example.com/shop" }, "주작");
    expect(link).toEqual({ href: "https://example.com/shop", label: "탐라아라길 주작 구매하기", official: true });
  });

  it("술 이름이 없으면 양조장 전체", () => {
    expect(buyLink({ name: "탐라아라길 양조장", shop_url: "" }).label).toBe("탐라아라길 구매처 찾아보기");
  });
});

describe("shoppingSearch", () => {
  it("검색어를 주소에 안전하게 넣는다", () => {
    expect(shoppingSearch(" 제주 한라봉 ")).toBe(
      "https://search.shopping.naver.com/search/all?query=%EC%A0%9C%EC%A3%BC%20%ED%95%9C%EB%9D%BC%EB%B4%89",
    );
  });
});

describe("shopsOf · marketDays", () => {
  const shops = [{ id: "a", name: "가" }, { id: "b", name: "나" }] as LocalShop[];

  it("서버가 준 차례대로, 없는 id 는 건너뛴다", () => {
    expect(shopsOf({ shops: ["b", "x", "a"] }, shops).map((s) => s.name)).toEqual(["나", "가"]);
    expect(shopsOf({ shops: [] }, shops)).toEqual([]);
  });

  it("장날 글", () => {
    expect(marketDays("매일")).toBe("매일 열림");
    expect(marketDays("2 · 7일")).toBe("2 · 7일 장");
  });
});

describe("drinkKinds · filterDrinks", () => {
  const drinks = [{ kind: "탁주" }, { kind: "과실주" }, { kind: "탁주" }];

  it("분류는 처음 나온 차례대로 겹치지 않게 — 술을 더하면 분류도 늘어난다", () => {
    expect(drinkKinds(drinks)).toEqual(["탁주", "과실주"]);
    expect(drinkKinds([...drinks, { kind: "증류주" }])).toEqual(["탁주", "과실주", "증류주"]);
  });

  it("빈 분류면 전부, 아니면 그 분류만", () => {
    expect(filterDrinks(drinks, "")).toHaveLength(3);
    expect(filterDrinks(drinks, "탁주")).toHaveLength(2);
    expect(filterDrinks(drinks, "맥주")).toEqual([]);
  });
});

describe("bloomFirst", () => {
  it("피는 꽃이 앞으로, 같은 무리 안은 받은 차례 그대로", () => {
    const flowers = [
      { name: "동백", in_bloom: false },
      { name: "억새", in_bloom: true },
      { name: "매화", in_bloom: false },
      { name: "메밀꽃", in_bloom: true },
    ];
    expect(bloomFirst(flowers).map((f) => f.name)).toEqual(["억새", "메밀꽃", "동백", "매화"]);
    expect(flowers[0].name).toBe("동백"); // 받은 목록은 건드리지 않음
  });
});

describe("isDogamPath · isCurrent", () => {
  it("도감 홈페이지와 그 아래 주소만 — 이름이 비슷한 다른 주소는 아님", () => {
    expect(isDogamPath("/")).toBe(true);
    expect(isDogamPath("/dogam")).toBe(true);
    expect(isDogamPath("/dogam/drinks")).toBe(true);
    expect(isDogamPath("/dogamx")).toBe(false);
    expect(isDogamPath("/topics/local")).toBe(false);
    expect(isDogamPath(null)).toBe(false);
  });

  it("메뉴는 아래 주소에서도 켜진다", () => {
    expect(isCurrent("/dogam/season", "/dogam/season")).toBe(true);
    expect(isCurrent("/dogam/season/12", "/dogam/season")).toBe(true);
    expect(isCurrent("/dogam/seasonal", "/dogam/season")).toBe(false);
    expect(isCurrent("/dogam", "/dogam/season")).toBe(false);
  });
});

describe("historyMark", () => {
  it("줄 앞의 연도만 있으면 연도를", () => {
    expect(historyMark("2017년부터 '제주본초'라는 이름으로 전통주를 빚어 왔습니다.")).toBe("2017");
  });
  it("연 · 월이 있으면 점으로 이어서", () => {
    expect(historyMark("2026년 4월, 그 유산을 이어 다시 출발했습니다.")).toBe("2026.4");
  });
  it("연도가 없거나 줄 가운데에 있으면 지금", () => {
    expect(historyMark("전통주와 함께 제주의 농산물을 알립니다.")).toBe("지금");
    expect(historyMark("오래전 2017년에")).toBe("지금");
  });
});

describe("술 카드", () => {
  const maker = (name: string, brewery: string, url = "", type = "makgeolli") =>
    ({ name, brewery, strength: "", note: "소개", image: "", url, type });
  const base = { icon: "", strength: "", story: "", taste: "", pairing: [], profile: { strength: 1, flavors: [], foods: [] } };
  const drinks = [
    { ...base, id: "a", name: "오메기술", kind: "약주", makers: [maker("오메기술", "제주샘주", "", "yakju"), maker("니모메", "제주샘주", "", "yakju")] },
    { ...base, id: "b", name: "제주 막걸리", kind: "탁주", makers: [maker("섭씨5도", "멜")] },
    { ...base, id: "c", name: "제주 지역 소주", kind: "소주", makers: [] },
  ];
  it("분류를 고르지 않으면 모든 술을, 고르면 그 분류 술만", () => {
    expect(soolCards(drinks, "").map((c) => c.maker.name)).toEqual(["오메기술", "니모메", "섭씨5도"]);
    expect(soolCards(drinks, "yakju").map((c) => [c.maker.name, c.drink.name])).toEqual([["오메기술", "오메기술"], ["니모메", "오메기술"]]);
    expect(soolCards(drinks, "beer")).toEqual([]);
  });

  it("술이 없는 분류는 메뉴에서 뺌", () => {
    const groups = ["makgeolli", "beer", "yakju"].map((id) => ({ id, name: id, icon: "", note: "" }));
    expect(filledGroups(groups, drinks).map((g) => g.id)).toEqual(["makgeolli", "yakju"]);
  });
  it("갈 곳: 상세 페이지 → 양조장 누리집 → 검색", () => {
    const breweries = [{ name: "제주샘주", url: "https://jejusaemju.co.kr" }, { name: "멜", url: "" }];
    expect(soolLink(maker("오메기술", "제주샘주", "https://thesool.com/x"), breweries)).toEqual({ href: "https://thesool.com/x", label: "더술닷컴에서 자세히" });
    expect(soolLink(maker("애원283", "제주샘주"), breweries)).toEqual({ href: "https://jejusaemju.co.kr", label: "양조장 누리집에서 보기" });
    expect(soolLink(maker("섭씨5도", "멜"), breweries).href).toBe(`https://search.naver.com/search.naver?query=${encodeURIComponent("멜 섭씨5도")}`);
  });
  it("탐라아라길의 술은 우리 사이트의 소개 화면으로", () => {
    expect(soolLink(maker("동백꽃", "탐라아라길 양조장", "/dogam/aragil"), [])).toEqual({ href: "/dogam/aragil", label: "탐라아라길 소개에서 보기" });
  });
  it("더술닷컴 사진에만 출처를 붙임", () => {
    expect(photoCredit("https://thesool.com/common/imageView.do?targetId=PR1")).toBe("더술닷컴");
    expect(photoCredit("")).toBe("");
  });
});

describe("flowerSealTone", () => {
  it("술 이름의 꽃으로 꽃술 색을 고름 — 동백 · 유채 · 메밀", () => {
    expect(flowerSealTone("동백꽃")).toBe(FLOWER_TONES[0]);
    expect(flowerSealTone("유채꽃")).toBe(FLOWER_TONES[1]);
    expect(flowerSealTone("메밀꽃")?.night).toBe(true);
    expect(flowerSealTone("흑돈주")).toBeNull();
  });
});

describe("soolCards 의 맨 앞 양조장 · pageOf", () => {
  const maker = (name: string, brewery: string) => ({ name, brewery, strength: "", note: "", image: "", url: "", type: "etc" });
  const drinks = [
    { id: "a", name: "꽃술", kind: "꽃술", icon: "", strength: "", story: "", taste: "", pairing: [], profile: { strength: 2, flavors: [], foods: [] },
      makers: [maker("가", "제주샘주"), maker("동백꽃", "탐라아라길 양조장")] },
    { id: "b", name: "기타", kind: "기타", icon: "", strength: "", story: "", taste: "", pairing: [], profile: { strength: 2, flavors: [], foods: [] },
      makers: [maker("나", "토향"), maker("흑돈주", "탐라아라길 양조장")] },
  ];

  it("탐라아라길 술을 맨 앞으로, 나머지는 받은 차례대로", () => {
    expect(soolCards(drinks, "", "탐라아라길 양조장").map((c) => c.maker.name)).toEqual(["동백꽃", "흑돈주", "가", "나"]);
    expect(soolCards(drinks, "etc", "탐라아라길 양조장").map((c) => c.maker.name)).toEqual(["동백꽃", "흑돈주", "가", "나"]);
    expect(soolCards(drinks, "").map((c) => c.maker.name)).toEqual(["가", "동백꽃", "나", "흑돈주"]);
  });

  it("쪽으로 나누고, 넘치는 쪽 번호는 끝 쪽으로", () => {
    const items = Array.from({ length: 30 }, (_, i) => i);
    expect(pageOf(items, 1)).toEqual({ items: items.slice(0, 12), page: 1, pages: 3 });
    expect(pageOf(items, 3).items).toEqual(items.slice(24));
    expect(pageOf(items, 9).page).toBe(3);
    expect(pageOf([], 1)).toEqual({ items: [], page: 1, pages: 1 });
  });
});

describe("분류 표로 찾기와 잇기", () => {
  const groups = [
    { id: "yakju", name: "제주 약주 · 청주", icon: "glass", note: "" },
    { id: "soju", name: "제주 소주", icon: "still", note: "" },
  ];
  const table = [
    { name: "오메기술", sool_group: "yakju" },
    { name: "고소리술", sool_group: "soju" },
    { name: "갈래 없는 술", sool_group: "" },
  ];

  it("갈래 주소 — 빈 id 면 찾기 첫 화면", () => {
    expect(soolGroupHref("soju")).toBe("/dogam/drinks?group=soju");
    expect(soolGroupHref("")).toBe("/dogam/drinks");
  });

  it("술 이름이 드는 찾기 갈래 — 표에 없거나 비면 undefined", () => {
    expect(groupOfDrink("오메기술", table, groups)?.name).toBe("제주 약주 · 청주");
    expect(groupOfDrink("고소리술", table, groups)?.id).toBe("soju");
    expect(groupOfDrink("갈래 없는 술", table, groups)).toBeUndefined();
    expect(groupOfDrink("모르는 술", table, groups)).toBeUndefined();
  });
});

describe("찾기 바로가기 카드", () => {
  const mk = (name: string, type: string, strength = "") => ({ name, brewery: "", strength, note: "", image: "", url: "", type });
  const drinks = [
    { makers: [mk("고소리술", "soju", "40도"), mk("고소리술", "soju", "29 · 40도"), mk("오메기술", "yakju")] },
    { makers: [mk("성산포소주", "soju", "25도"), mk("메밀이슬", "soju", "40도"), mk("세우리", "soju")] },
  ] as unknown as LocalDrink[];

  it("갈래의 술 수와 앞의 세 가지 — 같은 이름은 한 번만", () => {
    const r = groupPreview(drinks, "soju");
    expect(r.count).toBe(5);
    expect(r.picks).toEqual([
      { name: "고소리술", strength: "40도" },
      { name: "성산포소주", strength: "25도" },
      { name: "메밀이슬", strength: "40도" },
    ]);
  });

  it("술이 없는 갈래면 0종, 빈 목록", () => {
    expect(groupPreview(drinks, "beer")).toEqual({ count: 0, picks: [] });
  });
});

describe("갈래마다 한 술", () => {
  it("같은 갈래는 앞의 술 하나만, 표에 없는 술은 빼고 n 개까지", () => {
    const list = [
      { name: "오메기술", sool_group: "yakju" },
      { name: "제주 맑은 술", sool_group: "yakju" },
      { name: "모르는 술", sool_group: "" },
      { name: "고소리술", sool_group: "soju" },
      { name: "감귤 술", sool_group: "fruit" },
    ];
    expect(onePerGroup(list).map((d) => d.name)).toEqual(["오메기술", "고소리술"]);
    expect(onePerGroup(list, 3).map((d) => d.name)).toEqual(["오메기술", "고소리술", "감귤 술"]);
  });
});

describe("꽃 · 특산품과 술 잇기", () => {
  const mk = (name: string, note: string, brewery: string, type: string) => ({ name, brewery, strength: "", note, image: "", url: "", type });
  const drinks = [
    { id: "a", name: "감귤 술", makers: [mk("귤빛", "노지 감귤로 빚었습니다", "시트러스", "fruit"), mk("한라 와인", "한라봉 와인", "시트러스", "fruit")] },
    { id: "b", name: "꽃술", makers: [mk("메밀꽃", "메밀꽃을 담았습니다", "탐라아라길 양조장", "flower")] },
    { id: "c", name: "제주 소주", makers: [mk("메밀 소주", "메밀로 내렸습니다", "제주샘주", "soju")] },
  ] as unknown as LocalDrink[];

  it("이름에서 열쇠말을 뽑는다(괄호 · 앞 수식어 · 꽃 글자 제외, 한 글자는 안 찾음)", () => {
    expect(relatedKeywords("메밀꽃")).toEqual(["메밀"]);
    expect(relatedKeywords("노지 감귤")).toEqual(["감귤"]);
    expect(relatedKeywords("녹차 (햇차)")).toEqual(["녹차"]);
    expect(relatedKeywords("오메기떡")).toEqual(["오메기"]);
    expect(relatedKeywords("꽃")).toEqual([]);
  });

  it("그 꽃 · 특산품을 쓴 술 카드만, 없으면 빈 목록", () => {
    // 술 갈래 이름(감귤 술)에 열쇠말이 들면 그 갈래의 술 모두가 감귤 술입니다
    expect(drinksMadeWith("노지 감귤", drinks).map((c) => c.maker.name)).toEqual(["귤빛", "한라 와인"]);
    expect(drinksMadeWith("메밀꽃", drinks).map((c) => c.maker.name)).toEqual(["메밀꽃", "메밀 소주"]);
    expect(drinksMadeWith("수선화", drinks)).toEqual([]);
  });

  it("first 양조장의 술이 앞", () => {
    expect(drinksMadeWith("메밀꽃", drinks, "제주샘주").map((c) => c.maker.name)).toEqual(["메밀 소주", "메밀꽃"]);
  });

  it("찾기 주소는 분류와 술 이름을 싣는다", () => {
    expect(soolMakerHref({ type: "soju", name: "메밀 소주" })).toBe("/dogam/drinks?group=soju&maker=%EB%A9%94%EB%B0%80%20%EC%86%8C%EC%A3%BC");
  });

  it("카드들이 드는 큰 주제(갈래) — 같은 갈래는 한 번, 수와 함께", () => {
    const groups = [
      { id: "fruit", name: "과실주", icon: "citrus", note: "" },
      { id: "soju", name: "소주", icon: "still", note: "" },
    ];
    const cards = drinksMadeWith("메밀", drinks);
    expect(topicsOfCards(cards, groups).map((t) => [t.group.id, t.count])).toEqual([["soju", 1]]);
    expect(topicsOfCards(drinksMadeWith("감귤", drinks), groups).map((t) => [t.group.id, t.count])).toEqual([["fruit", 2]]);
    expect(topicsOfCards(cards, [])).toEqual([]);
  });

  it("술 카드가 있는 쪽 번호(없으면 1쪽)", () => {
    const cards = Array.from({ length: 30 }, (_, i) => ({ maker: { name: `술${i}` } }));
    expect(pageOfMaker(cards, "술0")).toBe(1);
    expect(pageOfMaker(cards, "술12")).toBe(2);
    expect(pageOfMaker(cards, "술29")).toBe(3);
    expect(pageOfMaker(cards, "없는 술")).toBe(1);
  });
});
