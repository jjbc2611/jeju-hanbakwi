// 간단한 그림 지도. 참고 그림(제주 읍 · 면 지도)처럼 섬을 열세 지역으로 나누고, 둘레의 작은 섬까지 그린 뒤 그 위에 표시를 올립니다.
// 색은 도감의 한지 · 금빛 · 물결 바다, 이름은 명조체. 지역끼리 조금씩 띄워 그려, 그 틈으로 섬 바탕(옅은 금빛)이 보이며 읍 · 면 경계선이 됩니다.
// 제주시와 서귀포시 사이는 금빛 실선, 섬 한가운데에는 한라산을 크게 그렸습니다.
// 표시는 SVG 가 아니라 그 위에 올린 HTML 단추라, 키보드로 고르고 화면 읽기 프로그램으로 읽을 수 있습니다.
// 이름표는 고른 표시와 마우스 · 키보드가 머문 표시의 위쪽에만 보입니다(표시 아래에 붙은 지역 이름을 가리지 않게). 이름은 지도 아래 목록에 모두 있습니다.
// highlight 를 주면 그 지역만 금빛으로 칠해 "어디에서 나는지 · 어디에 있는지"를 보여 줍니다.
import { useId, useMemo, type CSSProperties, type ReactNode } from "react";
import { Footprints, Store, UtensilsCrossed } from "lucide-react";
import { BreweryIcon } from "@/components/local/BreweryIcon";
import { SulIcon } from "@/components/local/SulIcon";
import { drinkIcon } from "@/lib/localIcons";
import {
  HALLASAN_AT,
  ISLAND_PATH,
  ISLETS,
  JEJU_CITY_PATH,
  VIEW,
  VIEW_BOX,
  REGIONS,
  REGION_PATHS,
  UDO,
  UDO_PATH,
  isLit,
  project,
  spreadPoints,
  toPercent,
} from "@/lib/jejuMap";

/** icon 을 주면(술 그림 이름: amphora · still …) 기본 표시 대신 그 술의 그림을 씁니다. */
type MarkerKind = "brewery" | "sul" | "food";

export type MapPoint = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  icon?: string;
  /** 즐기기 지도 — shop(구매처: 금빛 상점) · promo(프로모션 음식점: 동백빛 수저). 주면 다른 표시보다 먼저입니다 */
  kind?: "shop" | "promo";
  /** 실제 탐방 · 체험이 되는 곳 — 표시 왼쪽 위에 발자국이 겹칩니다 */
  visit?: boolean;
};

type Props = {
  points?: MapPoint[];
  selected?: string | null;
  dimmed?: (id: string) => boolean;
  onPick?: (id: string) => void;
  /** 표시 그림: 양조 설비(양조장) · 술병 · 수저(음식점). 점마다 icon 이 있으면 그것이 먼저입니다. */
  marker?: MarkerKind;
  /** 금빛으로 칠할 지역 이름들. 없으면 두 시를 옅은 빛으로 나눠 칠합니다. */
  highlight?: string[];
  /** 그림 지도를 설명하는 말(화면 읽기 프로그램용). */
  label?: string;
  /** 지도 오른쪽 아래에 얹는 범례 */
  legend?: ReactNode;
  /** 세로를 줄여 바다 가장자리를 잘라 보여 줍니다(가로는 그대로). */
  compact?: boolean;
};

// 표시 사이의 가장 가까운 거리(그림 지도 단위, 가로 830 기준). 표시 지름보다 조금 크게.
const MARKER_GAP = 48;

const DEFAULT_LABEL = `제주 그림 지도: ${REGIONS.map((r) => r.title).join(" · ")}, 그리고 우도`;

// 지역의 덧칠. 한지 바탕 위에 이 색을 opacity 만큼 겹칩니다. 이웃 지역끼리 구별되게 두 빛을 번갈아 씁니다.
// (칠과 테두리를 한 번에 옅게 하려고 Tailwind 의 /15 대신 opacity 속성을 씁니다 — 테두리가 칠 위에 겹쳐 진해지지 않게)
type Tint = { className: string; opacity: number };
const GOLD = "fill-gold stroke-gold";
const YUCHAE = "fill-yuchae stroke-yuchae";
const CITY_TINTS: Record<"제주시" | "서귀포시", [Tint, Tint]> = {
  제주시: [
    { className: GOLD, opacity: 0 },
    { className: GOLD, opacity: 0.15 },
  ],
  서귀포시: [
    { className: YUCHAE, opacity: 0.2 },
    { className: YUCHAE, opacity: 0.3 },
  ],
};
const LIT: Tint = { className: GOLD, opacity: 0.35 };
const NONE: Tint = { className: GOLD, opacity: 0 };

