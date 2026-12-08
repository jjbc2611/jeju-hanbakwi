"use client";

// 제주의 빛 여덟 가지 고리. 고른 조각만 또렷하게 밖으로 살짝 내밀고, 가운데에 그 빛의 사진이 들어옵니다.
// 조각 그림 경로는 lib/mine.ts 의 arcPath(순수 함수). onPick 이 없으면 보여 주기만 합니다(홈 목차의 미리보기).
import { useId } from "react";
import { arcPath, colorPhoto } from "@/lib/mine";
import type { LocalColor } from "@/lib/types";

const S = 216;
const C = S / 2;

export function ColorRing({
  colors,
  pickId,
  onPick,
  focusIds,
  className = "h-64 w-64",
}: {
  colors: LocalColor[];
  pickId: string;
  onPick?: (id: string) => void;
  /** 이 빛들만 또렷하게(계절 탭). 비우면 모두. */
  focusIds?: string[];
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const picked = colors.find((c) => c.id === pickId) ?? colors[0];
  if (!picked || colors.length === 0) return null;
  const step = 360 / colors.length;
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className={`overflow-visible ${className}`} role={onPick ? "group" : "img"} aria-label="제주의 빛 여덟 가지">
      <defs>
        <clipPath id={`cp${uid}`}>
          <circle cx={C} cy={C} r="68" />
        </clipPath>
      </defs>
      {colors.map((c, i) => {
        const mid = -90 + i * step;
        const on = c.id === picked.id;
        // 계절을 고르면(일부만 또렷) 제철 빛은 진하게, 나머지는 아주 옅게. 전체면 모두 같은 농도.
        const partial = !!focusIds && focusIds.length > 0 && focusIds.length < colors.length;
        const dim = partial && !focusIds.includes(c.id);
        const rad = (mid * Math.PI) / 180;
        const push = on ? 5 : 0;
        const d = arcPath(mid - step / 2 + 2.2, mid + step / 2 - 2.2, on ? 99 : 96, on ? 80 : 82, C + push * Math.cos(rad), C + push * Math.sin(rad));
        return (
          <path
            key={c.id}
            d={d}
            fill={c.hex}
            opacity={on ? 1 : dim ? 0.16 : partial ? 0.95 : 0.72}
            className={onPick ? "cursor-pointer transition-opacity hover:opacity-100 focus:opacity-100 focus:outline-none" : undefined}
            {...(onPick
              ? {
                  role: "button",
                  tabIndex: 0,
                  "aria-label": c.name,
                  "aria-pressed": on,
                  onClick: () => onPick(c.id),
                  onKeyDown: (e: React.KeyboardEvent) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onPick(c.id);
                    }
                  },
                }
              : {})}
          />
        );
      })}
      <circle cx={C} cy={C} r="74" fill="none" stroke="rgb(201 164 104 / 0.75)" strokeWidth="0.8" pointerEvents="none" />
      <circle cx={C} cy={C} r="68" fill={picked.hex} pointerEvents="none" />
      <image href={colorPhoto(picked.id)} x={C - 68} y={C - 68} width="136" height="136" preserveAspectRatio="xMidYMid slice" clipPath={`url(#cp${uid})`} pointerEvents="none" />
    </svg>
  );
}
