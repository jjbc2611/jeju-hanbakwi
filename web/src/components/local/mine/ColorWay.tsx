"use client";

// 나의 제주술 · 색으로 찾기 — 왼쪽 한지 카드에 색고리와 계절 탭, 오른쪽 먹색 카드에 고른 빛의 술 · 음식, 아래 띠에 "오늘의 나의 제주술".
// 고리 · 계절 계산은 lib/mine.ts(순수 함수), 빛과 술의 짝은 서버(guide.colors)에서 옵니다. 짝은 지금 예시입니다.
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { ColorRing } from "@/components/local/mine/ColorRing";
import { BuyButton } from "@/components/local/LocalParts";
import { DOGAM_PAGES } from "@/lib/brand";
import { SEASONS, colorIdsInSeason, colorPhoto, colorsInMonth, drinksOfColor, seasonOfMonth } from "@/lib/mine";
import type { LocalGuide } from "@/lib/types";

const FOOD_PAGE = DOGAM_PAGES.find((p) => p.href === "/dogam/table")?.href ?? "/dogam/table";

export function ColorWay({ guide }: { guide: LocalGuide }) {
  const colors = guide.colors ?? [];
  const nowColors = colorsInMonth(colors, guide.month);
  const [pickId, setPickId] = useState((nowColors[0] ?? colors[0])?.id ?? "");
  const [season, setSeason] = useState(seasonOfMonth(guide.month));
  if (colors.length === 0) return <p className="text-sm text-muted">소개할 빛을 준비하고 있어요.</p>;

  const picked = colors.find((c) => c.id === pickId) ?? colors[0];
  const drinks = drinksOfColor(picked, guide.drinks);
  const best = drinks[0];
  const focusIds = colorIdsInSeason(colors, season);
  const nowSeason = seasonOfMonth(guide.month);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-[1fr_1fr]">
        <div className="space-y-4 rounded-card bg-hanji p-5 ring-1 ring-gold/30 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <b className="font-serif text-lg text-meok">제주의 빛 여덟 가지</b>
            <div role="tablist" aria-label="계절" className="flex gap-1.5">
              {SEASONS.map((s) => (
                <button
                  key={s.id || "all"}
                  type="button"
                  role="tab"
                  aria-selected={season === s.id}
                  onClick={() => setSeason(s.id)}
                  className={`inline-flex items-center gap-1.5 rounded-pill border px-3.5 py-1.5 text-xs transition-colors ${
                    season === s.id ? "border-meok bg-meok font-bold text-gold-light" : "border-gold/50 bg-surface text-meok hover:border-gold"
                  }`}
                >
                  {s.id && s.id === nowSeason && <i aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />}
                  {s.id && s.id === nowSeason ? `${s.label} · 지금` : s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-center py-3">
            <ColorRing colors={colors} pickId={picked.id} onPick={setPickId} focusIds={focusIds} className="h-72 w-72 md:h-80 md:w-80" />
          </div>
          <p className="text-center text-xs text-muted">빛 조각을 눌러 보세요 · 고른 계절의 빛이 또렷하게 보여요</p>
        </div>

        <article aria-live="polite" className="relative isolate flex flex-col gap-5 overflow-hidden rounded-card bg-meok p-6 text-hanji md:p-8">
          <div aria-hidden="true" className="aragil-lattice absolute inset-0 -z-10 opacity-[0.07]" />
          <p className="text-[11px] font-semibold tracking-[0.3em] text-gold-light">
            No. {picked.no} · {picked.place}
          </p>
          <div className="flex items-center gap-4">
            <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-gold-light" style={{ backgroundColor: picked.hex }}>
              {/* 사진은 분위기용(작은 동그라미). 출처는 아래에 적습니다 */}
              <img src={colorPhoto(picked.id)} alt="" className="h-full w-full object-cover" />
            </span>
            <h2 className="font-serif text-3xl font-bold">{picked.name}</h2>
          </div>
          <p className="font-serif text-lg leading-relaxed text-hanji/85 [word-break:keep-all]">{picked.line}</p>
          <ul className="flex flex-wrap gap-1.5" aria-label="맛 꼬리표">
            {picked.notes.map((n) => (
              <li key={n} className="rounded-pill bg-gold/20 px-3 py-1 text-xs font-semibold text-gold-light">
                #{n}
              </li>
            ))}
          </ul>
          {best && (
            <div className="space-y-2 border-t border-hanji/15 pt-4">
              <p className="text-[11px] font-semibold tracking-[0.3em] text-gold-light">으뜸의 한 잔</p>
              <p className="font-serif text-2xl font-bold">
                {best.name} <span className="text-sm font-normal text-hanji/60">{best.kind}</span>
              </p>
              <p className="text-sm leading-relaxed text-hanji/70">{best.taste}</p>
              {drinks.length > 1 && <p className="text-xs text-hanji/60">함께 · {drinks.slice(1).map((d) => d.name).join(" · ")}</p>}
            </div>
          )}
          <p className="text-xs text-hanji/60">곁들임 · {picked.food.join(" · ")}</p>
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
            <BuyButton company={guide.company} name={best?.name} dark />
            <Link href={FOOD_PAGE} className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-light hover:underline">
              곁들일 곳 찾기
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <p className="text-[10px] text-hanji/45">
            사진 · {picked.credit.author} ({picked.credit.license})
          </p>
        </article>
      </section>

      {best && (
        <section aria-label="오늘의 나의 제주술" className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-card bg-hanji px-5 py-4 ring-1 ring-gold/30">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.3em] text-gold">
            <Sparkles size={14} aria-hidden="true" />
            오늘의 나의 제주술
          </span>
          <span className="flex items-center gap-2 font-serif text-lg font-bold text-meok">
            <i aria-hidden="true" className="h-3 w-3 rounded-full" style={{ backgroundColor: picked.hex }} />
            {picked.name} → {best.name}
          </span>
          <span className="text-sm text-muted">곁들임 {picked.food[0]}</span>
        </section>
      )}
    </div>
  );
}