// 지역 사이 틈을 조금 좁히는 테두리 굵기(지역과 같은 색으로 긋습니다)
const GAP_FILL = 2.2;

// 이름 글자 둘레의 한지빛 테두리 — 경계선 · 한라산 위에 놓여도 글자가 또렷하게. 테두리를 글자 뒤에 그립니다(paint-order).
// compact 일 때 위 · 아래에서 잘라 내는 바다(지도 단위) — 섬과 작은 섬 이름은 남깁니다.
const CROP_TOP = 30;
const CROP_BOTTOM = 70;

const HALO = { stroke: "var(--color-hanji)", strokeWidth: 3, strokeLinejoin: "round", paintOrder: "stroke" } as const;

export function JejuMap({ points = [], selected = null, dimmed, onPick, marker = "sul", highlight, label, legend, compact }: Props) {
  // 한 화면에 지도가 둘 이상 있어도 물결 무늬 · 섬 모양 자르기(clipPath)의 이름이 겹치지 않게 합니다
  const uid = `jeju-${useId().replace(/:/g, "")}`;
  const spots = useMemo(() => spreadPoints(points.map((p) => project(p.lng, p.lat)), MARKER_GAP), [points]);
  const lit = new Set(highlight ?? []);
  const tintOf = (i: number): Tint => {
    const region = REGIONS[i];
    if (highlight) return isLit(region, lit) ? LIT : NONE;
    return CITY_TINTS[region.city][i % 2];
  };
  const islandLit = (name: string) => {
    const region = REGIONS.find((r) => r.name === name);
    return region ? isLit(region, lit) : lit.has(name);
  };

  return (
    <div
      className="relative w-full overflow-hidden rounded-card border border-gold/40 bg-bada/10"
      style={compact ? { aspectRatio: `${VIEW.w} / ${VIEW.h - CROP_TOP - CROP_BOTTOM}` } : undefined}
    >
      <div className="relative" style={compact ? { marginTop: `-${(CROP_TOP / VIEW.w) * 100}%` } : undefined}>
      <svg viewBox={VIEW_BOX} className="block h-auto w-full" role="img" aria-label={label ?? DEFAULT_LABEL}>
        <defs>
          {/* 물결 무늬 — 바다 */}
          <pattern id={`${uid}-waves`} width="60" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 12 Q15 4 30 12 T60 12" fill="none" stroke="currentColor" strokeWidth="1" className="text-bada/20" />
          </pattern>
          <clipPath id={`${uid}-island`}>
            <path d={ISLAND_PATH} />
          </clipPath>
        </defs>
        <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill={`url(#${uid}-waves)`} />

        {/* 섬 바탕 = 읍 · 면 경계선의 색(한지 위에 옅은 금빛) */}
        <path d={ISLAND_PATH} className="fill-hanji" />
        <path d={ISLAND_PATH} className="fill-gold/35" />

        <g clipPath={`url(#${uid}-island)`}>
          {REGIONS.map((region, i) => {
            const tint = tintOf(i);
            return (
              <g key={region.name}>
                <path d={REGION_PATHS[i]} className="fill-hanji stroke-hanji" strokeWidth={GAP_FILL} strokeLinejoin="round" />
                <path
                  d={REGION_PATHS[i]}
                  className={`transition-opacity ${tint.className}`}
                  opacity={tint.opacity}
                  strokeWidth={GAP_FILL}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
          {/* 두 시의 경계: 금빛 실선 (제주시 윤곽을 긋되 섬 모양으로 잘라, 해안 쪽은 해안선에 겹칩니다) */}
          <path d={JEJU_CITY_PATH} fill="none" className="stroke-gold" strokeWidth="2.5" />
        </g>
        <path d={ISLAND_PATH} fill="none" className="stroke-gold" strokeWidth="3" />

        {/* 우도와 둘레의 작은 섬 — 작은 섬은 속한 지역이 칠해질 때 함께 칠합니다 */}
        <path d={UDO_PATH} className={`stroke-gold ${highlight && lit.has(UDO.name) ? "fill-gold/35" : "fill-hanji"}`} strokeWidth="2" />
        {ISLETS.map((islet) => (
          <ellipse
            key={islet.name}
            cx={islet.at[0]}
            cy={islet.at[1]}
            rx={islet.rx}
            ry={islet.ry}
            className={`stroke-gold ${highlight && islandLit(islet.of) ? "fill-gold/35" : "fill-hanji"}`}
            strokeWidth="1.5"
          />
        ))}

        <Hallasan />

      </svg>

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
            // 고른 표시도 이름 층(z-5) 아래(z-4) — 지역 이름이 늘 보이게. 마우스 · 키보드가 머문 표시만 잠깐 위로
            className={`group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-opacity ${
              dimmed?.(point.id) ? "opacity-30" : ""
            } ${here ? "z-[4]" : "hover:z-20 focus-visible:z-20"}`}
          >
            <span className="relative flex">
              <Marker icon={point.icon} kind={point.kind} marker={marker} here={here} />
              {point.visit && (
                <span
                  title="탐방 · 체험 가능"
                  className="absolute -left-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-dongbaek text-white shadow-sm md:h-5 md:w-5"
                >
                  <Footprints className="h-2.5 w-2.5 md:h-3 md:w-3" strokeWidth={2.4} aria-hidden="true" />
                </span>
              )}
            </span>
            {!here && (
              <span className="absolute bottom-full mb-1 hidden whitespace-nowrap rounded-pill bg-white px-2 py-0.5 text-[11px] font-semibold text-meok shadow-sm group-hover:block group-focus-visible:block">
                {point.name}
              </span>
            )}
          </button>
        );
      })}

      {/* 지역 · 섬 이름 층 — 양조장 표시보다 위에 같은 크기의 SVG 를 한 장 더 겹쳐 그립니다.
          이름은 지역 한가운데에 두므로 표시와 겹칠 수 있는데, 한지빛 테두리 덕에 표시 위에서도 글씨가 읽히고 표시는 글씨 둘레로 보입니다.
          누르기는 아래 표시로 그대로 지나가게(pointer-events-none) 하고, 고른 표시 · 마우스가 머문 표시만 이 층보다 위로 올립니다.
          폰 폭에서는 지도가 작게 줄어드니 글씨를 지도 단위로 1.3 배 크게 적습니다. */}
      <svg viewBox={VIEW_BOX} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] h-full w-full">
        <g>
          {REGIONS.map((region) => {
            const on = highlight ? isLit(region, lit) : true;
            return (
              <text
                key={region.name}
                x={region.label[0]}
                y={region.label[1]}
                textAnchor="middle"
                dominantBaseline="central"
                // 폰 폭에서는 지도가 작게 줄어드니 글씨를 1.3 배로(지도 단위). 크기는 지역마다 달라 CSS 변수로 넘깁니다
                style={{ "--label": `${region.size}px`, "--label-sm": `${region.size * 1.3}px` } as CSSProperties}
                className={`font-serif text-[length:var(--label-sm)] sm:text-[length:var(--label)] ${!highlight ? "fill-bam/90" : on ? "fill-meok" : "fill-bam/45"}`}
                fontWeight={highlight && on ? 700 : 600}
                letterSpacing={region.size * 0.15}
                {...HALO}
              >
                {region.title}
              </text>
            );
          })}
          <text x={UDO.label[0]} y={UDO.label[1]} textAnchor="middle" className="fill-bam/80 font-serif text-[17px] sm:text-[13px]" fontWeight={600} letterSpacing="2">
            {UDO.name}
          </text>
          {ISLETS.map((islet) => (
            <text key={islet.name} x={islet.label[0]} y={islet.label[1]} textAnchor={islet.anchor} className="fill-bam/70 font-serif text-[15px] sm:text-[11.5px]" letterSpacing="1.5">
              {islet.name}
            </text>
          ))}
        </g>
      </svg>

      {/* 고른 양조장의 이름표 — 표시 위쪽, 모든 층의 맨 위 */}
      {points.map((point, i) =>
        point.id === selected ? (
          <span
            key={point.id}
            aria-hidden="true"
            style={toPercent(spots[i])}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[calc(100%+30px)] whitespace-nowrap rounded-pill bg-meok px-2 py-0.5 text-[11px] font-semibold text-hanji shadow-sm"
          >
            {point.name}
          </span>
        ) : null,
      )}

      </div>

      {legend && <div className="absolute bottom-3 right-3 z-20">{legend}</div>}
    </div>
  );
}

