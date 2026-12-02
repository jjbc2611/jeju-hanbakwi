import { ShoppingBasket, Store, UtensilsCrossed, Wine } from "lucide-react";
import { describe, expect, it } from "vitest";
import { breweryDrinkIcons, drinkIcon, placeIcon, productIcon } from "./localIcons";

describe("breweryDrinkIcons", () => {
  const drinks = [
    { name: "오메기술", icon: "amphora" },
    { name: "고소리술", icon: "still" },
    { name: "제주 수제 맥주", icon: "beer" },
  ];

  it("양조장이 빚는 술의 그림을 차례대로", () => {
    expect(breweryDrinkIcons({ drinks: ["고소리술", "오메기술"], icon: "still" }, drinks)).toEqual(["still", "amphora"]);
    expect(breweryDrinkIcons({ drinks: ["제주 수제 맥주"], icon: "bird" }, drinks)).toEqual(["beer"]);
  });

  it("목록에 없는 술은 건너뛰고, 하나도 없으면 양조장 그림", () => {
    expect(breweryDrinkIcons({ drinks: ["새 술", "오메기술"], icon: "x" }, drinks)).toEqual(["amphora"]);
    expect(breweryDrinkIcons({ drinks: ["새 술"], icon: "mountain" }, drinks)).toEqual(["mountain"]);
    expect(breweryDrinkIcons({ drinks: [], icon: "mountain" }, [])).toEqual(["mountain"]);
  });
});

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

describe("placeIcon", () => {
  it("종류마다 그림, 모르면 가게 그림", () => {
    expect(placeIcon("음식점 거리").icon).toBe(UtensilsCrossed);
    expect(placeIcon("시장").label).toBe("시장");
    expect(placeIcon("처음 보는 곳").icon).toBe(Store);
    expect(placeIcon("가게").icon).toBe(ShoppingBasket);
  });
});
