// 간단한 그림 지도: 섬 모양을 읍 · 면과 두 시내, 열두 지역으로 나누고(우도는 작은 섬으로), 그 위에 표시를 올립니다.
// 표시는 SVG 가 아니라 그 위에 올린 HTML 단추라, 키보드로 고르고 화면 읽기 프로그램으로 읽을 수 있습니다.
// 이름표는 고른 표시와 마우스 · 키보드가 머문 표시에만 보입니다(가까운 표시의 이름끼리 겹치지 않게). 이름은 지도 아래 목록에 모두 있습니다.
// highlight 를 주면 그 지역만 금빛으로 칠해 "어디에서 나는지 · 어디에 있는지"를 보여 줍니다.
import { useId, useMemo } from "react";
import { Mountain, UtensilsCrossed } from "lucide-react";
import { SulIcon } from "@/components/local/SulIcon";
import {
  COAST,
  HALLASAN,
  MAP_HEIGHT,
  MAP_WIDTH,
  REGIONS,
  UDO,
  edgePath,
  isCityEdge,
  lineToPath,
  project,
  projectPercent,
  regionPath,
  spreadPoints,
  toPercent,
} from "@/lib/jejuMap";

export type MapPoint = { id: string; name: string; lat: number; lng: number };

type Props = {
  points?: MapPoint[];
  selected?: string | null;
  dimmed?: (id: string) => boolean;
  onPick?: (id: string) => void;
  /** 표시 그림: 술(양조장) · 수저(음식점) */
  marker?: "sul" | "food";
  /** 금빛으로 칠할 지역 이름들. 없으면 두 시를 옅은 빛으로 나눠 칠합니다. */
  highlight?: string[];
  /** 그림 지도를 설명하는 말(화면 읽기 프로그램용) */
  label?: string;
};

const ISLAND = lineToPath(COAST, true);
const PEAK = project(...HALLASAN);
const UDO_AT = project(...UDO.at);
const PATHS = REGIONS.map((_, i) => regionPath(i));
const EDGES = REGIONS.map((_, i) => edgePath(i));

// 표시 사이의 가장 가까운 거리(그림 지도 단위, 가로 1000 기준). 표시 지름보다 조금 크게.
const MARKER_GAP = 56;

// 두 시를 옅게 나눠 칠하는 빛. 이웃한 지역끼리 구별되게 번갈아 씁니다.
const CITY_FILLS = { 제주시: ["fill-hanji", "fill-gold/15"], 서귀포시: ["fill-yuchae/20", "fill-yuchae/30"] } as const;

