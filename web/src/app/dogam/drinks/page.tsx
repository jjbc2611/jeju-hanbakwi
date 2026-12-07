"use client";

// 04 찾기 — 제주 술 도감.
// 분류 단추 아래에 제주에서 실제로 빚는 술을 사진 · 짧은 소개와 함께 카드로 늘어놓습니다(서버의 drinks[].makers).
// 술 자료는 공공데이터(전통주 제조업체 현황) · 더술닷컴에서 모았고, 카드를 누르면 그 술의 상세 페이지(새 창)로 갑니다.
// 사진은 더술닷컴(공공누리 제1유형, 출처표시)에서 가져와 사진마다 출처를 적고, 없는 술은 "이미지 준비 중" 그림을 씁니다.
// "전체"일 때는 분류마다의 그림 바로가기를, 분류를 고르면 그 분류의 짧은 소개(맛 · 곁들임)를 위에 보여 줍니다.
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ChapterHead, FlowerSeal, IconBadge, LocalNotice } from "@/components/local/LocalParts";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { drinkKinds, flowerSealTone, kindLabel, photoCredit, soolCards, soolLink, type SoolCard } from "@/lib/aragil";
import { drinkIcon } from "@/lib/localIcons";
import type { Brewery, LocalDrink, LocalGuide } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

export default function DrinksPage() {
  const guide = useLocalGuide();
  return (
    <div className="mx-auto max-w-6xl space-y-8 md:space-y-10 px-4 py-10 md:py-14">
      <ChapterHead as="h1" mark="04" title="찾기 · 제주 술 도감" line="섬의 곡식과 열매가 술이 되기까지" />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Drinks guide={guide.data} />}
    </div>
  );
}

function Drinks({ guide }: { guide: LocalGuide }) {
  const [kind, setKind] = useState("");
  // 술 카드가 하나도 없는 분류(예: 수제 맥주)는 단추를 만들지 않습니다
  const kinds = drinkKinds(guide.drinks).filter((k) => soolCards(guide.drinks, k).length > 0);
  const cards = soolCards(guide.drinks, kind);
  const chosen = kind ? guide.drinks.find((d) => d.kind === kind) : undefined;
  // 메뉴 이름은 주종이 아니라 제주 술의 갈래 이름(오메기술 · 고소리술 …)으로 보여 줍니다
  const label = (k: string) => kindLabel(guide.drinks, k);
  return (
    <div className="space-y-8">
      <LocalNotice text={guide.notice} />
      <div role="group" aria-label="술 분류" className="flex flex-wrap gap-2">
        {["", ...kinds].map((k) => (
          <button
            key={k || "all"}
            type="button"
            aria-pressed={kind === k}
            onClick={() => setKind(k)}
            className={`inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-sm font-semibold transition-colors ${
              kind === k ? "border-meok bg-meok text-hanji" : "border-gold/40 bg-hanji text-meok hover:border-gold"
            }`}
          >
            {k ? label(k) : "전체"}
            <span className={kind === k ? "text-gold" : "text-muted"}>{soolCards(guide.drinks, k).length}</span>
          </button>
        ))}
      </div>

      {chosen ? <KindIntro drink={chosen} /> : <KindShortcuts drinks={guide.drinks} kinds={kinds} onPick={setKind} />}

      {cards.length === 0 ? (
        <Empty title="이 분류의 술이 아직 없어요" />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map((card) => (
            <SoolItem key={`${card.drink.id}-${card.maker.brewery}-${card.maker.name}`} card={card} breweries={guide.breweries} />
          ))}
          <ComingSoon />
        </ul>
      )}
      <p className="text-xs text-muted">
        술 사진 출처: <a href="https://thesool.com" target="_blank" rel="noopener noreferrer" className="underline">더술닷컴(thesool.com)</a> · 공공누리 제1유형(출처표시) 조건에 따라 씁니다.
      </p>
    </div>
  );
}