/**
 * 섬 한가운데의 한라산. 완만하게 퍼진 화산(순상 화산) 모양에 꼭대기 백록담, 비탈의 능선 두 줄.
 * 이름은 폰 폭에서도 보이게 지역 이름과 달리 숨기지 않습니다.
 */
function Hallasan() {
  const { x, y } = HALLASAN_AT;
  const ridge =
    `M${x - 72} ${y + 22} C${x - 44} ${y + 14} ${x - 30} ${y - 16} ${x - 14} ${y - 19} Q${x - 9} ${y - 21} ${x - 6} ${y - 18} ` +
    `L${x + 6} ${y - 18} Q${x + 9} ${y - 21} ${x + 14} ${y - 19} C${x + 30} ${y - 16} ${x + 44} ${y + 14} ${x + 72} ${y + 22}`;
  return (
    <g aria-hidden="true">
      {/* 한지 위에 금빛을 옅게 겹친 산 */}
      <path d={`${ridge} Z`} className="fill-hanji" />
      <path d={`${ridge} Z`} className="fill-gold/30" />
      <path
        d={`M${x - 13} ${y - 20} Q${x - 22} ${y - 4} ${x - 34} ${y + 4} M${x + 13} ${y - 20} Q${x + 18} ${y - 2} ${x + 26} ${y + 8}`}
        fill="none"
        className="stroke-gold/60"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d={ridge} fill="none" className="stroke-gold" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* 백록담 */}
      <ellipse cx={x} cy={y - 18} rx="7" ry="2.4" className="fill-hanji stroke-gold" strokeWidth="1.2" />
      <text x={x} y={y + 42} textAnchor="middle" className="fill-gold font-serif" fontSize="16" fontWeight="700" letterSpacing="5" {...HALO}>
        한라산
      </text>
    </g>
  );
}

