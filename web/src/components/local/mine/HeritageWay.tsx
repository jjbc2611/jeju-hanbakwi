"use client";

// 나의 제주술 · 전통주로 찾기 — 제주 향토 전통주(오메기술 · 고소리술)의 이야기와 맛. 술 이름마다 "역사 한 줄"을 붙입니다.
// 술 설명은 술 도감(guide.drinks) 그대로, 역사 한 줄은 서버(guide.heritage)에서 옵니다. 무형문화재 표시는 도감 글에 적힌 술에만 붙입니다.
import Link from "next/link";
import { Award, ArrowRight, ScrollText } from "lucide-react";
import { BuyButton, SoolGroupLink } from "@/components/local/LocalParts";
import { DOGAM_PAGES } from "@/lib/brand";
import { drinkIcon } from "@/lib/localIcons";
import { heritageDrinks } from "@/lib/mine";
import type { LocalGuide } from "@/lib/types";

const BREWERIES = DOGAM_PAGES.find((p) => p.href === "/dogam/breweries")?.href ?? "/dogam/breweries";

export function HeritageWay({ guide }: { guide: LocalGuide }) {
  const items = heritageDrinks(guide.heritage ?? [], guide.drinks);
  if (items.length === 0) return <p className="text-sm text-muted">소개할 전통주를 준비하고 있어요.</p>;
  return (
    <div className="space-y-6">
      <ul className="grid gap-4 md:grid-cols-2">
        {items.map(({ drink, history }, i) => {
          const dark = i % 2 === 1;
          const entry = drinkIcon(drink.icon);
          const rows = [
            ["맛", drink.taste],
            ["도수", drink.strength],
            ["곁들임", drink.pairing.join(" · ")],
          ];
          return (
            <li key={drink.id} className={`relative isolate flex flex-col gap-4 overflow-hidden rounded-card p-6 md:p-8 ${dark ? "bg-meok text-hanji" : "bg-hanji ring-1 ring-gold/30"}`}>
              {dark && <div aria-hidden="true" className="aragil-lattice absolute inset-0 -z-10 opacity-[0.07]" />}
              {drink.story.includes("무형문화재") && (
                <span className={`inline-flex items-center gap-1.5 self-start rounded-pill px-3 py-1 text-xs font-semibold ${dark ? "bg-gold/20 text-gold-light" : "bg-gold/15 text-bam"}`}>
                  <Award size={14} aria-hidden="true" />
                  제주특별자치도 무형문화재
                </span>
              )}
              <div className="flex items-center gap-4">
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${dark ? "bg-gold text-meok" : "bg-meok text-gold-light"}`}>
                  <entry.icon size={28} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-serif text-3xl font-bold">{drink.name}</h2>
                  <p className={`text-sm ${dark ? "text-hanji/60" : "text-muted"}`}>{drink.kind}</p>
                </div>
              </div>
              <p className={`font-serif leading-relaxed [word-break:keep-all] ${dark ? "text-hanji/85" : "text-ink"}`}>{drink.story}</p>
              <p className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${dark ? "bg-hanji/10" : "bg-surface ring-1 ring-gold/25"}`}>
                <ScrollText size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-gold" />
                <span>
                  <em className="mr-2 text-xs font-semibold not-italic tracking-[0.2em] text-gold">역사 한 줄</em>
                  {history}
                </span>
              </p>
              <dl className="divide-y divide-gold/20 text-sm">
                {rows.map(([k, v]) => (
                  <div key={k} className="flex gap-4 py-2">
                    <dt className="w-14 shrink-0 text-gold">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <SoolGroupLink name={drink.name} drinks={guide.drinks} groups={guide.sool_groups} dark={dark} />
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={BREWERIES}
                  className={`inline-flex items-center gap-2 rounded-pill px-5 py-2.5 text-sm font-semibold transition-colors ${dark ? "bg-gold text-meok hover:bg-hanji" : "bg-meok text-hanji hover:bg-gold hover:text-meok"}`}
                >
                  빚는 양조장 찾아가기
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <BuyButton company={guide.company} name={drink.name} compact dark={dark} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="rounded-card bg-hanji px-5 py-4 text-center font-serif text-meok ring-1 ring-gold/30">
        같은 뿌리, 두 가지 술 <span className="text-gold">·</span> 차조로 빚은 맑은 술에서 한 번 더 내린 증류주까지
      </p>
    </div>
  );
}
