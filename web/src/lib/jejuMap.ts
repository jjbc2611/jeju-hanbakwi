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

/** 지역 이름을 쓸 자리. 양조장 표시와 겹치지 않는 빈 들판에 둡니다. */
export const CITY_LABELS: { name: string; at: [number, number] }[] = [
  { name: "제주시", at: [126.72, 33.48] },
  { name: "서귀포시", at: [126.36, 33.275] },
];

// 해안선: 서쪽 끝(고산)에서 북쪽 해안을 따라 동쪽(성산)으로, 다시 남쪽 해안을 따라 서쪽으로 돕니다. [경도, 위도]
export const COAST: [number, number][] = [
  [126.15, 33.29], [126.17, 33.35], [126.225, 33.405], [126.26, 33.425], [126.31, 33.452], [126.36, 33.472],
  [126.43, 33.493], [126.49, 33.517], [126.53, 33.522], [126.6, 33.533], [126.66, 33.547], [126.75, 33.566],
  [126.81, 33.561], [126.86, 33.538], [126.9, 33.523], [126.925, 33.492], [126.948, 33.461], [126.92, 33.43],
  [126.87, 33.37], [126.84, 33.328], [126.77, 33.298], [126.7, 33.272], [126.62, 33.258], [126.56, 33.238],
  [126.48, 33.233], [126.41, 33.243], [126.35, 33.228], [126.31, 33.222], [126.27, 33.2], [126.235, 33.21],
  [126.2, 33.245], [126.17, 33.268],
];

// 제주시(북쪽) · 서귀포시(남쪽)의 대략 경계: 서쪽 해안 → 한라산 꼭대기 → 동쪽 해안.
export const CITY_LINE: [number, number][] = [
  [126.185, 33.26], [126.33, 33.33], [126.533, 33.362], [126.7, 33.41], [126.85, 33.47], [126.91, 33.505],
];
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
