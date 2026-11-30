// 간단한 그림 지도: 섬 모양 · 제주시와 서귀포시의 대략 경계 · 한라산, 그 위에 양조장 그림 표시.
// 표시는 SVG 가 아니라 그 위에 올린 HTML 단추라, 키보드로 고르고 화면 읽기 프로그램으로 읽을 수 있습니다.
// 이름표는 고른 표시와 마우스 · 키보드가 머문 표시에만 보입니다(가까운 양조장의 이름끼리 겹치지 않게). 이름은 지도 아래 목록에 모두 있습니다.
import { useMemo } from "react";
import { Mountain } from "lucide-react";
import {
  CITY_LABELS,
  CITY_LINE,
  COAST,
  HALLASAN,
  MAP_HEIGHT,
  MAP_WIDTH,
  lineToPath,
  project,
  projectPercent,
  spreadPoints,
  toPercent,
} from "@/lib/jejuMap";
import type { IconEntry } from "@/lib/localIcons";

export type MapPoint = { id: string; name: string; lat: number; lng: number; entry: IconEntry };

type Props = {
  points: MapPoint[];
  selected: string | null;
  dimmed: (id: string) => boolean;
  onPick: (id: string) => void;
};

const ISLAND = lineToPath(COAST, true);
const BORDER = lineToPath(CITY_LINE, false);
const PEAK = project(...HALLASAN);

// 표시 사이의 가장 가까운 거리(그림 지도 단위, 가로 1000 기준). 표시 지름보다 조금 크게.
const MARKER_GAP = 56;

export function JejuMap({ points, selected, dimmed, onPick }: Props) {
  const spots = useMemo(() => spreadPoints(points.map((p) => project(p.lng, p.lat)), MARKER_GAP), [points]);
  return (
    <div className="relative w-full overflow-hidden rounded-card border border-gold/40 bg-bada/10">
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="block h-auto w-full" role="img" aria-label="제주 그림 지도: 북쪽은 제주시, 남쪽은 서귀포시">
        {/* 물결 무늬 — 바다 */}
        <defs>
          <pattern id="jeju-waves" width="60" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 12 Q15 4 30 12 T60 12" fill="none" stroke="currentColor" strokeWidth="1" className="text-bada/20" />
          </pattern>
          <clipPath id="jeju-island">
            <path d={ISLAND} />
          </clipPath>
        </defs>
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#jeju-waves)" />

        <path d={ISLAND} className="fill-hanji stroke-gold" strokeWidth="3" />
        {/* 남쪽(서귀포시)은 경계선 아래를 살짝 다른 빛으로 칠합니다 */}
        <g clipPath="url(#jeju-island)">
          <path d={`${BORDER} L${MAP_WIDTH} ${MAP_HEIGHT} L0 ${MAP_HEIGHT} Z`} className="fill-yuchae/15" />
        </g>
        <path d={BORDER} fill="none" className="stroke-gold" strokeWidth="2" strokeDasharray="8 8" />

        {CITY_LABELS.map(({ name, at }) => {
          const { x, y } = project(...at);
          return (
            <text key={name} x={x} y={y} textAnchor="middle" className="fill-meok/50 font-serif" fontSize="28" fontWeight="700" letterSpacing="6">
              {name}
            </text>
          );
        })}
        {/* 폰 폭에서는 글자가 너무 작아져 산 그림과 겹치므로 숨깁니다 */}
        <text x={PEAK.x} y={PEAK.y + 40} textAnchor="middle" className="hidden fill-gold font-serif sm:inline" fontSize="18">
          한라산
        </text>
      </svg>

      <span
        aria-hidden="true"
        className="absolute -translate-x-1/2 -translate-y-1/2 text-gold"
        style={projectPercent(...HALLASAN)}
      >
        <Mountain size={28} strokeWidth={1.5} />
      </span>

      {points.map((point, i) => {
        const Icon = point.entry.icon;
        const here = point.id === selected;
        return (
          <button
            key={point.id}
            type="button"
            aria-pressed={here}
            aria-label={`${point.name} (${point.entry.label})`}
            onClick={() => onPick(point.id)}
            style={toPercent(spots[i])}
            className={`group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-opacity ${
              dimmed(point.id) ? "opacity-30" : ""
            } ${here ? "z-10" : ""}`}
          >
            <span
              className={`flex items-center justify-center rounded-full border-2 border-white text-white shadow-md transition-transform group-hover:scale-110 ${
                point.entry.tone.solid
              } ${here ? "h-12 w-12 scale-110 ring-4 ring-gold/50" : "h-9 w-9 md:h-11 md:w-11"}`}
            >
              <Icon size={here ? 24 : 20} strokeWidth={2} aria-hidden="true" />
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
