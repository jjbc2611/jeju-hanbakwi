import { describe, expect, it } from "vitest";
import {
  HALLASAN_AT,
  ISLETS,
  MAP_HEIGHT,
  MAP_WIDTH,
  REGIONS,
  REGION_PATHS,
  insideShape,
  isLit,
  project,
  projectPercent,
  regionOf,
  shapePath,
  smoothPath,
  spreadPoints,
  toPercent,
  VIEW,
} from "./jejuMap";
import { ISLAND_SHAPE, JEJU_CITY_SHAPE, REGION_SHAPES } from "./jejuMapShapes";

/** 경도 · 위도가 그 지역 모양 안에 그려지는지. */
const inRegion = (lng: number, lat: number, name: string) => {
  const { x, y } = project(lng, lat);
  return insideShape(x, y, REGION_SHAPES[name]);
};

describe("project", () => {
  it("동쪽일수록 오른쪽, 북쪽일수록 위", () => {
    const jeju = project(126.53, 33.5);
    const seogwipo = project(126.56, 33.25);
    expect(seogwipo.y).toBeGreaterThan(jeju.y);
    expect(project(126.9, 33.4).x).toBeGreaterThan(jeju.x);
  });

  it("우도와 마라도까지 그림 안에 든다", () => {
    for (const [lng, lat] of [[126.952, 33.505], [126.267, 33.118], [126.16, 33.3]]) {
      const { x, y } = project(lng, lat);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(MAP_WIDTH);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(MAP_HEIGHT);
    }
  });

  it("백분율 자리", () => {
    expect(toPercent({ x: VIEW.x, y: VIEW.y })).toEqual({ left: "0.00%", top: "0.00%" }); // 보이는 창의 왼쪽 위
    expect(toPercent({ x: VIEW.x + VIEW.w, y: VIEW.y + VIEW.h })).toEqual({ left: "100.00%", top: "100.00%" });
    expect(projectPercent(126.14, 33.505).left).toBe(toPercent(project(126.14, 33.505)).left);
  });
});

describe("섬 · 지역 모양", () => {
  it("도감의 양조장 여섯 곳이 모두 섬 안에 선다", () => {
    const breweries = [
      [126.357, 33.433], [126.8, 33.387], [126.632, 33.283], [126.258, 33.405], [126.235, 33.389], [126.62, 33.49],
    ];
    for (const [lng, lat] of breweries) {
      const { x, y } = project(lng, lat);
      expect(insideShape(x, y, ISLAND_SHAPE), `${lng}, ${lat}`).toBe(true);
    }
    const sea = project(126.5, 33.7);
    expect(insideShape(sea.x, sea.y, ISLAND_SHAPE)).toBe(false);
  });

  it("이름난 곳이 제 지역 칸에 그려진다", () => {
    expect(inRegion(126.357, 33.433, "애월")).toBe(true); // 제주샘주
    expect(inRegion(126.632, 33.283, "남원")).toBe(true); // 신례리
    expect(inRegion(126.258, 33.405, "한림")).toBe(true); // 한림읍
    expect(inRegion(126.52, 33.48, "제주 시내")).toBe(true); // 제주 시내
    expect(inRegion(126.565, 33.255, "서귀포 시내")).toBe(true); // 서귀포 올레시장
    expect(inRegion(126.42, 33.25, "중문")).toBe(true); // 중문 관광단지
  });

  it("한라산 그림은 섬 한가운데, 두 시의 경계 가까이", () => {
    const { x, y } = HALLASAN_AT;
    expect(insideShape(x, y, ISLAND_SHAPE)).toBe(true);
    // 산기슭(아래 22) 은 서귀포시 쪽, 꼭대기(위 18) 는 제주시 쪽 — 경계선을 깔고 앉습니다
    expect(insideShape(x, y - 18, JEJU_CITY_SHAPE)).toBe(true);
    expect(insideShape(x, y + 22, JEJU_CITY_SHAPE)).toBe(false);
  });

  it("지역 이름은 제 칸 안, 글자 상자의 네 귀퉁이까지", () => {
    for (const region of REGIONS) {
      const [x, y] = region.label;
      const w = (region.title.length * region.size * 1.15) / 2;
      const h = (region.size * 1.05) / 2;
      for (const [cx, cy] of [[x - w, y - h], [x + w, y - h], [x - w, y + h], [x + w, y + h]]) {
        expect(insideShape(cx, cy, REGION_SHAPES[region.name]), region.name).toBe(true);
      }
    }
  });

  it("지역마다 모양 자료와 경로가 있다", () => {
    REGIONS.forEach((region, i) => {
      expect(REGION_SHAPES[region.name]?.length, region.name).toBeGreaterThan(10);
      expect(REGION_PATHS[i]).toMatch(/^M[\d.-]+ [\d.-]+ Q.* Z$/);
    });
  });
});

