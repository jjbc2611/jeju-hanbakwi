"use client";

// 貳 찾기 — 제주 술 도감.
// 분류 단추와 그림은 모두 서버 자료(drinks 의 kind · icon)에서 만듭니다. 그래서 술을 더할 때는
// api/data/topic_local.json 에 한 줄만 더하면 되고, 새 분류도 단추로 저절로 생깁니다. 모르는 그림 이름은 술잔으로 그립니다.
import { useState } from "react";
import { LocalNav } from "@/components/local/LocalNav";
import { ChapterHead, IconBadge, LocalNotice } from "@/components/local/LocalParts";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { drinkKinds, filterDrinks } from "@/lib/aragil";
import { drinkIcon } from "@/lib/localIcons";
import type { LocalDrink, LocalGuide } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

export default function DrinksPage() {
  const guide = useLocalGuide();
  return (
    <div className="space-y-8 md:space-y-10">
      <LocalNav />
      <ChapterHead as="h1" mark="貳" title="찾기 · 제주 술 도감" line="섬의 곡식과 열매가 술이 되기까지" />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Drinks guide={guide.data} />}
    </div>
  );
}

function Drinks({ guide }: { guide: LocalGuide }) {
  const [kind, setKind] = useState("");
  const kinds = drinkKinds(guide.drinks);
  const shown = filterDrinks(guide.drinks, kind);
  return (
    <div className="space-y-8">
      <LocalNotice text={guide.notice} />
      <div role="group" aria-label="술 분류" className="flex flex-wrap gap-2">
        {["", ...kinds].map((k) => {
          const count = filterDrinks(guide.drinks, k).length;
          return (
            <button
              key={k || "all"}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`inline-flex items-center gap-1.5 rounded-pill border px-4 py-2 text-sm font-semibold transition-colors ${
                kind === k ? "border-meok bg-meok text-hanji" : "border-gold/40 bg-hanji text-meok hover:border-gold"
              }`}
            >
              {k || "전체"}
              <span className={kind === k ? "text-gold" : "text-muted"}>{count}</span>
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <Empty title="이 분류의 술이 아직 없어요" />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((drink) => (
            <DrinkCard key={drink.id} drink={drink} />
          ))}
          <ComingSoon />
        </ul>
      )}
    </div>
  );
}

function DrinkCard({ drink }: { drink: LocalDrink }) {
  const entry = drinkIcon(drink.icon);
  return (
    <li className="flex flex-col gap-4 rounded-card border border-gold/30 bg-surface p-5">
      <div className="flex items-center gap-3">
        <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="lg" />
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-bold text-meok">{drink.name}</h2>
          <p className="flex flex-wrap gap-1.5 text-xs">
            <span className={`rounded-pill px-2 py-0.5 font-semibold ${entry.tone.soft} ${entry.tone.ink}`}>{drink.kind}</span>
            <span className="rounded-pill bg-sand px-2 py-0.5 text-muted ring-1 ring-line">{drink.strength}</span>
          </p>
        </div>
      </div>
      <p className="text-sm leading-relaxed">{drink.story}</p>
      <dl className="mt-auto space-y-2 border-t border-gold/30 pt-3 text-sm">
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 font-serif font-semibold text-gold">맛</dt>
          <dd className="text-muted">{drink.taste}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 font-serif font-semibold text-gold">곁들임</dt>
          <dd className="flex flex-wrap gap-1.5">
            {drink.pairing.map((food) => (
              <span key={food} className="rounded-pill bg-hanji px-2 py-0.5 text-xs text-meok ring-1 ring-gold/30">
                {food}
              </span>
            ))}
          </dd>
        </div>
      </dl>
    </li>
  );
}

// 앞으로 더해질 술의 자리. 도감이 계속 자란다는 것을 보여 줍니다.
function ComingSoon() {
  return (
    <li className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-gold/40 p-5 text-center">
      <span aria-hidden="true" className="font-serif text-3xl text-gold/60">
        ＋
      </span>
      <p className="font-serif font-bold text-meok">다음 술을 기다리는 자리</p>
      <p className="text-xs text-muted">제주의 술은 계속 더해집니다</p>
    </li>
  );
}
