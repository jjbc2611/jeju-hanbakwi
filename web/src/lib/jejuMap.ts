// "양조장 찾아가기"의 간단한 제주 지도 계산. 실제 지도 대신 섬 모양만 그린 그림 지도입니다.
// 해안선은 해안 마을 서른두 곳의 대략 좌표를 이은 것이라, 정확한 길 찾기에는 쓰지 않습니다.

/** 그림 지도가 담는 네모(본섬만). */
export const MAP_BOUNDS = { west: 126.12, east: 127.0, south: 33.17, north: 33.6 };
/** SVG 의 가로 · 세로. 위도 33.4도에서 경도 1도는 위도 1도의 약 0.83 배 길이라, 그 비율로 세로를 정했습니다. */
export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 590;

/** 경도 · 위도 → 그림 지도 안의 자리(왼쪽 위가 0, 0). */
export function project(lng: number, lat: number): { x: number; y: number } {
  const x = ((lng - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west)) * MAP_WIDTH;
  const y = ((MAP_BOUNDS.north - lat) / (MAP_BOUNDS.north - MAP_BOUNDS.south)) * MAP_HEIGHT;
  return { x, y };
}

/** 그림 지도의 자리 → HTML 단추를 올릴 때 쓰는 백분율 자리. */
export function toPercent({ x, y }: { x: number; y: number }): { left: string; top: string } {
  return { left: `${((x / MAP_WIDTH) * 100).toFixed(2)}%`, top: `${((y / MAP_HEIGHT) * 100).toFixed(2)}%` };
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

// 해안선: 서쪽 끝(고산)에서 북쪽 해안을 따라 동쪽(성산)으로, 다시 남쪽 해안을 따라 서쪽으로 돕니다. [경도, 위도]
export const COAST: [number, number][] = [
  [126.15, 33.29], [126.17, 33.35], [126.225, 33.405], [126.26, 33.425], [126.31, 33.452], [126.36, 33.472],
  [126.43, 33.493], [126.49, 33.517], [126.53, 33.522], [126.6, 33.533], [126.66, 33.547], [126.75, 33.566],
  [126.81, 33.561], [126.86, 33.538], [126.9, 33.523], [126.925, 33.492], [126.948, 33.461], [126.92, 33.43],
  [126.87, 33.37], [126.84, 33.328], [126.77, 33.298], [126.7, 33.272], [126.62, 33.258], [126.56, 33.238],
  [126.48, 33.233], [126.41, 33.243], [126.35, 33.228], [126.31, 33.222], [126.27, 33.2], [126.235, 33.21],
  [126.2, 33.245], [126.17, 33.268],
];

/**
 * 그림 지도의 지역 — 제주시 · 서귀포시를 읍 · 면과 두 시내(동 지역)로 나눈 열두 곳. 해안을 따라 도는 차례입니다.
 * 경계는 한라산 꼭대기에서 해안의 경계 마을까지 그은 선이라 실제 행정 경계와는 다릅니다(대략의 그림).
 * edge 는 이 지역과 다음 지역 사이 경계선 — 한라산에서 출발해 (필요하면 안쪽 한 점을 거쳐) 해안에 닿습니다. [경도, 위도]
 */
export type Region = { name: string; city: "제주시" | "서귀포시"; label: [number, number]; edge: [number, number][] };

export const REGIONS: Region[] = [
  { name: "한경", city: "제주시", label: [126.205, 33.32], edge: [[126.215, 33.39]] },
  { name: "한림", city: "제주시", label: [126.27, 33.395], edge: [[126.3, 33.447]] },
  { name: "애월", city: "제주시", label: [126.385, 33.43], edge: [[126.43, 33.493]] },
  // 회천동 같은 시내 동쪽 마을이 조천 쪽에 들지 않게 경계를 삼양 동쪽으로 잡았습니다
  { name: "제주 시내", city: "제주시", label: [126.52, 33.47], edge: [[126.635, 33.54]] },
  { name: "조천", city: "제주시", label: [126.67, 33.49], edge: [[126.72, 33.56]] },
  // 구좌 | 성산은 제주시와 서귀포시의 경계이기도 합니다
  { name: "구좌", city: "제주시", label: [126.8, 33.5], edge: [[126.895, 33.52]] },
  // 성읍(표선면)이 성산 쪽에 들지 않게 안쪽 한 점을 거쳐 내려옵니다
  { name: "성산", city: "서귀포시", label: [126.885, 33.44], edge: [[126.79, 33.425], [126.86, 33.36]] },
  { name: "표선", city: "서귀포시", label: [126.78, 33.345], edge: [[126.76, 33.295]] },
  { name: "남원", city: "서귀포시", label: [126.67, 33.3], edge: [[126.615, 33.257]] },
  { name: "서귀포 시내", city: "서귀포시", label: [126.5, 33.265], edge: [[126.385, 33.238]] },
  { name: "안덕", city: "서귀포시", label: [126.34, 33.262], edge: [[126.3, 33.222]] },
  // 대정 | 한경도 두 시의 경계입니다
  { name: "대정", city: "서귀포시", label: [126.245, 33.25], edge: [[126.195, 33.262]] },
];

/** 본섬 밖의 작은 섬. 지역 이름은 "우도"입니다. */
export const UDO = { name: "우도", at: [126.952, 33.505] as [number, number], r: 11 };

/** 경계선이 해안을 넘어 이만큼 더 뻗게 합니다(그림에서는 섬 모양으로 잘라 냅니다). */
const FAR = 2400;

type Pt = { x: number; y: number };

function farOut(from: Pt, to: Pt): Pt {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: to.x + (dx / len) * FAR, y: to.y + (dy / len) * FAR };
}

