// "양조장 찾아가기"의 간단한 제주 지도 계산. 실제 지도 대신 참고 그림(제주 읍 · 면 지도)을 따라 그린 그림 지도입니다.
// 모양 자료는 jejuMapShapes.ts 에 있고, 여기서는 위도 · 경도를 그림 위 자리로 옮기는 계산과 지역 이름을 다룹니다.
// 그림 지도라 정확한 길 찾기에는 쓰지 않습니다.
import { ISLAND_SHAPE, JEJU_CITY_SHAPE, REGION_SHAPES, UDO_SHAPE } from "./jejuMapShapes";

/** SVG 의 가로 · 세로. 참고 그림에서 섬과 둘레의 작은 섬들이 들어가는 만큼 잘랐습니다. */
export const MAP_WIDTH = 830;
export const MAP_HEIGHT = 530;

/**
 * 화면에 보이는 범위(SVG viewBox). 그림 좌표(0~830, 0~530)는 그대로 두고, 보이는 창만 넓혀 섬을 가운데로 옮겼습니다.
 * 본섬이 위쪽 테두리에 붙어 보여, 둘레에 바다를 두르고 본섬의 가운데가 창의 가운데 가까이 오게 했습니다(마라도까지 보이게).
 * 가로 : 세로 비율은 830 : 530 과 같게 둬서 지도 상자 크기는 그대로입니다.
 */
export const VIEW = { x: -46, y: -45, w: 908, h: 580 };
export const VIEW_BOX = `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`;

/**
 * 경도 · 위도 → 그림 지도 안의 자리(왼쪽 위가 0, 0).
 * 참고 그림 위 우도 · 차귀도 · 가파도 · 마라도 · 비양도의 자리와 실제 좌표를 맞춰 얻은 비율입니다.
 * (경도 1도 = 가로 967, 위도 1도 = 세로 1075)
 */
export function project(lng: number, lat: number): { x: number; y: number } {
  return { x: 22 + (lng - 126.14) * 967, y: 80 + (33.505 - lat) * 1075 };
}

/** 그림 지도의 자리 → HTML 단추를 올릴 때 쓰는 백분율 자리. */
export function toPercent({ x, y }: { x: number; y: number }): { left: string; top: string } {
  const left = ((x - VIEW.x) / VIEW.w) * 100;
  const top = ((y - VIEW.y) / VIEW.h) * 100;
  return { left: `${left.toFixed(2)}%`, top: `${top.toFixed(2)}%` };
}

/** 경도 · 위도 → 백분율 자리. */
export function projectPercent(lng: number, lat: number): { left: string; top: string } {
  return toPercent(project(lng, lat));
}

/**
 * 너무 가까운 표시끼리 겹치지 않게 살짝 밀어 냅니다. (한림의 두 양조장은 2km 남짓 떨어져 그대로 두면 그림이 포개집니다)
 * 두 점이 gap 보다 가까우면, 서로 반대쪽으로 모자란 만큼의 절반씩 밉니다. 몇 번 되풀이해 셋 이상 몰려도 풀리게 합니다.
 * 받은 목록은 바꾸지 않고 새 자리를 돌려줍니다.
 */
export function spreadPoints(points: { x: number; y: number }[], gap: number): { x: number; y: number }[] {
  const out = points.map((p) => ({ ...p }));
  for (let round = 0; round < 5; round++) {
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const dx = out[j].x - out[i].x;
        const dy = out[j].y - out[i].y;
        const dist = Math.hypot(dx, dy);
        if (dist >= gap) continue;
        // 딱 같은 자리면 방향이 없으니 옆(동쪽)으로 밉니다
        const [ux, uy] = dist === 0 ? [1, 0] : [dx / dist, dy / dist];
        const push = (gap - dist) / 2;
        out[i] = { x: out[i].x - ux * push, y: out[i].y - uy * push };
        out[j] = { x: out[j].x + ux * push, y: out[j].y + uy * push };
      }
    }
  }
  return out;
}