describe("smoothPath", () => {
  it("닫힌 모양은 Z 로 끝나고, 열린 선은 마지막 점에서 끝난다", () => {
    const pts = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }];
    expect(smoothPath(pts, true)).toMatch(/^M5 5 Q0 0 5 0 .* Z$/);
    expect(smoothPath(pts, false)).toBe("M0 0 Q10 0 10 5 L10 10");
  });

  it("점이 모자라면 빈 경로", () => {
    expect(smoothPath([{ x: 1, y: 1 }], true)).toBe("");
    expect(shapePath([])).toBe("");
  });
});

describe("spreadPoints", () => {
  it("가까운 두 점은 gap 만큼 벌어지고, 먼 점은 그대로", () => {
    const [a, b, far] = spreadPoints([{ x: 100, y: 100 }, { x: 110, y: 100 }, { x: 500, y: 300 }], 50);
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(50);
    expect(a.x).toBeLessThan(100); // 서로 반대쪽으로
    expect(b.x).toBeGreaterThan(110);
    expect(far).toEqual({ x: 500, y: 300 });
  });

  it("같은 자리의 두 점도 옆으로 벌어진다, 받은 목록은 그대로", () => {
    const input = [{ x: 10, y: 10 }, { x: 10, y: 10 }];
    const [a, b] = spreadPoints(input, 40);
    expect(b.x - a.x).toBeCloseTo(40);
    expect(input[0]).toEqual({ x: 10, y: 10 });
  });

  it("한림의 두 양조장 표시가 포개지지 않는다", () => {
    const [soju, beer] = spreadPoints([project(126.258, 33.405), project(126.235, 33.389)], 56);
    expect(Math.hypot(soju.x - beer.x, soju.y - beer.y)).toBeGreaterThanOrEqual(55.9);
  });
});

describe("지역", () => {
  it("참고 그림처럼 제주시 여섯 · 서귀포시 일곱, 이름이 겹치지 않음", () => {
    expect(REGIONS.filter((r) => r.city === "제주시")).toHaveLength(6);
    expect(REGIONS.filter((r) => r.city === "서귀포시")).toHaveLength(7);
    expect(new Set(REGIONS.map((r) => r.name)).size).toBe(13);
    expect(REGIONS.map((r) => r.title)).toContain("중문");
  });

  it("서버가 \"서귀포 시내\"라고 하면 중문도 함께 칠한다", () => {
    const lit = new Set(["서귀포 시내"]);
    const on = REGIONS.filter((r) => isLit(r, lit)).map((r) => r.name);
    expect(on).toEqual(["서귀포 시내", "중문"]);
    expect(isLit(REGIONS.find((r) => r.name === "중문")!, new Set(["중문"]))).toBe(true);
  });

  it("작은 섬은 지도에 있는 지역에 속한다", () => {
    const names = new Set(REGIONS.map((r) => r.name));
    for (const islet of ISLETS) expect(names.has(islet.of), islet.name).toBe(true);
  });

  it("마을 이름으로 지역을 찾음", () => {
    expect(regionOf("애월읍", "제주시")).toBe("애월");
    expect(regionOf("표선면 성읍리", "서귀포시")).toBe("표선");
    expect(regionOf("한림읍 금능", "제주시")).toBe("한림");
    expect(regionOf("회천동", "제주시")).toBe("제주 시내");
    expect(regionOf("서귀동", "서귀포시")).toBe("서귀포 시내");
    expect(regionOf("중문동", "서귀포시")).toBe("중문");
    expect(regionOf("색달동 2864", "서귀포시")).toBe("중문");
    expect(regionOf("우도면", "제주시")).toBe("우도");
  });
});