export function JejuMap({ points = [], selected = null, dimmed, onPick, marker = "sul", highlight, label }: Props) {
  // 한 화면에 지도가 둘 이상 있어도 잘라 내는 모양(clipPath)의 이름이 겹치지 않게 합니다
  const clipId = `jeju-island-${useId().replace(/:/g, "")}`;
  const spots = useMemo(() => spreadPoints(points.map((p) => project(p.lng, p.lat)), MARKER_GAP), [points]);
  const lit = new Set(highlight ?? []);
  const fillOf = (i: number) => {
    const region = REGIONS[i];
    if (highlight) return lit.has(region.name) ? "fill-gold/45" : "fill-hanji";
    return CITY_FILLS[region.city][i % 2];
  };

  return (
    <div className="relative w-full overflow-hidden rounded-card border border-gold/40 bg-bada/10">
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="block h-auto w-full"
        role="img"
        aria-label={label ?? "제주 그림 지도: 제주시(한경 · 한림 · 애월 · 시내 · 조천 · 구좌)와 서귀포시(성산 · 표선 · 남원 · 시내 · 안덕 · 대정)"}
      >
        <defs>
          {/* 물결 무늬 — 바다 */}
          <pattern id={`${clipId}-waves`} width="60" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 12 Q15 4 30 12 T60 12" fill="none" stroke="currentColor" strokeWidth="1" className="text-bada/20" />
          </pattern>
          <clipPath id={clipId}>
            <path d={ISLAND} />
          </clipPath>
        </defs>
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill={`url(#${clipId}-waves)`} />

        <path d={ISLAND} className="fill-hanji" />
        <g clipPath={`url(#${clipId})`}>
          {PATHS.map((d, i) => (
            <path key={REGIONS[i].name} d={d} className={`transition-colors ${fillOf(i)}`} />
          ))}
          {/* 지역 경계: 두 시 사이는 금빛 실선, 읍 · 면 사이는 옅은 점선 */}
          {EDGES.map((d, i) =>
            isCityEdge(i) ? (
              <path key={i} d={d} fill="none" className="stroke-gold" strokeWidth="2.5" />
            ) : (
              <path key={i} d={d} fill="none" className="stroke-gold/50" strokeWidth="1.2" strokeDasharray="5 6" />
            ),
          )}
        </g>
        <path d={ISLAND} fill="none" className="stroke-gold" strokeWidth="3" />

        {/* 우도 */}
        <circle
          cx={UDO_AT.x}
          cy={UDO_AT.y}
          r={UDO.r}
          className={`stroke-gold ${highlight && lit.has(UDO.name) ? "fill-gold/45" : "fill-hanji"}`}
          strokeWidth="2"
        />

        {/* 지역 이름 — 폰 폭에서는 글자가 너무 작아져 숨깁니다(색으로만 나눠 보입니다) */}
        <g className="hidden sm:inline">
          {REGIONS.map((region) => {
            const { x, y } = project(...region.label);
            const on = highlight ? lit.has(region.name) : true;
            return (
              <text
                key={region.name}
                x={x}
                y={y}
                textAnchor="middle"
                className={`font-serif ${on ? "fill-meok/70" : "fill-meok/30"}`}
                fontSize="17"
                fontWeight={highlight && on ? 700 : 500}
                letterSpacing="1"
              >
                {region.name}
              </text>
            );
          })}
          <text x={UDO_AT.x} y={UDO_AT.y - UDO.r - 8} textAnchor="middle" className="fill-meok/60 font-serif" fontSize="15">
            {UDO.name}
          </text>
          <text x={PEAK.x} y={PEAK.y + 38} textAnchor="middle" className="fill-gold font-serif" fontSize="16">
            한라산
          </text>
        </g>
      </svg>

      <span aria-hidden="true" className="absolute -translate-x-1/2 -translate-y-1/2 text-gold" style={projectPercent(...HALLASAN)}>
        <Mountain size={26} strokeWidth={1.5} />
      </span>

      {points.map((point, i) => {
        const here = point.id === selected;
        return (
          <button
            key={point.id}
            type="button"
            aria-pressed={here}
            aria-label={point.name}
            onClick={() => onPick?.(point.id)}
            style={toPercent(spots[i])}
            className={`group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-opacity ${
              dimmed?.(point.id) ? "opacity-30" : ""
            } ${here ? "z-10" : ""}`}
          >
            <span
              className={`flex items-center justify-center rounded-full border-2 border-white shadow-md transition-transform group-hover:scale-110 ${
                marker === "sul" ? "bg-meok text-gold" : "bg-dongbaek text-white"
              } ${here ? "h-12 w-12 scale-110 ring-4 ring-gold/50" : "h-9 w-9 md:h-11 md:w-11"}`}
            >
              {marker === "sul" ? (
                <SulIcon size={here ? 26 : 22} />
              ) : (
                <UtensilsCrossed size={here ? 22 : 18} strokeWidth={2} aria-hidden="true" />
              )}
            </span>
            <span
              className={`absolute top-full mt-1 whitespace-nowrap rounded-pill px-2 py-0.5 text-[11px] font-semibold shadow-sm ${
                here ? "block bg-meok text-hanji" : "hidden bg-white text-meok group-hover:block group-focus-visible:block"
              }`}
            >
              {point.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