/**
 * 그림 지도의 지역 — 참고 그림처럼 읍 · 면 열 곳과 시내 세 곳(제주시 · 서귀포 · 중문), 모두 열세 곳.
 * name 은 서버 자료(특산품의 regions 등)와 맞춘 이름, title 은 지도에 적는 이름입니다.
 * part 가 있으면 그 이름의 일부입니다 — 서버가 "서귀포 시내"라고 하면 중문도 함께 칠합니다(중문도 서귀포시의 동 지역).
 * label 은 지도에서 이름을 적을 자리(글자의 가운데, 그림 지도 단위), size 는 넓은 화면의 글씨 크기입니다.
 * 자리는 지역 칸의 한가운데(무게중심)에 가까우면서 경계선 · 한라산 그림에 붙지 않는 곳을 계산해 골랐습니다.
 * 양조장 표시와는 상관없이 정했습니다 — 겹치면 지도에서 이름을 표시보다 위 층에 그려 둘 다 보이게 합니다. 크기는 모두 15.
 */
export type Region = {
  name: string;
  title: string;
  city: "제주시" | "서귀포시";
  label: [number, number];
  size: number;
  part?: string;
};

export const REGIONS: Region[] = [
  { name: "한경", title: "한경면", city: "제주시", label: [93, 271], size: 15 },
  { name: "한림", title: "한림읍", city: "제주시", label: [142, 221], size: 15 },
  { name: "애월", title: "애월읍", city: "제주시", label: [238, 164], size: 15 },
  { name: "제주 시내", title: "제주시", city: "제주시", label: [393, 123], size: 15 },
  { name: "조천", title: "조천읍", city: "제주시", label: [530, 86], size: 15 },
  { name: "구좌", title: "구좌읍", city: "제주시", label: [646, 82], size: 15 },
  { name: "성산", title: "성산읍", city: "서귀포시", label: [714, 167], size: 15 },
  { name: "표선", title: "표선면", city: "서귀포시", label: [613, 190], size: 15 },
  { name: "남원", title: "남원읍", city: "서귀포시", label: [543, 282], size: 15 },
  { name: "서귀포 시내", title: "서귀포", city: "서귀포시", label: [429, 329], size: 15 },
  { name: "중문", title: "중문", city: "서귀포시", label: [324, 319], size: 15, part: "서귀포 시내" },
  { name: "안덕", title: "안덕면", city: "서귀포시", label: [192, 296], size: 15 },
  { name: "대정", title: "대정읍", city: "서귀포시", label: [110, 340], size: 15 },
];

/** 본섬 밖의 우도. 지역 이름도 "우도"입니다. label 은 이름을 적을 자리. */
export const UDO = { name: "우도", label: [801, 50] as [number, number] };

/**
 * 둘레의 작은 섬(우도 말고). 그림으로만 두고, 속한 지역(of)이 칠해지면 함께 칠합니다.
 * at 은 섬의 가운데, rx · ry 는 가로 · 세로 반지름, label 은 이름을 적을 자리(anchor 는 글자 맞춤)입니다.
 */
export const ISLETS = [
  { name: "비양도", of: "한림", at: [67, 194], rx: 5, ry: 4, label: [52, 176], anchor: "middle" },
  { name: "차귀도", of: "한경", at: [22, 286], rx: 9, ry: 4, label: [4, 309], anchor: "start" },
  { name: "가파도", of: "대정", at: [147, 451], rx: 7, ry: 5, label: [162, 462], anchor: "start" },
  { name: "마라도", of: "대정", at: [140, 496], rx: 3, ry: 6, label: [152, 506], anchor: "start" },
] as const;

/**
 * 지도에 그리는 한라산 그림의 자리(그림 지도 단위, 산기슭 가운데). 실제 꼭대기 좌표보다 조금 동쪽 · 위쪽인
 * 섬 한가운데, 두 시의 경계선 바로 위에 크게 그려 섬의 중심이 한눈에 보이게 했습니다.
 */
