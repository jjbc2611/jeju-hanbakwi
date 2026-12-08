import { describe, expect, it } from "vitest";
import { FIELDS, KINDS, createBody, emptyValues, patchBody, problemOf, rowToValues, splitList, summaryOf, type LocalRow } from "./localForm";

const brewery: LocalRow = {
  id: "b1", sort: 1, name: "제주샘주", area: "제주시", town: "애월읍", lat: 33.4, lng: 126.3, drinks: ["오메기술", "고소리술"], note: "",
};

describe("localForm", () => {
  it("쉼표로 나눈 글을 목록으로 바꾼다", () => {
    expect(splitList("오메기술, 고소리술，  ,니모메")).toEqual(["오메기술", "고소리술", "니모메"]);
    expect(splitList("")).toEqual([]);
  });

  it("행 → 폼 값 → 추가 본문 (비운 칸은 보내지 않는다)", () => {
    const values = rowToValues("breweries", brewery);
    expect(values.drinks).toBe("오메기술, 고소리술");
    expect(values.lat).toBe("33.4");
    expect(createBody("breweries", values)).toEqual({
      name: "제주샘주", area: "제주시", town: "애월읍", lat: 33.4, lng: 126.3, drinks: ["오메기술", "고소리술"],
    });
  });

  it("수정 본문은 바뀐 칸만, 비우면 지운다", () => {
    const original = rowToValues("breweries", brewery);
    expect(patchBody("breweries", original, { ...original })).toEqual({});
    expect(patchBody("breweries", original, { ...original, town: "", drinks: "오메기술", lat: "33.5" })).toEqual({
      town: "", drinks: ["오메기술"], lat: 33.5,
    });
  });

  it("보내기 전에 필수 · 숫자 · 길이를 점검한다", () => {
    const ok = rowToValues("breweries", brewery);
    expect(problemOf("breweries", ok)).toBeNull();
    expect(problemOf("breweries", { ...ok, name: " " })).toContain("이름");
    expect(problemOf("breweries", { ...ok, lat: "abc" })).toContain("숫자");
    expect(problemOf("breweries", { ...ok, name: "가".repeat(41) })).toContain("40자");
    expect(problemOf("drinks", emptyValues("drinks"))).toContain("이름");
  });

  it("표의 한 줄 요약", () => {
    expect(summaryOf("breweries", brewery)).toBe("제주시 · 애월읍 · 오메기술 · 고소리술");
    expect(summaryOf("drinks", { id: "d", sort: 1, name: "오메기술", kind: "약주", pairing: ["빙떡"] })).toBe("약주 · 빙떡");
  });

  it("꽃 · 특산품의 달 칸을 숫자 목록으로 바꾸고 범위를 점검한다", () => {
    const flower: LocalRow = { id: "f", sort: 1, name: "동백", months: [12, 1], aragil: null, story: "" };
    const values = rowToValues("flowers", flower);
    expect(values.months).toBe("12, 1");
    expect(values.aragil).toBe("");
    expect(createBody("flowers", values)).toEqual({ name: "동백", months: [12, 1] });
    expect(problemOf("flowers", { ...values, months: "13" })).toContain("1~12");
    expect(problemOf("flowers", { ...values, months: "" })).toContain("피는 달");
    expect(patchBody("flowers", values, { ...values, months: "3, 4" })).toEqual({ months: [3, 4] });
    expect(summaryOf("flowers", flower)).toBe("12·1월");
  });

  it("여섯 종류 모두 이름 칸이 있고 칸 이름이 겹치지 않는다", () => {
    expect(KINDS).toHaveLength(6);
    for (const kind of KINDS) {
      const keys = FIELDS[kind].map((f) => f.key);
      expect(keys).toContain("name");
      expect(new Set(keys).size).toBe(keys.length);
      expect(problemOf(kind, emptyValues(kind))).toContain("이름");
    }
  });
});
