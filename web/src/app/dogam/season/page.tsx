"use client";

// 03 제주알기 — 제주의 달마다 피는 꽃과 제철 특산품.
// 달을 고르면 그 달에 피는 꽃과 제철 특산품이 또렷해지고(아닌 것은 흐리게 — "언제 오면 되는지" 보이도록),
// 특산품을 고르면 아래에 그 특산품의 이야기가 펼쳐집니다:
//   제철 띠(열두 달) · 나는 곳(그림 지도에 금빛으로) · 이렇게 즐겨요(음식 · 제품) ·
//   다루는 곳(시장 · 음식점 거리 · 축제 … 작은 카드, 그 아래에 그 특산품으로 만든 술의 큰 주제 — 두 개씩, 누르면 찾기의 그 갈래로)
// 꽃으로 빚은 술은 꽃 카드에 한 줄로 이어 보이고, 누르면 찾기의 그 술 카드로 갑니다(lib/aragil.ts 의 drinksMadeWith).
// 처음에는 맨 앞(이 달에 제철인) 특산품이 펼쳐져 있어, 누르지 않아도 무엇이 나오는지 보입니다.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MapPin, X } from "lucide-react";
import { JejuMap } from "@/components/local/JejuMap";
import { ChapterHead, IconBadge, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { bloomFirst, drinksMadeWith, soolGroupHref, soolMakerHref, topicsOfCards, type SoolCard } from "@/lib/aragil";
import { REGIONS, UDO } from "@/lib/jejuMap";
import { drinkIcon, placeIcon, productIcon } from "@/lib/localIcons";
import { seasonText } from "@/lib/topics";
import type { LocalFlower, LocalGuide, LocalProduct } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
// 지역 목록이 비어 있으면 "제주 전역" — 지도 전체를 칠합니다
const ALL_REGIONS = [...REGIONS.map((r) => r.name), UDO.name];

export default function SeasonPage() {
  // null 이면 서버가 이번 달로 봅니다. 달을 고르면 그 달로 다시 묻습니다.
  const [month, setMonth] = useState<number | null>(null);
  const guide = useLocalGuide(month);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 md:space-y-10 md:py-14">
      <ChapterHead as="h1" mark="03" title="알기 · 꽃과 제철 특산품" line="제주의 열두 달은 꽃이 먼저 알려 줍니다" />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Season guide={guide.data} onMonth={setMonth} />}
    </div>
  );
}

function Season({ guide, onMonth }: { guide: LocalGuide; onMonth: (month: number) => void }) {
  // undefined: 아직 고르지 않음(맨 앞 특산품을 펼침) · null: 닫음 · 글자: 고른 특산품
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const openId = picked === undefined ? guide.products[0]?.id ?? null : picked;
  const product = guide.products.find((p) => p.id === openId) ?? null;
  return (
    <div className="space-y-12">
      <MonthPicker month={guide.month} onMonth={onMonth} />

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-meok">{guide.month}월의 꽃</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {bloomFirst(guide.flowers).map((flower) => (
            <FlowerCard key={flower.id} flower={flower} cards={drinksMadeWith(flower.name, guide.drinks, guide.company.name)} />
          ))}
        </ul>
      </section>

      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-bold text-meok">{guide.month}월의 제철 특산품</h2>
          <p className="text-sm text-muted">특산품을 누르면 나는 곳과 즐기는 법, 다루는 곳이 펼쳐져요.</p>
        </div>
        {guide.products.length === 0 ? (
          <p className="text-sm text-muted">소개할 특산품을 준비하고 있어요.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {guide.products.map((p) => (
              <ProductButton key={p.id} product={p} selected={p.id === openId} onPick={() => setPicked(p.id === openId ? null : p.id)} />
            ))}
          </ul>
        )}
        {product && <ProductStory product={product} month={guide.month} guide={guide} onClose={() => setPicked(null)} />}
      </section>
      <LocalNotice text={guide.notice} />
    </div>
  );
}