export const HALLASAN_AT = { x: 410, y: 206 };

/** 칠할 이름 목록(lit)에 이 지역이 드는지. part 로 묶인 이름도 봅니다. */
export function isLit(region: Region, lit: Set<string>): boolean {
  return lit.has(region.name) || (region.part !== undefined && lit.has(region.part));
}

// 중문으로 보는 동 — 참고 그림의 중문 칸에 드는 마을들입니다
const JUNGMUN_DONG = ["중문", "대포", "색달", "하원", "회수", "예래", "상예", "하예"];

/**
 * 마을 이름(town) → 지도의 지역 이름. "애월읍" · "표선면 성읍리" 처럼 읍 · 면 이름이 앞에 오면 그 지역,
 * "중문동" · "색달동" 이면 중문, 그 밖의 동이면 시내입니다(시는 area 로 가립니다). 모르는 이름이면 그 시의 시내로 봅니다.
 */
export function regionOf(town: string, area: string): string {
  const head = town.trim().split(/\s+/)[0] ?? "";
  const found = REGIONS.find((region) => !region.part && !region.name.includes("시내") && head.startsWith(region.name));
  if (found) return found.name;
  if (head.startsWith(UDO.name)) return UDO.name;
  if (area.startsWith("서귀포") && JUNGMUN_DONG.some((dong) => head.startsWith(dong))) return "중문";
  return area.startsWith("서귀포") ? "서귀포 시내" : "제주 시내";
}

/**
 * 점들을 부드러운 곡선 경로(SVG path 의 d)로. 이웃한 두 점의 가운데를 지나고, 점 자체는 휘는 기준(조절점)으로 씁니다.
 * closed 면 처음과 끝을 이어 닫힌 모양(섬)을, 아니면 열린 선을 만듭니다.
 */
export function smoothPath(points: { x: number; y: number }[], closed: boolean): string {
  if (points.length < 2) return "";
  const r = (n: number) => Math.round(n * 10) / 10;
  const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  if (!closed) {
    let d = `M${r(points[0].x)} ${r(points[0].y)}`;
    for (let i = 1; i < points.length - 1; i++) {
      const m = mid(points[i], points[i + 1]);
      d += ` Q${r(points[i].x)} ${r(points[i].y)} ${r(m.x)} ${r(m.y)}`;
    }
    const last = points[points.length - 1];
    return `${d} L${r(last.x)} ${r(last.y)}`;
  }
  const start = mid(points[points.length - 1], points[0]);
  let d = `M${r(start.x)} ${r(start.y)}`;
  points.forEach((p, i) => {
    const m = mid(p, points[(i + 1) % points.length]);
    d += ` Q${r(p.x)} ${r(p.y)} ${r(m.x)} ${r(m.y)}`;
  });
  return `${d} Z`;
}

/** [가로, 세로] 점 목록(모양 자료)을 닫힌 곡선 경로로. */
export function shapePath(shape: [number, number][]): string {
  return smoothPath(
    shape.map(([x, y]) => ({ x, y })),
    true,
  );
}

/** 섬 · 지역 · 우도의 경로를 한 번만 만들어 둡니다. 지역 모양 자료가 빠졌으면 빈 경로입니다. */
export const ISLAND_PATH = shapePath(ISLAND_SHAPE);
export const UDO_PATH = shapePath(UDO_SHAPE);
export const JEJU_CITY_PATH = shapePath(JEJU_CITY_SHAPE);
export const REGION_PATHS = REGIONS.map((region) => shapePath(REGION_SHAPES[region.name] ?? []));

/** 점이 모양 안에 있는지(광선 쏘기). 그림 지도 단위의 점과 모양을 받습니다. */
export function insideShape(x: number, y: number, shape: [number, number][]): boolean {
  let hit = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [xi, yi] = shape[i];
    const [xj, yj] = shape[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
