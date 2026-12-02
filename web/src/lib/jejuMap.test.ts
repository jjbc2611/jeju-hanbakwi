import { describe, expect, it } from "vitest";
import {
  COAST,
  MAP_HEIGHT,
  MAP_WIDTH,
  REGIONS,
  edgePath,
  isCityEdge,
  lineToPath,
  project,
  projectPercent,
  regionOf,
  regionPath,
  smoothPath,
  spreadPoints,
} from "./jejuMap";

/** 점이 다각형 안에 있는지(광선 쏘기). 해안선 안에 양조장이 서는지 확인하는 데 씁니다. */
function inside(lng: number, lat: number, poly: [number, number][]): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

describe("project", () => {
  it("네모의 모서리가 그림의 모서리로", () => {
    expect(project(126.12, 33.6)).toEqual({ x: 0, y: 0 });
    const corner = project(127.0, 33.17);
    expect(corner.x).toBeCloseTo(MAP_WIDTH);
    expect(corner.y).toBeCloseTo(MAP_HEIGHT);
  });

  it("동쪽일수록 오른쪽, 북쪽일수록 위", () => {
    const jeju = project(126.53, 33.5);
    const seogwipo = project(126.56, 33.25);
    expect(seogwipo.y).toBeGreaterThan(jeju.y);
    expect(project(126.9, 33.4).x).toBeGreaterThan(jeju.x);
  });

  it("백분율 자리", () => {
    expect(projectPercent(126.12, 33.6)).toEqual({ left: "0.00%", top: "0.00%" });
  });
});

describe("해안선", () => {
  it("도감의 양조장 여섯 곳이 모두 섬 안에 선다", () => {
    const breweries = [
      [126.357, 33.433], [126.8, 33.387], [126.632, 33.283], [126.258, 33.405], [126.235, 33.389], [126.62, 33.49],
    ];
    for (const [lng, lat] of breweries) expect(inside(lng, lat, COAST), `${lng}, ${lat}`).toBe(true);
    expect(inside(126.5, 33.7, COAST)).toBe(false); // 바다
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
    expect(lineToPath([], false)).toBe("");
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
  it("제주시 여섯 · 서귀포시 여섯, 이름이 겹치지 않음", () => {
    expect(REGIONS.filter((r) => r.city === "제주시")).toHaveLength(6);
    expect(REGIONS.filter((r) => r.city === "서귀포시")).toHaveLength(6);
    expect(new Set(REGIONS.map((r) => r.name)).size).toBe(12);
  });

  it("두 시의 경계는 구좌 | 성산, 대정 | 한경 두 줄", () => {
    const edges = REGIONS.map((r, i) => (isCityEdge(i) ? r.name : null)).filter(Boolean);
    expect(edges).toEqual(["구좌", "대정"]);
  });

  it("지역 모양과 경계선은 닫힌 · 열린 경로", () => {
    REGIONS.forEach((_, i) => {
      expect(regionPath(i)).toMatch(/^M[\d.-]+ [\d.-]+ L.* Z$/);
      expect(edgePath(i)).toMatch(/^M[\d.-]+ [\d.-]+ L/);
    });
  });

  it("마을 이름으로 지역을 찾음", () => {
    expect(regionOf("애월읍", "제주시")).toBe("애월");
    expect(regionOf("표선면 성읍리", "서귀포시")).toBe("표선");
    expect(regionOf("한림읍 금능", "제주시")).toBe("한림");
    expect(regionOf("회천동", "제주시")).toBe("제주 시내");
    expect(regionOf("서귀동", "서귀포시")).toBe("서귀포 시내");
    expect(regionOf("우도면", "제주시")).toBe("우도");
  });
});
