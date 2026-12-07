"use client";

// 나의 제주술 · 취향으로 찾기 — 세 가지(도수 · 맛 · 함께할 음식)를 고르면 도감의 제주 술 가운데 잘 맞는 차례로 골라 줍니다.
// 물음마다 "선택 안 함"을 고를 수 있고, 그 물음은 따지지 않습니다.
// 견주는 계산은 lib/match.ts(순수 함수), 술의 성격은 서버(drinks[].profile)에서 옵니다.
// 결과에는 "이 술을 만나는 곳" — 빚는 양조장과 곁들이기 좋은 음식점 — 을 함께 보여 경험하기 · 즐기기로 잇습니다.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { IconBadge, SoolGroupLink } from "@/components/local/LocalParts";
import { SulIcon } from "@/components/local/SulIcon";
import { regionOf } from "@/lib/jejuMap";
import { drinkIcon } from "@/lib/localIcons";
import { EMPTY_ANSWERS, QUESTIONS, SKIP, hasCriteria, isComplete, matchDrinks, type MatchAnswers, type MatchResult } from "@/lib/match";
import type { LocalGuide } from "@/lib/types";

export function TasteWay({ guide }: { guide: LocalGuide }) {
  const [answers, setAnswers] = useState<MatchAnswers>(EMPTY_ANSWERS);
  const done = isComplete(answers);
  const results = done ? matchDrinks(guide.drinks, answers) : [];
  const answered = Object.values(answers).filter((v) => v !== null).length;

  // 세 번째 답을 고르는 순간 결과로 부드럽게 내려 줍니다
  const resultRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (done) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [done]);

  const choose = (key: keyof MatchAnswers, value: string | number) => setAnswers((a) => ({ ...a, [key]: value }));

  if (guide.drinks.length === 0) {
    return <p className="text-sm text-muted">견줄 술을 준비하고 있어요.</p>;
  }

  return (
    <div className="space-y-10">
      {/* 몇 개 골랐는지 — 금빛 띠 세 칸 */}
      <div aria-label={`세 가지 가운데 ${answered}가지를 골랐어요`} className="flex items-center gap-3">
        <ol aria-hidden="true" className="grid flex-1 grid-cols-3 gap-1.5">
          {QUESTIONS.map((q) => (
            <li key={q.key} className={`h-1.5 rounded-pill ${answers[q.key] !== null ? "bg-gold" : "bg-line"}`} />
          ))}
        </ol>
        <span className="text-xs font-semibold text-muted">{answered} / 3</span>
      </div>

      {QUESTIONS.map((q, qi) => (
        <section key={q.key} aria-labelledby={`q-${q.key}`} className="space-y-4">
          <h2 id={`q-${q.key}`} className="flex items-baseline gap-3">
            <span className="font-serif text-3xl text-gold">{qi + 1}</span>
            <span className="font-serif text-xl font-bold text-meok">{q.title}</span>
          </h2>
          <div role="radiogroup" aria-labelledby={`q-${q.key}`} className={`grid gap-3 sm:grid-cols-2 ${q.options.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
            {q.options.map((o) => {
              const on = answers[q.key] === o.value;
              // "선택 안 함"은 점선 테두리로 다른 답과 구분합니다
              const skip = o.value === SKIP;
              return (
                <button
                  key={o.label}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => choose(q.key, o.value)}
                  className={`relative flex flex-col items-start gap-1 rounded-card border p-4 text-left transition-colors ${
                    on ? "border-meok bg-meok text-hanji" : skip ? "border-dashed border-gold/50 bg-hanji hover:border-gold" : "border-gold/30 bg-surface hover:border-gold"
                  }`}
                >
                  <span className="font-serif text-lg font-bold">{o.label}</span>
                  <span className={`text-xs ${on ? "text-hanji/70" : "text-muted"}`}>{o.hint}</span>
                  {on && (
                    <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-meok">
                      <Check size={14} strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <section ref={resultRef} aria-live="polite" aria-label="취향 찾기 결과" className="scroll-mt-24">
        {done && results.length > 0 ? (
          <Result guide={guide} results={results} scored={hasCriteria(answers)} onReset={() => setAnswers(EMPTY_ANSWERS)} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-gold/50 bg-hanji px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-meok text-gold">
              <SulIcon size={28} />
            </span>
            <p className="font-serif text-lg text-meok">세 가지를 모두 고르면 여기에 어울리는 술이 나와요.</p>
          </div>
        )}
      </section>
      <p className="text-xs text-muted">술은 만 19세부터 마실 수 있어요. 마신 날에는 운전하지 않습니다.</p>
    </div>
  );
}

function Result({ guide, results, scored, onReset }: { guide: LocalGuide; results: MatchResult[]; scored: boolean; onReset: () => void }) {
  const [best, ...rest] = results;
  const d = best.drink;
  const entry = drinkIcon(d.icon);
  const breweries = guide.breweries.filter((b) => b.drinks.includes(d.name));
  const tables = guide.restaurants.filter((r) => r.drinks.includes(d.name));

  return (
    <div className="space-y-6">
      <article className="relative overflow-hidden rounded-card bg-meok px-6 py-10 text-hanji md:px-10 md:py-12">
        <div aria-hidden="true" className="aragil-lattice absolute inset-0 opacity-[0.06]" />
        <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
          <div className="space-y-5">
            <p className="text-xs font-semibold tracking-[0.3em] text-gold">나에게 가장 잘 맞는 술</p>
            <div className="flex items-center gap-4">
              <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="lg" />
              <div>
                <h2 className="font-serif text-4xl font-bold">{d.name}</h2>
                <p className="mt-1 text-sm text-hanji/70">
                  {d.kind} · {d.strength}
                </p>
              </div>
            </div>
            <ul className="space-y-1.5">
              {best.reasons.map((reason) => (
                <li key={reason} className="flex items-center gap-2 font-serif">
                  <Check size={16} className="text-gold" aria-hidden="true" />
                  {reason}
                </li>
              ))}
            </ul>
            <p className="max-w-xl font-serif leading-relaxed text-hanji/80">
              {d.taste}. {d.story}
            </p>
            <SoolGroupLink name={d.name} drinks={guide.drinks} groups={guide.sool_groups} dark />
            <p className="flex flex-wrap gap-1.5">
              <span className="text-xs text-hanji/60">곁들일 음식</span>
              {d.pairing.map((food) => (
                <span key={food} className="rounded-pill bg-gold/20 px-2.5 py-0.5 text-xs font-semibold text-gold">
                  {food}
                </span>
              ))}
            </p>
          </div>
          {scored ? (
            <PercentRing percent={best.percent} />
          ) : (
            // 모두 "선택 안 함"이면 견줄 것이 없어 맞춤 정도 대신 짧은 안내를 둡니다
            <p className="max-w-[12rem] text-center text-sm text-hanji/70 [word-break:keep-all]">고른 조건이 없어 도감의 첫 술부터 보여 드려요</p>
          )}
        </div>
      </article>

      <div className="grid gap-4 md:grid-cols-2">
        <MeetBox title="빚는 양조장" href="/dogam/breweries" link="경험하기에서 찾아가기" empty="이 술을 빚는 양조장을 아직 소개하지 않았어요.">
          {breweries.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-2">
              <span className="font-serif font-bold text-meok">{b.name}</span>
              <span className="rounded-pill bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold">{regionOf(b.town, b.area)}</span>
            </li>
          ))}
        </MeetBox>
        <MeetBox title="곁들이기 좋은 곳" href="/dogam/table" link="즐기기에서 더 보기" empty="이 술과 어울리는 곳을 고르고 있어요.">
          {tables.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2">
              <span className="font-serif font-bold text-meok">{r.name}</span>
              <span className="rounded-pill bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold">{r.region}</span>
            </li>
          ))}
        </MeetBox>
      </div>

      {rest.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-serif text-lg font-bold text-meok">이 술도 어울려요</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {rest.slice(0, 2).map((r) => {
              const e = drinkIcon(r.drink.icon);
              return (
                <li key={r.drink.id} className="flex items-center gap-4 rounded-card border border-gold/30 bg-surface p-4">
                  <IconBadge icon={e.icon} tone={e.tone} label={e.label} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="flex items-baseline justify-between gap-2">
                      <span className="font-serif text-lg font-bold text-meok">{r.drink.name}</span>
                      {scored && <span className="text-sm font-semibold text-gold">{r.percent}%</span>}
                    </p>
                    {scored && (
                      <p aria-hidden="true" className="h-1.5 overflow-hidden rounded-pill bg-line">
                        <span className="block h-full rounded-pill bg-gold" style={{ width: `${r.percent}%` }} />
                      </p>
                    )}
                    <p className="truncate text-xs text-muted">{r.drink.taste}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-2 rounded-pill border border-meok/30 px-5 py-2.5 text-sm font-semibold text-meok transition-colors hover:bg-hanji"
      >
        <RotateCcw size={16} aria-hidden="true" />
        다시 고르기
      </button>
    </div>
  );
}

// 맞춤 정도 — 금빛 고리. 둘레 길이(2πr)에서 채울 만큼만 선을 긋습니다.
function PercentRing({ percent }: { percent: number }) {
  const r = 52;
  const length = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto h-36 w-36 md:mx-0" role="img" aria-label={`맞춤 정도 ${percent}%`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" className="stroke-hanji/15" strokeWidth="8" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          className="stroke-gold"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${(length * percent) / 100} ${length}`}
        />
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif text-4xl font-bold text-gold">{percent}</span>
        <span className="text-xs text-hanji/70">% 맞춤</span>
      </span>
    </div>
  );
}

function MeetBox({ title, href, link, empty, children }: { title: string; href: string; link: string; empty: string; children: React.ReactNode[] }) {
  return (
    <section className="flex flex-col gap-4 rounded-card border border-gold/30 bg-hanji p-5">
      <h3 className="text-xs font-semibold tracking-[0.3em] text-gold">{title}</h3>
      {children.length > 0 ? <ul className="space-y-2.5">{children}</ul> : <p className="text-sm text-muted">{empty}</p>}
      <Link href={href} className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-meok hover:underline">
        {link}
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </section>
  );
}