/**
 * 표시 하나의 동그라미 — 술 도감 카드의 그림과 같은 색(옅은 바탕 + 진한 그림).
 * 술 그림 이름이 있으면 그 술의 그림 · 색, 없으면 기본 표시(양조장은 옅은 노란 바탕에 먹색 양조 설비, 술병은 금빛, 수저는 동백빛).
 * 옅은 바탕이 지도 위에서 비쳐 보이지 않게 흰 동그라미 위에 한 겹 더 칠합니다.
 */
function Marker({ icon, kind, marker, here }: { icon?: string; kind?: "shop" | "promo"; marker: MarkerKind; here: boolean }) {
  // 이름과 겹치는 면적을 줄이려고 조금 작게(폰 28px · 넓은 화면 36px). 고른 표시만 크게 키워 이름 층 위로 올라옵니다
  const size = here ? "h-11 w-11 scale-110 ring-4 ring-gold/50" : "h-7 w-7 md:h-9 md:w-9";
  const glyph = here ? "h-5 w-5" : "h-4 w-4 md:h-[18px] md:w-[18px]";
  const base = `flex items-center justify-center rounded-full border-2 border-white bg-white shadow-md transition-transform group-hover:scale-110 ${size}`;
  const inner = "flex h-full w-full items-center justify-center rounded-full";
  if (kind) {
    // 구매처 · 프로모션은 꽉 찬 색 동그라미에 흰 그림 — 지도 위에서 한눈에 구분됩니다
    const Glyph = kind === "shop" ? Store : UtensilsCrossed;
    return (
      <span className={base}>
        <span className={`${inner} text-white ${kind === "shop" ? "bg-gold" : "bg-dongbaek"}`}>
          <Glyph className={glyph} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </span>
    );
  }
  if (icon) {
    const entry = drinkIcon(icon);
    const Icon = entry.icon;
    return (
      <span className={base}>
        <span className={`${inner} ${entry.tone.soft} ${entry.tone.ink}`}>
          <Icon className={glyph} strokeWidth={2} aria-hidden="true" />
        </span>
      </span>
    );
  }
  return (
    <span className={base}>
      {marker === "brewery" ? (
        <span className={`${inner} bg-yuchae/20 text-meok`}>
          <BreweryIcon className={glyph} />
        </span>
      ) : marker === "sul" ? (
        <span className={`${inner} bg-gold/15 text-gold`}>
          <SulIcon className={glyph} />
        </span>
      ) : (
        <span className={`${inner} bg-dongbaek/10 text-dongbaek`}>
          <UtensilsCrossed className={glyph} strokeWidth={2} aria-hidden="true" />
        </span>
      )}
    </span>
  );
}