/** 경계선 하나의 점들: 한라산 → (안쪽 점) → 해안 → 바다 멀리. */
function edgePoints(edge: [number, number][]): Pt[] {
  const peak = project(...HALLASAN);
  const pts = [peak, ...edge.map(([lng, lat]) => project(lng, lat))];
  return [...pts, farOut(pts[pts.length - 2], pts[pts.length - 1])];
}

/**
 * 지역 하나의 모양(SVG path 의 d). 앞 지역의 경계선을 따라 나가, 바다 멀리를 크게 돌아, 이 지역의 경계선을 따라 한라산으로 돌아옵니다.
 * 바다까지 넉넉히 덮으므로 그릴 때 섬 모양으로 잘라(clipPath) 해안선과 꼭 맞춥니다.
 */
export function regionPath(index: number): string {
  const prev = edgePoints(REGIONS[(index + REGIONS.length - 1) % REGIONS.length].edge);
  const own = edgePoints(REGIONS[index].edge);
  const peak = prev[0];
  const a0 = Math.atan2(prev[prev.length - 1].y - peak.y, prev[prev.length - 1].x - peak.x);
  const a1 = Math.atan2(own[own.length - 1].y - peak.y, own[own.length - 1].x - peak.x);
  // 두 경계선 사이를 짧은 쪽으로 돕니다(지역 하나는 반 바퀴보다 좁습니다)
  let sweep = a1 - a0;
  while (sweep > Math.PI) sweep -= 2 * Math.PI;
  while (sweep <= -Math.PI) sweep += 2 * Math.PI;
  const arc: Pt[] = [];
  for (let i = 1; i < 8; i++) {
    const a = a0 + (sweep * i) / 8;
    arc.push({ x: peak.x + Math.cos(a) * (FAR + 600), y: peak.y + Math.sin(a) * (FAR + 600) });
  }
  const pts = [...prev, ...arc, ...own.slice().reverse()];
  const r = (n: number) => Math.round(n * 10) / 10;
  return `M${pts.map((p) => `${r(p.x)} ${r(p.y)}`).join(" L")} Z`;
}

/** 경계선 하나(SVG path 의 d) — 한라산에서 해안 너머까지. 그릴 때 섬 모양으로 잘라 냅니다. */
export function edgePath(index: number): string {
  const r = (n: number) => Math.round(n * 10) / 10;
  return `M${edgePoints(REGIONS[index].edge).map((p) => `${r(p.x)} ${r(p.y)}`).join(" L")}`;
}

/** 이 경계선이 두 시(제주시 · 서귀포시) 사이의 경계인지. 지도에서 조금 더 진하게 긋습니다. */
export function isCityEdge(index: number): boolean {
  return REGIONS[index].city !== REGIONS[(index + 1) % REGIONS.length].city;
}

/**
 * 마을 이름(town) → 지도의 지역 이름. "애월읍" · "표선면 성읍리" 처럼 읍 · 면 이름이 앞에 오면 그 지역,
 * "회천동" 처럼 동이면 시내입니다(시는 area 로 가립니다). 모르는 이름이면 그 시의 시내로 봅니다.
 */
export function regionOf(town: string, area: string): string {
  const head = town.trim().split(/\s+/)[0] ?? "";
  const found = REGIONS.find((region) => !region.name.includes("시내") && head.startsWith(region.name));
  if (found) return found.name;
  if (head.startsWith(UDO.name)) return UDO.name;
  return area.startsWith("서귀포") ? "서귀포 시내" : "제주 시내";
}

export const HALLASAN: [number, number] = [126.533, 33.362];

/**
 * 점들을 부드러운 곡선 경로(SVG path 의 d)로. 이웃한 두 점의 가운데를 지나고, 점 자체는 휘는 기준(조절점)으로 씁니다.
 * closed 면 처음과 끝을 이어 닫힌 모양(섬)을, 아니면 열린 선(경계선)을 만듭니다.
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

/** [경도, 위도] 목록을 그림 지도의 경로로. */
export function lineToPath(line: [number, number][], closed: boolean): string {
  return smoothPath(line.map(([lng, lat]) => project(lng, lat)), closed);
}