// 열두 달 — 둥근 도장 모양. 고른 달은 먹색으로 채웁니다.
function MonthPicker({ month, onMonth }: { month: number; onMonth: (month: number) => void }) {
  return (
    <div role="group" aria-label="달 고르기" className="flex flex-wrap gap-2">
      {MONTHS.map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={month === m}
          onClick={() => onMonth(m)}
          className={`flex h-12 w-12 flex-col items-center justify-center rounded-full border font-serif leading-none transition-colors ${
            month === m ? "border-meok bg-meok text-gold" : "border-gold/40 bg-hanji text-meok hover:border-gold"
          }`}
        >
          <span className="text-base font-bold">{m}</span>
          <span className="text-[10px]">월</span>
        </button>
      ))}
    </div>
  );
}

// 꽃 카드. 이 꽃으로 빚은 술이 찾기에 있으면 그 술을 카드 맨 아래에 꼬리표로 이어 보입니다(누르면 찾기의 그 술로).
// 찾기에는 없지만 탐라아라길 꽃술이 된 꽃(aragil)은 그 술의 이름만 작게 적습니다(구매 단추는 두지 않습니다).
function FlowerCard({ flower, cards }: { flower: LocalFlower; cards: SoolCard[] }) {
  return (
    <li className={`flex flex-col gap-2 rounded-card border border-gold/30 bg-hanji p-5 transition-opacity ${flower.in_bloom ? "" : "opacity-50"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-serif text-lg font-bold text-meok">{flower.name}</h3>
        {flower.in_bloom && <span className="rounded-pill bg-dongbaek px-2.5 py-0.5 text-xs font-semibold text-white">지금 피는 꽃</span>}
        <span className="ml-auto text-xs font-semibold text-gold">{seasonText(flower.months)}</span>
      </div>
      <p className="text-sm leading-relaxed text-muted">{flower.story}</p>
      {cards.length > 0 ? (
        <MadeWith label="빚은 술" cards={cards} />
      ) : (
        flower.aragil && (
          <p className="mt-auto border-t border-gold/30 pt-3 text-xs">
            <span className="text-gold">탐라아라길 꽃술 · </span>
            <span className="font-serif font-bold text-meok">{flower.aragil}</span>
          </p>
        )
      )}
    </li>
  );
}

// 이 꽃으로 빚은 술 꼬리표들 — 한 줄에 앞의 둘까지(같은 이름은 한 번만), 나머지는 "외 N종". 누르면 찾기의 그 술 카드로 갑니다.
function MadeWith({ label, cards, max = 2 }: { label: string; cards: SoolCard[]; max?: number }) {
  const uniq = cards.filter((c, i) => cards.findIndex((x) => x.maker.name === c.maker.name) === i);
  const shown = uniq.slice(0, max);
  return (
    <div className="mt-auto flex items-center gap-2 overflow-hidden whitespace-nowrap border-t border-gold/30 pt-3 text-xs">
      <span className="shrink-0 font-bold tracking-[0.1em] text-[#8f6d37]">{label}</span>
      {shown.map(({ maker }) => (
        <Link
          key={maker.name}
          href={soolMakerHref(maker)}
          className="min-w-0 truncate rounded-pill border border-gold/50 bg-surface px-3 py-1 font-semibold text-meok transition-colors hover:border-gold hover:bg-gold/10"
        >
          {maker.name}
        </Link>
      ))}
      {uniq.length > shown.length && (
        <Link href={soolGroupHref("")} className="shrink-0 font-semibold text-gold hover:underline">
          외 {uniq.length - shown.length}종
        </Link>
      )}
    </div>
  );
}

function ProductButton({ product, selected, onPick }: { product: LocalProduct; selected: boolean; onPick: () => void }) {
  const entry = productIcon(product.kind);
  return (
    // 제철이 아닌 것은 지우지 않고 흐리게 둡니다 — "언제 다시 오면 되는지"가 보이도록
    <li className={product.in_season || selected ? "" : "opacity-60"}>
      <button
        type="button"
        aria-expanded={selected}
        onClick={onPick}
        className={`flex h-full w-full flex-col items-start gap-2 rounded-card border p-4 text-left transition-colors ${
          selected ? "border-meok bg-meok text-hanji" : "border-gold/30 bg-surface hover:border-gold"
        }`}
      >
        <span className="flex w-full items-center gap-2">
          <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="sm" />
          {product.in_season && <span className="ml-auto rounded-pill bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">제철</span>}
        </span>
        <span className="font-serif font-bold">{product.name}</span>
        <span className={`text-xs ${selected ? "text-hanji/70" : "text-muted"}`}>
          {product.kind} · {product.area}
        </span>
        <span className={`text-xs font-semibold ${selected ? "text-gold" : "text-secondary"}`}>{seasonText(product.months)}</span>
      </button>
    </li>
  );
}

// 고른 특산품의 이야기. 위는 먹색 머리(이름 · 제철 띠), 아래는 한지 바탕에 지도 · 즐기는 법 · 다루는 곳.
function ProductStory({ product, month, guide, onClose }: { product: LocalProduct; month: number; guide: LocalGuide; onClose: () => void }) {
  // 고르면 그쪽으로 부드럽게 내려 보여 줍니다. 처음 열려 있는 것은 움직이지 않습니다.
  const ref = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [product.id]);
  const entry = productIcon(product.kind);
  const everywhere = product.regions.length === 0;
  // 이 특산품으로 만든 술은 술 하나하나가 아니라 찾기의 큰 주제(갈래)로 이어, "다루는 곳" 아래에 둡니다
  const topics = topicsOfCards(drinksMadeWith(product.name, guide.drinks, guide.company.name), guide.sool_groups);

  return (
    <article ref={ref} aria-live="polite" aria-label={`${product.name} 이야기`} className="scroll-mt-24 overflow-hidden rounded-card border border-gold/40">
      <header className="relative bg-meok px-6 py-7 text-hanji md:px-8">
        <div aria-hidden="true" className="aragil-lattice absolute inset-0 opacity-[0.06]" />
        <div className="relative flex flex-wrap items-start gap-5">
          <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="lg" />
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs font-semibold tracking-[0.3em] text-gold">
              {product.kind} · {seasonText(product.months)}
            </p>
            <h3 className="font-serif text-3xl font-bold">{product.name}</h3>
            <p className="max-w-xl font-serif leading-relaxed text-hanji/80">{product.note}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="이야기 닫기" className="rounded-full p-2 text-hanji/70 hover:bg-white/10">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <SeasonStrip months={product.months} now={month} />
      </header>

      <div className="grid gap-8 bg-hanji p-6 md:grid-cols-[1.05fr_1fr] md:p-8">
        <section aria-label="나는 곳" className="space-y-4">
          <Label>나는 곳</Label>
          <JejuMap
            highlight={everywhere ? ALL_REGIONS : product.regions}
            label={`${product.name}이(가) 나는 곳: ${everywhere ? "제주 전역" : product.regions.join(", ")}`}
          />
          <p className="flex flex-wrap items-center gap-1.5">
            <MapPin size={14} aria-hidden="true" className="text-gold" />
            {everywhere ? (
              <span className="rounded-pill bg-gold/20 px-2.5 py-0.5 text-xs font-semibold text-meok">제주 전역</span>
            ) : (
              product.regions.map((r) => (
                <span key={r} className="rounded-pill bg-gold/20 px-2.5 py-0.5 text-xs font-semibold text-meok">
                  {r}
                </span>
              ))
            )}
          </p>
        </section>

        <div className="space-y-8">
          <section aria-label="이렇게 즐겨요" className="space-y-4">
            <Label>이렇게 즐겨요</Label>
            <ol className="space-y-3">
              {product.uses.map((use, i) => (
                <li key={use.name} className="flex gap-3">
                  <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold font-serif text-sm text-gold">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-serif font-bold text-meok">{use.name}</span>
                    <span className="block text-sm leading-relaxed text-muted">{use.note}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-label="다루는 곳" className="space-y-3">
            <Label>다루는 곳</Label>
            {product.places.length === 0 && topics.length === 0 ? (
              <p className="text-sm text-muted">소개할 곳을 고르고 있어요.</p>
            ) : (
              <>
                {/* 시장 · 체험 카드는 작게 — 한 줄 제목 + 한 줄 설명 */}
                <ul className="space-y-2">
                  {product.places.map((place) => {
                    const kind = placeIcon(place.kind);
                    return (
                      <li key={place.name} className="flex items-start gap-3 rounded-2xl bg-surface px-3.5 py-3 ring-1 ring-gold/20">
                        <IconBadge icon={kind.icon} tone={kind.tone} label={kind.label} size="sm" />
                        <div className="min-w-0 space-y-0.5">
                          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-serif text-[15px] font-bold text-meok">{place.name}</span>
                            <span className={`rounded-pill px-2 py-px text-[11px] font-semibold ${kind.tone.soft} ${kind.tone.ink}`}>{place.kind}</span>
                            <span className="text-[11px] text-muted">{place.town}</span>
                          </p>
                          <p className="text-[13px] leading-snug text-muted">{place.note}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {/* 이 특산품으로 만든 술 — 술 하나하나가 아니라 큰 주제(갈래)로, 두 개씩 나란히. 누르면 찾기의 그 갈래로 */}
                {topics.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <p className="text-[11.5px] font-bold tracking-[0.16em] text-[#8f6d37]">이 특산품으로 만든 제주 술</p>
                    <ul className="grid grid-cols-2 gap-2">
                      {topics.map(({ group, count }) => {
                        const kind = drinkIcon(group.icon);
                        return (
                          <li key={group.id}>
                            <Link
                              href={soolGroupHref(group.id)}
                              className="flex h-full items-center gap-3 rounded-2xl bg-surface py-2 pl-2 pr-3 ring-1 ring-gold/25 transition-shadow hover:ring-gold"
                            >
                              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${kind.tone.soft} ${kind.tone.ink}`}>
                                <kind.icon size={22} strokeWidth={1.8} aria-hidden="true" />
                              </span>
                              <span className="min-w-0">
                                <span className="block font-serif text-sm font-bold leading-tight text-meok [word-break:keep-all]">{group.name}</span>
                                <span className="text-[11px] text-muted">{count}종</span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
      <p className="border-t border-gold/20 bg-hanji px-6 py-3 text-xs text-muted md:px-8">
        장날 · 축제 일정과 파는 물건은 철마다 바뀌어요. 가기 전에 꼭 확인하세요.
      </p>
    </article>
  );
}

// 제철 띠 — 열두 칸 가운데 제철인 달을 금빛으로. 고른 달은 밑줄로 표시합니다.
function SeasonStrip({ months, now }: { months: number[]; now: number }) {
  return (
    <ol aria-label={`제철: ${seasonText(months)}`} className="relative mt-6 grid grid-cols-12 gap-1">
      {MONTHS.map((m) => {
        const on = months.includes(m);
        return (
          <li key={m} className="space-y-1 text-center">
            <span aria-hidden="true" className={`block h-2 rounded-pill ${on ? "bg-gold" : "bg-hanji/15"}`} />
            <span
              aria-hidden="true"
              className={`block text-[10px] ${on ? "font-semibold text-gold" : "text-hanji/40"} ${m === now ? "underline underline-offset-4" : ""}`}
            >
              {m}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="flex items-center gap-3 text-xs font-semibold tracking-[0.3em] text-gold">
      {children}
      <span aria-hidden="true" className="h-px flex-1 bg-gold/30" />
    </h4>
  );
}
