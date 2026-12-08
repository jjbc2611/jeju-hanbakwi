"use client";

// 04 찾기 — 제주 술 도감.
// 분류 단추 아래에 제주에서 실제로 빚는 술을 사진 · 짧은 소개와 함께 카드로 늘어놓습니다(서버의 drinks[].makers).
// 탐라아라길의 술을 맨 앞에 두고, 카드는 12장씩 쪽으로 나눠 넘겨 봅니다.
// 술 자료는 공공데이터(전통주 제조업체 현황) · 더술닷컴에서 모았고, 카드를 누르면 그 술의 상세 페이지(새 창)로 갑니다.
// 사진은 더술닷컴(공공누리 제1유형, 출처표시)에서 가져와 사진마다 출처를 적고, 없는 술은 "이미지 준비 중" 그림을 씁니다.
// 분류는 누구나 아는 술 갈래(제주 막걸리 · 소주 · 맥주 …) 하나로 나눕니다(서버의 sool_groups).
// "전체"일 때는 분류마다의 그림 바로가기를, 분류를 고르면 그 분류의 짧은 소개를 위에 보여 줍니다.
// 주소에 ?group=<id> 가 있으면 그 분류를 고른 채로 엽니다(홈 · 경험하기 · 나의 제주술 등이 이 주소로 잇습니다).
// 거기에 &maker=<술 이름> 도 있으면(제주알기의 꽃 · 특산품 술) 그 술이 있는 쪽을 열고, 그 카드를 금빛 테로 눈에 띄게 합니다.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ChapterHead, FlowerSeal, IconBadge, LocalNotice } from "@/components/local/LocalParts";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { filledGroups, flowerSealTone, pageOf, pageOfMaker, photoCredit, SOOL_PAGE_SIZE, soolCards, soolLink, type SoolCard } from "@/lib/aragil";
import { drinkIcon } from "@/lib/localIcons";
import type { Brewery, LocalGuide, SoolGroup } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

/** 주소의 ?group= 이 메뉴에 있는 갈래면 그 id, 아니면 ""(전체). */
function startGroup(groups: SoolGroup[]): string {
  if (typeof window === "undefined") return "";
  const id = new URLSearchParams(window.location.search).get("group") ?? "";
  return groups.some((g) => g.id === id) ? id : "";
}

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

/** 주소의 &maker= 술 이름. 없으면 "". */
function startMaker(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("maker") ?? "";
}

function Drinks({ guide }: { guide: LocalGuide }) {
  // 다른 메뉴에서 "?group=soju" 로 들어오면 그 갈래를 고른 채로 엽니다(자료를 받은 뒤 그리므로 브라우저에서만 읽힘)
  const [group, setGroup] = useState(() => startGroup(guide.sool_groups));
  // 가리킨 술이 있는 쪽을 처음부터 엽니다(분류 안에서 12장씩 나눈 쪽)
  const [hot] = useState(startMaker);
  const [page, setPage] = useState(() =>
    pageOfMaker(soolCards(guide.drinks, startGroup(guide.sool_groups), guide.company.name), startMaker()),
  );
  const listTop = useRef<HTMLDivElement>(null);
  // 술 카드가 하나도 없는 분류는 단추를 만들지 않습니다
  const groups = filledGroups(guide.sool_groups, guide.drinks);
  // 우리 회사(탐라아라길)의 술을 맨 앞에 두고, 한 번에 다 늘어놓지 않고 12장씩 쪽으로 나눕니다
  const cards = soolCards(guide.drinks, group, guide.company.name);
  const shown = pageOf(cards, page);
  const count = (id: string) => soolCards(guide.drinks, id).length;
  const pick = (id: string) => {
    setGroup(id);
    setPage(1);
  };
  // 쪽을 넘기면 카드 목록 맨 위로 올라가 새 쪽을 처음부터 보게 합니다
  const turn = (to: number) => {
    setPage(to);
    listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const chosen = groups.find((g) => g.id === group);
  const find = (id: string) => guide.sool_groups.find((g) => g.id === id);
  return (
    <div className="space-y-6">
      <LocalNotice text={guide.notice} />
      <div role="group" aria-label="술 분류" className="flex flex-wrap gap-2">
        {[{ id: "", name: "전체" }, ...groups].map((g) => (
          <button
            key={g.id || "all"}
            type="button"
            aria-pressed={group === g.id}
            onClick={() => pick(g.id)}
            className={`inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-sm font-semibold transition-colors ${
              group === g.id ? "border-meok bg-meok text-hanji" : "border-gold/40 bg-hanji text-meok hover:border-gold"
            }`}
          >
            {g.name}
            <span className={group === g.id ? "text-gold" : "text-muted"}>{count(g.id)}</span>
          </button>
        ))}
      </div>

      {chosen ? <GroupIntro group={chosen} count={count(chosen.id)} /> : <GroupShortcuts groups={groups} count={count} onPick={pick} />}

      {cards.length === 0 ? (
        <Empty title="이 분류의 술이 아직 없어요" />
      ) : (
        <div ref={listTop} className="scroll-mt-24 space-y-6">
          <p className="text-sm text-muted">
            <span className="font-semibold text-meok">{cards.length}종</span> 가운데 {(shown.page - 1) * SOOL_PAGE_SIZE + 1}–
            {(shown.page - 1) * SOOL_PAGE_SIZE + shown.items.length}번째
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shown.items.map((card) => (
              <SoolItem
                key={`${card.drink.id}-${card.maker.brewery}-${card.maker.name}`}
                card={card}
                group={find(card.maker.type)}
                ours={card.maker.brewery === guide.company.name}
                hot={!!hot && card.maker.name === hot}
                breweries={guide.breweries}
              />
            ))}
            {shown.page === shown.pages && <ComingSoon />}
          </ul>
          {shown.pages > 1 && <Pager page={shown.page} pages={shown.pages} onTurn={turn} />}
        </div>
      )}
      <p className="text-xs text-muted">
        술 사진 출처: <a href="https://thesool.com" target="_blank" rel="noopener noreferrer" className="underline">더술닷컴(thesool.com)</a> · 공공누리 제1유형(출처표시) 조건에 따라 씁니다.
      </p>
    </div>
  );
}

