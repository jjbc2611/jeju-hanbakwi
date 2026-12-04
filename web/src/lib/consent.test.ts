import { describe, expect, it } from "vitest";
import { allAgreed, CONSENT_IDS, savePending, takePending, toggle, toggleAll } from "./consent";

function memoryStore() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    size: () => data.size,
  };
}

describe("동의 체크 상자", () => {
  it("필수 셋을 모두 골라야 통과", () => {
    expect(CONSENT_IDS).toEqual(["collect", "age", "policy"]);
    expect(allAgreed([])).toBe(false);
    expect(allAgreed(["collect", "policy"])).toBe(false);
    expect(allAgreed(["policy", "age", "collect"])).toBe(true);
  });

  it("하나씩 켜고 끄면 화면 차례대로 정리됨", () => {
    expect(toggle(["policy"], "collect")).toEqual(["collect", "policy"]);
    expect(toggle(["collect", "policy"], "collect")).toEqual(["policy"]);
  });

  it("모두 동의: 다 골라져 있으면 모두 끄고, 아니면 모두 켬", () => {
    expect(toggleAll(["age"])).toEqual(["collect", "age", "policy"]);
    expect(toggleAll(["collect", "age", "policy"])).toEqual([]);
  });
});

describe("구글로 다녀오는 동안 맡겨 둔 동의", () => {
  it("모두 동의한 것만 돌려주고, 꺼내면 지워짐", () => {
    const store = memoryStore();
    savePending(store, ["policy", "collect", "age"]);
    expect(takePending(store)).toEqual(["collect", "age", "policy"]);
    expect(store.size()).toBe(0);
    expect(takePending(store)).toBeNull();
  });

  it("빠진 항목이 있거나 글이 깨졌으면 null", () => {
    const store = memoryStore();
    savePending(store, ["collect"]);
    expect(takePending(store)).toBeNull();
    store.setItem("consent-pending", "{깨짐");
    expect(takePending(store)).toBeNull();
  });
});
