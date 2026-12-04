"use client";

// 홈의 "나의 제주술" — 왼쪽 목차(네 갈래)에 커서를 올리거나 누르면 오른쪽 먹색 무대가 그 갈래의 모습으로 바뀝니다.
// 좁은 화면은 위아래로 쌓이고(목차 → 무대), 갈래를 누르면 무대만 바뀝니다. 들어가는 길은 무대 전체입니다(어디를 눌러도 그 갈래로).
// 무대의 그림은 서버 자료(색 · 짝 · 전통주)를 그대로 보여 주고, 자료가 비면 그 갈래의 그림 자리는 비웁니다.
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ColorRing } from "@/components/local/mine/ColorRing";
import { WAY_ICONS } from "@/components/local/mine/wayIcons";
import { SulIcon } from "@/components/local/SulIcon";
import { drinkIcon, foodIcon } from "@/lib/localIcons";
import { QUESTIONS } from "@/lib/match";
import { WAYS, heritageDrinks, type WayKey } from "@/lib/mine";
import { pickVariety } from "@/lib/pairing";
import type { LocalGuide } from "@/lib/types";

const MINE_HREF = "/dogam/mine";

function WayIcon({ way }: { way: WayKey }) {
  const Icon = WAY_ICONS[way];
  return <Icon size={18} strokeWidth={1.75} />;
}

export function MineStage({ guide }: { guide: LocalGuide }) {
  const [way, setWay] = useState<WayKey>("color");
  const w = WAYS.find((x) => x.key === way) ?? WAYS[0];
  return (
    <div className="grid gap-6 lg:grid-cols-[35fr_65fr] lg:gap-7">
      <ul className="flex flex-col" aria-label="나의 제주술 갈래">
        {WAYS.map((x) => {
          const on = x.key === way;
          return (
            <li key={x.key} className="border-b border-gold/30 first:border-t last:border-b-0 lg:flex-1 lg:border-t-0 lg:first:border-t-0">
              <button
                type="button"
                aria-pressed={on}
                onMouseEnter={() => setWay(x.key)}
                onFocus={() => setWay(x.key)}
                onClick={() => setWay(x.key)}
                className={`group relative flex h-full w-full items-center gap-3.5 px-2 py-5 text-left transition-all lg:py-0 ${
                  on ? "bg-gradient-to-r from-gold/10 to-transparent pl-4" : ""
                }`}
              >
                {/* 큰 로마 숫자 대신 갈래 그림 — 고른 줄은 먹색 동그라미에 금빛, 나머지는 한지색 동그라미에 흐린 금빛 */}
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                    on ? "bg-meok text-gold-light shadow-md" : "bg-hanji text-gold/60 ring-1 ring-gold/25 group-hover:text-gold"
                  }`}
                >
                  <WayIcon way={x.key} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block font-serif text-xl font-bold transition-colors md:text-[1.375rem] ${on ? "text-meok" : "text-muted/80"}`}>{x.label}</span>
                  <span className={`block font-serif text-sm text-gold transition-all ${on ? "mt-1 max-h-6 opacity-100" : "max-h-0 opacity-0"}`}>{x.ask}</span>
                </span>
                <ArrowRight size={18} aria-hidden="true" className={`shrink-0 text-gold transition-all ${on ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`} />
                <span aria-hidden="true" className={`absolute -bottom-px left-0 h-0.5 bg-gold transition-all duration-500 ${on ? "w-full" : "w-0"}`} />
              </button>
            </li>
          );
        })}
      </ul>

      {/* 무대 전체가 그 갈래로 들어가는 길입니다(작은 단추만 누르게 하지 않으려고). 금빛 알약은 "누르면 간다"는 표시일 뿐입니다 */}
      <Link
        href={`${MINE_HREF}?way=${w.key}`}
        aria-live="polite"
        className="group/stage relative isolate flex min-h-[24rem] flex-col overflow-hidden rounded-card bg-meok px-6 pb-6 pt-6 text-hanji transition-shadow hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:px-9 md:pb-7 lg:h-[26rem]"
      >
        <div aria-hidden="true" className="aragil-lattice absolute inset-0 -z-10 opacity-[0.07]" />
        <div aria-hidden="true" className="absolute left-1/2 top-[38%] -z-10 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(201_164_104/0.2),transparent_62%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 -z-10 rounded-[10px] border border-gold-light/20" />
        <p className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-[0.3em] text-gold-light">{w.head}</span>
          <span aria-hidden="true" className="font-serif text-2xl italic text-gold-light">
            {w.mark}
          </span>
        </p>
        <div key={w.key} className="flex flex-1 animate-[mine-in_0.4s_ease] items-center justify-center py-2">
          <Preview way={way} guide={guide} />
        </div>
        <div className="flex flex-col gap-5 border-t border-hanji/15 pt-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="whitespace-pre-line font-serif text-2xl font-bold leading-snug md:text-[1.6rem]">{w.big}</h3>
            <p className="mt-1.5 max-w-md font-serif text-sm leading-relaxed text-hanji/65 [word-break:keep-all]">{w.line}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-pill bg-gold px-5 py-3 text-sm font-bold text-meok transition-colors group-hover/stage:bg-hanji sm:self-auto">
            {w.label}
            <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover/stage:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </div>
  );
}

