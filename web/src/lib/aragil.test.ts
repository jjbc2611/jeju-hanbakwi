import { describe, expect, it } from "vitest";
import {
  FLOWER_TONES,
  PAIRING_TONES,
  bloomFirst,
  buyLink,
  drinkKinds,
  filterDrinks,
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
import type { LocalShop } from "./types";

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
