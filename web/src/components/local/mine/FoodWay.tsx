"use client";

// 나의 제주술 · 음식으로 찾기 — 제주 향토 음식과 어울리는 제주 술.
// 카드를 밑으로 늘어놓지 않고 한 상자 안에서 고릅니다: 왼쪽(좁은 화면은 위)은 술로 거르기 · 음식 분류 · 음식 그림 단추,
// 음식은 길게 늘어놓지 않고 번호 섹션(01 해산물 · 02 고기 · 03 떡 · 가벼운 안주)으로 하나씩 보고, 섹션 안에서 향토 음식 아래에 대중 음식을 나눠 둡니다.
// 오른쪽(좁은 화면은 아래)은 고른 짝의 설명과 "사러 가기" — 음식은 도감 안의 음식점, 술은 찾기 바로가기 카드로 잇습니다.
// 묶기 · 거르기 계산은 lib/pairing.ts(순수 함수), 짝 자료는 서버(pairings)에서 옵니다. 지금 짝은 예시라 pairing_notice 를 늘 보여 줍니다.
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { IconBadge, SoolFindCard } from "@/components/local/LocalParts";
import { TablePlaces } from "@/components/local/TablePlaces";
import { DOGAM_PAGES } from "@/lib/brand";
import { drinkIcon, foodIcon, type IconTone } from "@/lib/localIcons";
import { FOOD_GROUPS, buyLinks, drinkGroupId, foodSections, keepPickedInGroup, pairingGroups, sameDrinkFoods, sectionOf, splitPopular, type BuyLink } from "@/lib/pairing";
import type { LocalGuide, LocalPairing } from "@/lib/types";

const PAGE = Object.fromEntries(DOGAM_PAGES.map((p) => [p.href.split("/").pop(), p.href]));
// 음식점은 즐기기에서 이 화면 아래("곁들이는 곳")로 옮겨 왔으므로 같은 화면의 그 자리로 잇습니다
const LINKS = buyLinks({ table: `${PAGE.mine}?way=food#food-places` });
const LINK_ICONS: Record<BuyLink["icon"], LucideIcon> = { table: UtensilsCrossed };
// 대중 음식 그림은 한지 위의 옅은 금빛 — 향토 음식(무리 색)과 나뉘되 화면의 금빛 선과 같은 결로 튀지 않게 둡니다
const POPULAR_TONE: IconTone = { soft: "bg-gold/15", ink: "text-bam", solid: "bg-gold" };

