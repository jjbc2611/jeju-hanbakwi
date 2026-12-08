"use client";

// 나의 제주술 · 색으로 찾기 — 왼쪽 한지 카드에 색고리 · 계절 탭 · "지금, N월의 빛" 목록, 오른쪽 사진 카드에 고른 빛의 이야기 · 어울리는 술(도감으로 바로) · 곁들임.
// 고리 · 계절 계산은 lib/mine.ts(순수 함수), 빛과 술의 짝은 서버(guide.colors)에서 옵니다. 짝은 지금 예시입니다.
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ColorRing } from "@/components/local/mine/ColorRing";
import { soolGroupHref } from "@/lib/aragil";
import { SEASONS, colorIdsInSeason, colorPhoto, colorsInMonth, drinksOfColor, monthRange, seasonOfMonth } from "@/lib/mine";
import type { LocalGuide } from "@/lib/types";

export function ColorWay({ guide }: { guide: LocalGuide }) {
  const colors = guide.colors ?? [];
  const nowColors = colorsInMonth(colors, guide.month);
  const [pickId, setPickId] = useState((nowColors[0] ?? colors[0])?.id ?? "");
  const [season, setSeason] = useState(seasonOfMonth(guide.month));
  if (colors.length === 0) return <p className="text-sm text-muted">소개할 빛을 준비하고 있어요.</p>;

  const picked = colors.find((c) => c.id === pickId) ?? colors[0];
  // 어울리는 술은 두 가지까지 — 카드마다 도감의 그 술 갈래로 바로 갑니다
  const drinks = drinksOfColor(picked, guide.drinks).slice(0, 2);
  const focusIds = colorIdsInSeason(colors, season);
  const nowSeason = seasonOfMonth(guide.month);
  const lines = picked.line.split(/,\s*/);

  return (
    <section className="grid gap-4 md:grid-cols-[1fr_1fr]">
      <div
        className="flex flex-col gap-1.5 rounded-card bg-hanji p-6 ring-1 ring-gold/30 md:p-7"
        style={{ backgroundImage: `radial-gradient(circle at 50% 36%, ${picked.hex}1A, transparent 58%)` }}
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-[11.5px] font-bold tracking-[0.16em] text-[#8f6d37]">JEJU · 8 COLORS</p>
            <b className="font-serif text-2xl font-bold tracking-[-0.03em] text-meok">제주의 빛 여덟 가지</b>
          </div>
          <div role="tablist" aria-label="계절" className="flex gap-5">
            {SEASONS.map((s) => (
              <button
                key={s.id || "all"}
                type="button"
                role="tab"
                aria-selected={season === s.id}
                onClick={() => setSeason(s.id)}
                className={`border-b-2 pb-1.5 text-sm transition-colors ${
                  season === s.id ? "border-gold font-extrabold text-meok" : "border-transparent text-[#5f5848] hover:text-meok"
                }`}
              >
                {s.label}
                {s.id && s.id === nowSeason && <em className="ml-1 text-[11px] font-bold not-italic text-[#8f6d37]">지금</em>}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center py-3">
          <ColorRing colors={colors} pickId={picked.id} onPick={setPickId} focusIds={focusIds} className="h-72 w-72 md:h-80 md:w-80" />
          {nowColors.length > 0 && (
            <p className="mt-1 inline-flex items-center gap-2 rounded-pill border border-gold/40 bg-surface px-4 py-1.5 text-[13px] font-semibold text-meok shadow-sm">
              <i aria-hidden="true" className="h-2 w-2 rounded-full ring-4" style={{ backgroundColor: nowColors[0].hex, ["--tw-ring-color" as string]: `${nowColors[0].hex}26` }} />
              {guide.month}월 · 지금 제철
            </p>
          )}
        </div>

        {nowColors.length > 0 && (
          <div className="mt-2 flex flex-col gap-2">
            <p className="text-[11.5px] font-bold tracking-[0.16em] text-[#8f6d37]">지금, {guide.month}월의 빛</p>
            {nowColors.map((c) => {
              const on = c.id === picked.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPickId(c.id)}
                  className={`flex items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition-all ${
                    on ? "bg-surface shadow-md" : "border-gold/25 bg-surface/55 hover:bg-surface"
                  }`}
                  style={on ? { borderColor: c.hex } : undefined}
                >
                  <i aria-hidden="true" className="h-[30px] w-[30px] shrink-0 rounded-full ring-2 ring-offset-2 ring-offset-surface" style={{ backgroundColor: c.hex, ["--tw-ring-color" as string]: c.hex }} />
                  <span className="min-w-0 flex-1">
                    <b className="block font-serif text-[17px] font-bold tracking-[-0.02em] text-meok">{c.name}</b>
                    <small className="text-[12.5px] text-[#5f5848]">
                      {monthRange(c.months)} · {c.place}
                    </small>
                  </span>
                  <span className="text-[12.5px] font-bold text-[#8f6d37]">{on ? "보는 중" : "→"}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <article aria-live="polite" className="relative isolate flex min-h-[31rem] flex-col justify-between gap-6 overflow-hidden rounded-card bg-[#120f0d] p-7 text-hanji md:p-8">
        {/* 고른 빛의 사진이 카드 배경 — 위 · 아래를 어둡게 눌러 글자가 밝은 사진에서도 읽히게 합니다 */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-cover bg-center"
          style={{ backgroundImage: `linear-gradient(180deg, rgba(18,15,13,.72) 0%, rgba(18,15,13,.68) 40%, rgba(18,15,13,.96) 78%), url(${colorPhoto(picked.id)})` }}
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold tracking-[0.14em] text-[#e6cd9a] [text-shadow:0_1px_8px_rgba(0,0,0,.7)]">
            No. {picked.no} &nbsp;/&nbsp; {picked.place}
          </p>
          <span
            aria-label="오늘의 나의 제주술"
            className="inline-flex items-center gap-2 rounded-pill border border-hanji/25 bg-hanji/10 px-3.5 py-1.5 text-[12.5px] font-semibold backdrop-blur"
          >
            <i aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#e24b57] shadow-[0_0_8px_#e24b57]" />
            오늘의 나의 제주술
          </span>
        </div>

        <div className="[text-shadow:0_2px_16px_rgba(0,0,0,.65)]">
          <h2 className="font-serif text-5xl font-bold leading-[1.15] tracking-[-0.04em]">{picked.name}</h2>
          <p className="mb-4 mt-1 font-serif text-base italic tracking-[0.1em] text-[#e6cd9a]">{picked.en}</p>
          <p className="font-serif text-[17px] font-medium leading-[1.75] tracking-[-0.02em] [word-break:keep-all]">
            {lines.map((l, i) => (
              <span key={l} className="block">
                {l}
                {i < lines.length - 1 ? "," : ""}
              </span>
            ))}
          </p>
        </div>

        <div className="space-y-4">
          {drinks.length > 0 && (
            <ul className="flex flex-col gap-2" aria-label="이 빛에 어울리는 술">
              {drinks.map((d, i) => (
                <li key={d.id}>
                  <Link
                    href={soolGroupHref(d.sool_group ?? "")}
                    aria-label={`도감에서 ${d.name} 보기`}
                    className={`group flex items-center gap-4 rounded-[18px] border px-5 py-4 backdrop-blur-md transition-colors hover:bg-hanji/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                      i === 0 ? "border-gold-light/70 bg-hanji/15" : "border-hanji/20 bg-hanji/[0.08]"
                    }`}
                  >
                    <u className="font-serif text-sm italic text-gold-light no-underline">{String(i + 1).padStart(2, "0")}</u>
                    <span className="min-w-0 flex-1">
                      <b className="block font-serif text-[23px] font-bold tracking-[-0.03em]">{d.name}</b>
                      <small className="block truncate text-[13.5px] text-hanji/80">{d.taste || d.strength}</small>
                    </span>
                    <span className="text-[12.5px] font-bold tracking-[0.06em] text-hanji/85">도감</span>
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-transform group-hover:translate-x-0.5 ${
                        i === 0 ? "border-hanji bg-hanji text-meok" : "border-hanji/40"
                      }`}
                    >
                      <ArrowRight size={16} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t border-hanji/15 pt-3.5">
            <span className="text-xs font-bold tracking-[0.14em] text-[#e6cd9a]">곁들임 안주</span>
            <ul className="flex flex-wrap gap-2">
              {picked.food.map((f) => (
                <li key={f} className="rounded-pill border border-hanji/25 px-3.5 py-1.5 font-serif text-[15px] font-semibold">
                  {f}
                </li>
              ))}
            </ul>
            <small className="ml-auto text-[11.5px] text-hanji/60">
              사진 · {picked.credit.author} ({picked.credit.license})
            </small>
          </div>
        </div>
      </article>
    </section>
  );
}