// 쪽 넘기기 — 이전 · 쪽 번호 · 다음. 지금 쪽은 먹색으로 채우고, 처음 · 끝 쪽에서는 이전 · 다음을 끕니다.
function Pager({ page, pages, onTurn }: { page: number; pages: number; onTurn: (page: number) => void }) {
  const edge = "inline-flex h-10 items-center gap-1 rounded-pill border border-gold/40 bg-hanji px-3 text-sm font-semibold text-meok transition-colors hover:border-gold disabled:pointer-events-none disabled:opacity-40";
  return (
    <nav aria-label="술 목록 쪽" className="flex items-center justify-center gap-2">
      <button type="button" onClick={() => onTurn(page - 1)} disabled={page === 1} className={edge}>
        <ChevronLeft size={16} aria-hidden="true" />
        이전
      </button>
      <ol className="flex items-center gap-1.5">
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            <button
              type="button"
              onClick={() => onTurn(n)}
              aria-current={n === page ? "page" : undefined}
              aria-label={`${n}쪽`}
              className={`h-10 w-10 rounded-full text-sm font-semibold transition-colors ${
                n === page ? "bg-meok text-hanji" : "text-meok hover:bg-gold/15"
              }`}
            >
              {n}
            </button>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => onTurn(page + 1)} disabled={page === pages} className={edge}>
        다음
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}

// "전체"일 때 분류마다의 그림 바로가기 — 그림을 누르면 그 분류만 봅니다.
function GroupShortcuts({ groups, count, onPick }: { groups: SoolGroup[]; count: (id: string) => number; onPick: (id: string) => void }) {
  return (
    <nav aria-label="분류 바로가기" className="rounded-card border border-gold/30 bg-hanji px-2 py-4">
      {/* 자리를 덜 차지하게 한 줄로만 놓습니다. 좁은 화면에서는 옆으로 밀어 봅니다 */}
      <ul className="flex snap-x overflow-x-auto [scrollbar-width:none]">
        {groups.map((g) => {
          const entry = drinkIcon(g.icon);
          return (
            <li key={g.id} className="min-w-[5.5rem] flex-1 snap-start">
              <button type="button" onClick={() => onPick(g.id)} className="group flex w-full flex-col items-center gap-1.5 px-1 text-center">
                <span className="transition-transform group-hover:-translate-y-0.5">
                  <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} />
                </span>
                <span className="text-xs font-semibold leading-tight text-meok [word-break:keep-all]">{g.name}</span>
                <span className="text-[11px] text-muted">{count(g.id)}종</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// 고른 분류의 짧은 소개 — 분류 그림 · 이름 · 몇 종 · 한 줄 설명.
function GroupIntro({ group, count }: { group: SoolGroup; count: number }) {
  const entry = drinkIcon(group.icon);
  return (
    <section aria-label={`${group.name} 소개`} className="flex flex-col gap-4 rounded-card border border-gold/30 bg-hanji p-5 sm:flex-row sm:items-center">
      <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="lg" />
      <div className="flex-1 space-y-1.5">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-serif text-lg font-bold text-meok">{group.name}</span>
          <span className="rounded-pill bg-white px-2 py-0.5 text-xs text-muted ring-1 ring-line">{count}종</span>
        </p>
        <p className="text-sm leading-relaxed text-meok/85">{group.note}</p>
      </div>
    </section>
  );
}

// 술 카드 한 장 — 사진(없으면 분류 그림과 "이미지 준비 중") · 분류 알약 · 이름 · 양조장 · 도수 · 짧은 소개.
// 카드 전체가 상세 페이지 링크입니다. 바깥 사이트는 새 창으로, 우리 사이트 안(탐라아라길 소개)은 그대로 엽니다.
function SoolItem({ card, group, ours, hot, breweries }: { card: SoolCard; group?: SoolGroup; ours: boolean; hot: boolean; breweries: Brewery[] }) {
  const { maker } = card;
  const entry = drinkIcon(group?.icon ?? "");
  const Icon = entry.icon;
  // 꽃술은 메인 화면과 같은 꽃술 도장을 그 술의 꽃 색(동백 붉은빛 · 유채 노란빛 · 메밀 흰빛)으로 씁니다
  // (메밀이슬처럼 이름에 꽃 이름이 든 다른 양조장 술은 빼려고 우리 술에서만 찾습니다)
  const seal = ours ? flowerSealTone(maker.name) : null;
  const link = soolLink(maker, breweries);
  // 사진 주소가 끊기면 "이미지 준비 중"으로 바꿉니다
  const [broken, setBroken] = useState(false);
  const photo = maker.image && !broken ? maker.image : "";
  const credit = photoCredit(photo);
  const inside = link.href.startsWith("/");
  // 다른 화면에서 이 술을 가리키며 왔으면 가운데로 내려 보이고 금빛 테를 두릅니다
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (hot) ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [hot]);
  const cardClass = `group flex h-full flex-col overflow-hidden rounded-card border bg-surface transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-md ${
    hot ? "border-gold shadow-lg ring-2 ring-gold" : "border-gold/30"
  }`;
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
            {group?.name}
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
    <li ref={ref}>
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