export function FoodWay({ guide }: { guide: LocalGuide }) {
  const pairings = guide.pairings ?? [];
  const [drink, setDrink] = useState("");
  const [group, setGroup] = useState("");
  const [pickedId, setPickedId] = useState(pairings[0]?.id ?? "");
  // 아래 "곁들이는 곳"의 술 — 처음에는 고른 짝의 술, 음식을 바꾸면 다시 그 짝의 술로 돌아갑니다
  const [placeDrink, setPlaceDrink] = useState<string | null>(null);

  if (pairings.length === 0) {
    return <p className="text-sm text-muted">소개할 짝을 준비하고 있어요.</p>;
  }
  const picked = pairings.find((p) => p.id === pickedId) ?? pairings[0];
  // 술로 거르기는 찾기 메뉴와 같은 갈래로(오메기술 → 제주 약주 · 청주 …). drink 에는 갈래 id 를 담습니다
  const drinks = pairingGroups(pairings, guide.drinks, guide.sool_groups);
  const sections = foodSections(pairings);
  // 고른 섹션이 없으면 고른 짝이 든 섹션을 엽니다
  const section = sections.find((t) => t.id === (group || sectionOf(picked))) ?? sections[0];
  const split = splitPopular(section?.items ?? []);
  const chooseDrink = (group: string) => {
    const next = keepPickedInGroup(pairings, pickedId, group, guide.drinks);
    setDrink(group);
    setPickedId(next);
    // 술을 바꿔 고른 음식이 다른 섹션으로 옮겨 가면 그 섹션을 따라 엽니다
    setGroup("");
    setPlaceDrink(null);
  };
  const row = (items: LocalPairing[]) => (
    <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-6 md:px-0">
      {items.map((p) => (
        <li key={p.id} className="shrink-0">
          <FoodButton pairing={p} on={p.id === picked.id} dim={!!drink && drinkGroupId(p.drink, guide.drinks) !== drink} tone={drinkTone(guide, p.drink)} onClick={() => pickFood(p.id)} />
        </li>
      ))}
    </ul>
  );
  const pickFood = (id: string) => {
    setPickedId(id);
    setPlaceDrink(null);
  };

  return (
    <div className="space-y-6">
      {guide.pairing_notice && (
        <p role="note" className="rounded-card border border-dashed border-gold/70 bg-gold/10 px-4 py-3 text-sm text-bam">
          <span className="font-semibold text-dongbaek">예시 자료</span> · {guide.pairing_notice}
        </p>
      )}

      <section className="grid overflow-hidden rounded-card border border-gold/50 bg-surface md:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0 space-y-5 border-b border-gold/30 p-4 md:border-b-0 md:border-r md:p-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.3em] text-gold">술로 거르기</p>
            <div role="group" aria-label="술로 거르기" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
              <FilterPill on={drink === ""} onClick={() => chooseDrink("")} label="모든 술" count={pairings.length} />
              {drinks.map((d) => (
                <FilterPill key={d.id} on={drink === d.id} onClick={() => chooseDrink(d.id)} label={d.name} count={d.count} icon={drinkIcon(d.icon).icon} />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-[0.3em] text-gold">음식 고르기</p>
            {/* 길게 늘어놓지 않고 번호 섹션 하나씩 — 01 해산물 · 02 고기 · 03 떡 · 가벼운 안주 */}
            <div role="tablist" aria-label="음식 섹션" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:px-0">
              {sections.map((t) => {
                const on = section?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setGroup(t.id)}
                    className={`flex shrink-0 flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors ${
                      on ? "border-meok bg-meok text-hanji" : "border-gold/30 bg-hanji text-meok hover:border-gold"
                    }`}
                  >
                    <span className={`font-serif text-xs font-bold ${on ? "text-gold-light" : "text-gold"}`}>{t.no}</span>
                    <span className="whitespace-nowrap text-sm font-semibold">
                      {t.label} <span className={`text-xs font-normal ${on ? "text-hanji/60" : "text-muted"}`}>{t.items.length}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {section && (
              // 섹션 안: 제주 향토 음식 한 줄, 그 아래 점선으로 나눠 대중 음식 한 줄
              <div role="tabpanel" className="space-y-3 pt-1">
                {[
                  { title: "제주 향토 음식", items: split.local },
                  { title: "대중 음식", items: split.popular },
                ]
                  .filter((b) => b.items.length > 0)
                  .map((b) => (
                    <div key={b.title} className="space-y-2">
                      <p className="flex items-center gap-2 text-xs font-semibold text-muted after:flex-1 after:border-t after:border-dashed after:border-gold/30">
                        {b.title} <span className="font-normal text-gold">{b.items.length}</span>
                      </p>
                      {row(b.items)}
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        <Detail guide={guide} pairings={pairings} picked={picked} />
      </section>

      {/* 고른 짝에서 이어지는 "곁들이는 곳"(06 즐기기의 음식점). 금빛 세로줄로 위 상자와 잇습니다 */}
      <section aria-labelledby="food-places" className="space-y-5">
        <div className="flex flex-col items-center gap-2" aria-hidden="true">
          <span className="h-10 w-px bg-gradient-to-b from-gold/0 via-gold to-gold" />
          <span className="h-2 w-2 rotate-45 bg-gold" />
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gold/40 pb-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-[0.3em] text-gold">곁들이는 곳</p>
            <h2 id="food-places" className="font-serif text-2xl font-bold text-meok">
              {picked.food} <span className="font-normal text-gold">×</span> {picked.drink}, 어디서 맛볼까요?
            </h2>
          </div>
          <Link href={PAGE.table} className="inline-flex items-center gap-1 text-sm font-semibold text-meok hover:underline">
            즐기기 · 축제와 프로모션
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <TablePlaces guide={guide} food={picked.food} drink={placeDrink ?? picked.drink} onDrink={setPlaceDrink} />
      </section>
    </div>
  );
}

function FilterPill({ on, onClick, label, count, icon: Icon }: { on: boolean; onClick: () => void; label: string; count: number; icon?: LucideIcon }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-pill border px-4 py-2 text-sm font-semibold transition-colors ${
        on ? "border-meok bg-meok text-hanji" : "border-gold/40 bg-hanji text-meok hover:border-gold"
      }`}
    >
      {Icon && <Icon size={16} aria-hidden="true" />}
      {label}
      <span className="text-xs font-normal text-gold">{count}</span>
    </button>
  );
}

/** 술 그림의 진한 색(solid) — 음식 단추 귀퉁이 점으로 "어느 술과 짝인지"를 알려 줍니다. */
function drinkTone(guide: LocalGuide, name: string): string {
  const drink = guide.drinks.find((d) => d.name === name);
  return drinkIcon(drink?.icon ?? "").tone.solid;
}

function FoodButton({ pairing, on, dim, tone, onClick }: { pairing: LocalPairing; on: boolean; dim: boolean; tone: string; onClick: () => void }) {
  const found = foodIcon(pairing.motif, pairing.food_group);
  const entry = pairing.popular ? { ...found, tone: POPULAR_TONE } : found;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`relative flex w-[76px] flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-center text-xs transition md:w-full ${
        on ? "bg-meok text-hanji" : "text-meok hover:bg-gold/10"
      } ${dim ? "opacity-30" : ""}`}
    >
      <span className={on ? "rounded-full ring-2 ring-gold" : ""}>
        <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="md" />
      </span>
      <span aria-hidden="true" className={`absolute right-3 top-2 h-2.5 w-2.5 rounded-full border-2 border-surface ${tone}`} />
      <span className="leading-tight">{pairing.food}</span>
    </button>
  );
}

function Detail({ guide, pairings, picked }: { guide: LocalGuide; pairings: LocalPairing[]; picked: LocalPairing }) {
  const found = foodIcon(picked.motif, picked.food_group);
  const food = picked.popular ? { ...found, tone: POPULAR_TONE } : found;
  const drinkInfo = guide.drinks.find((d) => d.name === picked.drink);
  const drink = drinkIcon(drinkInfo?.icon ?? "");
  const others = sameDrinkFoods(pairings, picked);
  return (
    <div aria-live="polite" className="flex flex-col gap-4 bg-gradient-to-b from-surface to-hanji p-5 md:p-7">
      <div className="flex items-center justify-center gap-3 border-b border-gold/25 pb-4">
        <IconBadge icon={food.icon} tone={food.tone} label={food.label} size="lg" />
        <span aria-hidden="true" className="font-serif text-2xl text-gold">
          ×
        </span>
        <IconBadge icon={drink.icon} tone={drink.tone} label={drink.label} size="lg" />
      </div>
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold text-meok">
          {picked.food} <span className="font-normal text-gold">×</span> {picked.drink}
        </h2>
        <p className="mt-1 text-xs text-muted">
          {FOOD_GROUPS.find((g) => g.id === picked.food_group)?.label ?? picked.food_group} · {picked.season}
          {drinkInfo && ` · ${drinkInfo.kind}`}
        </p>
      </div>
      <p className="text-sm leading-relaxed text-ink">{picked.reason}</p>
      {picked.source && <p className="-mt-2 text-[11px] text-muted">출처 · {picked.source}</p>}
      <ul className="flex flex-wrap gap-1.5" aria-label="맛 꼬리표">
        {picked.tags.map((t) => (
          <li key={t} className="rounded-pill bg-bada/10 px-2.5 py-0.5 text-xs text-bada">
            #{t}
          </li>
        ))}
      </ul>
      {others.length > 0 && (
        <div className="space-y-1.5 border-t border-gold/25 pt-3">
          <p className="text-xs font-semibold tracking-[0.15em] text-gold">같은 술({picked.drink})에 어울리는 음식</p>
          <p className="flex flex-wrap gap-1.5">
            {others.map((name) => (
              <span key={name} className="rounded-pill border border-gold/40 px-2.5 py-0.5 text-xs text-meok">
                {name}
              </span>
            ))}
          </p>
        </div>
      )}

      <div className="mt-auto space-y-4 border-t border-gold/40 pt-4">
        <LinkGroup title="음식 사러 가기" links={LINKS.food} tone={food.tone} note={`아래 지도에서 ${picked.food} 맛볼 곳 찾기`} />
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-[0.15em] text-gold">술 사러 가기</p>
          {/* 술은 링크 목록 대신 찾기의 그 갈래 카드 — 도감의 술 종류에서 바로 고릅니다 */}
          <SoolFindCard name={picked.drink} kicker="찾기 · 술 사러 가기" drinks={guide.drinks} groups={guide.sool_groups} />
        </div>
        <p className="text-[11px] text-muted">도감 안의 음식점 · 찾기 화면으로 이어집니다. 술은 만 19세부터 살 수 있습니다.</p>
      </div>
    </div>
  );
}

// 술 사러 가기(찾기 카드)와 같은 크기 · 모양의 카드로 둬서 두 칸이 나란히 정돈돼 보이게 합니다. 카드 전체가 링크입니다.
function LinkGroup({ title, links, tone, note }: { title: string; links: BuyLink[]; tone: { soft: string; ink: string }; note: string }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold tracking-[0.15em] text-gold">{title}</p>
      <ul className="space-y-1.5">
        {links.map((l) => {
          const Icon = LINK_ICONS[l.icon];
          return (
            <li key={l.label}>
              <Link
                href={l.href}
                className="group flex flex-col gap-3 rounded-xl border border-gold/35 bg-surface px-3.5 py-3 text-meok transition-colors hover:border-gold hover:bg-hanji/40 sm:flex-row sm:items-center"
              >
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tone.soft} ${tone.ink}`}>
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold tracking-[0.2em] text-gold">즐기기 · 곁들이는 곳</span>
                    <span className="block font-serif text-base font-bold leading-snug">{l.label}</span>
                    <span className="mt-1 block truncate text-[11px] text-muted">{note}</span>
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0 items-center justify-center gap-1 self-start rounded-pill bg-meok px-4 py-2 text-xs font-bold text-hanji transition-colors group-hover:bg-gold group-hover:text-meok sm:self-center"
                >
                  음식점 보기
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
