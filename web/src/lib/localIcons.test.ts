import { Wine, ShoppingBasket } from "lucide-react";
import { describe, expect, it } from "vitest";
import { drinkIcon, productIcon } from "./localIcons";

describe("drinkIcon · productIcon", () => {
  it("아는 이름은 그 그림과 설명", () => {
    expect(drinkIcon("bird").label).toBe("까치");
    expect(productIcon("수산물").label).toBe("수산물");
  });

  it("모르는 이름이 와도 기본 그림 — 술 · 특산품을 더해도 화면이 깨지지 않는다", () => {
    expect(drinkIcon("새로운술").icon).toBe(Wine);
    expect(drinkIcon("").icon).toBe(Wine);
    expect(productIcon("버섯").icon).toBe(ShoppingBasket);
  });
});