// 무대 가운데 그림 — 갈래마다 하나. 이 그림은 눌러 보는 곳이 아니라 "여기서는 이런 걸 해요"를 보여 주는 미리보기입니다.
function Preview({ way, guide }: { way: WayKey; guide: LocalGuide }) {
  const colors = guide.colors ?? [];
  if (way === "color") {
    const first = colors.find((c) => c.months.includes(guide.month)) ?? colors[0];
    return first ? <ColorRing colors={colors} pickId={first.id} className="h-48 w-48" /> : null;
  }
  if (way === "taste") {
    // 물음마다 첫 답 하나씩을 켠 모습
    const chips = QUESTIONS.flatMap((q) => q.options.slice(0, 2).map((o) => ({ label: o.label, on: o === q.options[1] })));
    return (
      <p className="flex max-w-[19rem] flex-wrap justify-center gap-2">
        {chips.map((c) => (
          <span key={c.label} className={`rounded-pill border px-4 py-2 text-sm ${c.on ? "border-gold bg-gold font-bold text-meok" : "border-hanji/25 bg-hanji/10"}`}>
            {c.label}
          </span>
        ))}
      </p>
    );
  }
  if (way === "food") {
    const items = pickVariety(guide.pairings ?? [], 4);
    return (
      <ul className="grid w-72 grid-cols-2 gap-3">
        {items.map((p, i) => {
          const e = foodIcon(p.motif, p.food_group);
          return (
            <li key={p.id} className={`flex flex-col items-center gap-2 rounded-2xl border px-3 py-2.5 font-serif text-sm ${i === 0 ? "border-gold-light bg-gold/20" : "border-hanji/20 bg-hanji/10"}`}>
              <span role="img" aria-label={e.label} className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-meok">
                <e.icon size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
              {p.food}
            </li>
          );
        })}
      </ul>
    );
  }
  const items = heritageDrinks(guide.heritage ?? [], guide.drinks);
  return (
    <ul className="flex w-72 flex-col gap-3">
      {items.map(({ drink }) => {
        const e = drinkIcon(drink.icon);
        return (
          <li key={drink.id} className="flex items-center gap-4 rounded-2xl border border-hanji/20 bg-hanji/10 px-5 py-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-meok">
              <e.icon size={22} aria-hidden="true" />
            </span>
            <span>
              <span className="block font-serif text-xl font-semibold">{drink.name}</span>
              {drink.story.includes("무형문화재") && <span className="block text-xs text-gold-light">무형문화재</span>}
            </span>
          </li>
        );
      })}
      {items.length === 0 && <SulIcon size={48} />}
    </ul>
  );
}