// "전체"일 때 분류마다의 그림 바로가기 — 그림을 누르면 그 분류만 봅니다.
function KindShortcuts({ drinks, kinds, onPick }: { drinks: LocalDrink[]; kinds: string[]; onPick: (kind: string) => void }) {
  return (
    <nav aria-label="분류 바로가기" className="rounded-card border border-gold/30 bg-hanji px-3 py-5">
      <ul className="grid grid-cols-4 gap-y-4 sm:grid-cols-8">
        {kinds.map((k) => {
          const entry = drinkIcon(drinks.find((d) => d.kind === k)!.icon);
          return (
            <li key={k}>
              <button type="button" onClick={() => onPick(k)} className="group flex w-full flex-col items-center gap-1.5 text-center">
                <span className="transition-transform group-hover:-translate-y-0.5">
                  <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="lg" />
                </span>
                <span className="text-xs font-semibold leading-tight text-meok [word-break:keep-all]">{kindLabel(drinks, k)}</span>
                <span className="text-[11px] text-muted">{soolCards(drinks, k).length}종</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// 고른 분류의 짧은 소개 — 분류 그림 · 이름 · 이야기와 맛 · 곁들임.
function KindIntro({ drink }: { drink: LocalDrink }) {
  const entry = drinkIcon(drink.icon);
  return (
    <section aria-label={`${drink.name} 소개`} className="flex flex-col gap-4 rounded-card border border-gold/30 bg-hanji p-5 sm:flex-row sm:items-center">
      <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="lg" />
      <div className="flex-1 space-y-1.5">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-serif text-lg font-bold text-meok">{drink.name}</span>
          <span className="rounded-pill bg-white px-2 py-0.5 text-xs text-muted ring-1 ring-line">{drink.strength}</span>
        </p>
        <p className="text-sm leading-relaxed text-meok/85">{drink.story}</p>
        <p className="text-xs text-muted">
          <span className="font-serif font-semibold text-gold">맛</span> {drink.taste}
          {drink.pairing.length > 0 && (
            <>
              <span className="mx-2 text-gold/50">·</span>
              <span className="font-serif font-semibold text-gold">곁들임</span> {drink.pairing.join(" · ")}
            </>
          )}
        </p>
      </div>
    </section>
  );
}

// 술 카드 한 장 — 사진(없으면 분류 그림과 "이미지 준비 중") · 분류 알약 · 이름 · 양조장과 도수 · 짧은 소개.
// 카드 전체가 상세 페이지 링크입니다. 바깥 사이트는 새 창으로, 우리 사이트 안(탐라아라길 소개)은 그대로 엽니다.
function SoolItem({ card, breweries }: { card: SoolCard; breweries: Brewery[] }) {
  const { maker, drink } = card;
  const entry = drinkIcon(drink.icon);
  const Icon = entry.icon;
  // 꽃술은 메인 화면과 같은 꽃술 도장을 그 술의 꽃 색(동백 붉은빛 · 유채 노란빛 · 메밀 흰빛)으로 씁니다
  const seal = drink.icon === "flower" ? flowerSealTone(maker.name) : null;
  const link = soolLink(maker, breweries);
  // 사진 주소가 끊기면 "이미지 준비 중"으로 바꿉니다
  const [broken, setBroken] = useState(false);
  const photo = maker.image && !broken ? maker.image : "";
  const credit = photoCredit(photo);
  const inside = link.href.startsWith("/");
  const cardClass =
    "group flex h-full flex-col overflow-hidden rounded-card border border-gold/30 bg-surface transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-md";
  const body = (
    <>
        <span className={`relative block aspect-[4/3] overflow-hidden ${photo ? "bg-white" : "bg-hanji"}`}>
          {photo ? (
            <img
              src={photo}
              alt={`${maker.name} 사진`}
              loading="lazy"
              onError={() => setBroken(true)}
              className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="absolute inset-3 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gold/50">
              {seal ? (
                <span className="transition-transform duration-300 group-hover:scale-105">
                  <FlowerSeal tone={seal} size={60} />
                </span>
              ) : (
                <span className={`flex h-16 w-16 items-center justify-center rounded-full ${entry.tone.soft} ${entry.tone.ink} ring-1 ring-line/60 transition-transform duration-300 group-hover:scale-105`}>
                  <Icon size={38} strokeWidth={1.4} aria-hidden="true" />
                </span>
              )}
              <span className="font-serif text-xs tracking-widest text-gold">이미지 준비 중</span>
            </span>
          )}
          <span className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-pill bg-white/90 py-0.5 pl-1 pr-2.5 text-xs font-semibold shadow-sm ${entry.tone.ink}`}>
            <span className={`flex h-5 w-5 items-center justify-center rounded-full ${entry.tone.soft}`}>
              <Icon size={12} strokeWidth={2} aria-hidden="true" />
            </span>
            {drink.kind}
          </span>
          {credit && <span className="absolute bottom-2 right-2 rounded bg-meok/60 px-1.5 py-0.5 text-[10px] text-hanji">사진 · {credit}</span>}
        </span>
        <span className="flex flex-1 flex-col gap-2 p-4">
          <span className="block font-serif text-lg font-bold leading-snug text-meok">{maker.name}</span>
          <span className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-muted">{maker.brewery}</span>
            {maker.strength && <span className="rounded-pill bg-sand px-2 py-0.5 text-muted ring-1 ring-line">{maker.strength}</span>}
          </span>
          <span className="block text-sm leading-relaxed text-meok/80 [word-break:keep-all]">{maker.note}</span>
          <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-semibold text-gold group-hover:underline">
            {link.label}
            <ArrowUpRight size={14} aria-hidden="true" />
            {!inside && <span className="sr-only">(새 창)</span>}
          </span>
        </span>
    </>
  );
  return (
    <li>
      {inside ? (
        <Link href={link.href} className={cardClass}>
          {body}
        </Link>
      ) : (
        <a href={link.href} target="_blank" rel="noopener noreferrer" className={cardClass}>
          {body}
        </a>
      )}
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
