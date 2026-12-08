"use client";

// 06 즐기기 · 제주 전통주 구매처 & 프로모션 — 갈래 단추(전체 · 구매처 · 프로모션) + 술 단추 → 그림 지도 → 시 별 작은 카드.
// 카드는 한 줄 요약만 작게 보이고, 누르면(지도 표시도 같음) 맨 아래 "자세히" 칸에 큰 사진 자리와 더 큰 글씨의 설명이 펼쳐집니다.
// 구매처는 금빛 상점 그림, 프로모션을 하는 음식점은 동백빛 수저 그림 — 지도 표시 · 카드 · 자세히 칸이 모두 같은 그림입니다.
// 실제 사진이 없으면 "이미지 준비중"(ImagePending). 지금 자료는 모두 예시라 이름에 "(예시)"가 붙어 있습니다.
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Clock, Gift, ShoppingBag, Store, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { ImagePending } from "@/components/local/enjoy/ImagePending";
import { JejuMap, type MapPoint } from "@/components/local/JejuMap";
import { DrinkTagLink } from "@/components/local/LocalParts";
import { drinkIcon } from "@/lib/localIcons";
import { isShop, kindCounts, kindFits, promoDrinkNames, promoFits, promosByCity, type PlaceKind } from "@/lib/enjoy";
import type { EnjoyPromotion, LocalDrink, LocalGuide, SoolGroup } from "@/lib/types";

// 갈래마다 그림 · 색 — 구매처는 금빛, 프로모션은 동백빛
const KIND = {
  shop: { icon: Store, label: "구매처", dot: "bg-gold", ink: "text-gold", line: "border-gold", offerIcon: ShoppingBag },
  promo: { icon: UtensilsCrossed, label: "프로모션", dot: "bg-dongbaek", ink: "text-dongbaek", line: "border-dongbaek", offerIcon: Gift },
} as const;
const kindOf = (p: EnjoyPromotion) => KIND[isShop(p) ? "shop" : "promo"];
// 이름 · 기간 뒤의 "(예시)" 는 꼬리표("예시")로 따로 보이므로 글에서는 뗍니다
const plain = (text: string) => text.replace(" (예시)", "");

export function Promotions({ guide, promotions }: { guide: LocalGuide; promotions: EnjoyPromotion[] }) {
  const [drink, setDrink] = useState("");
  const [kind, setKind] = useState<PlaceKind>("");
  const [picked, setPicked] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const fits = (p: EnjoyPromotion) => promoFits(p, drink) && kindFits(p, kind);
  const points: MapPoint[] = useMemo(
    () => promotions.map((p) => ({ id: p.id, name: p.name, lat: p.lat, lng: p.lng, kind: isShop(p) ? "shop" : "promo" })),
    [promotions],
  );
  const chosen = promotions.find((p) => p.id === picked) ?? null;
  const pick = (id: string) => setPicked(id === picked ? null : id);
  const counts = kindCounts(promotions);
  const drinkNames = promoDrinkNames(
    guide.drinks.map((d) => d.name),
    promotions,
  );

  // 고르면 맨 아래 자세히 칸이 보이게 부드럽게 내려갑니다
  useEffect(() => {
    if (picked) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [picked]);

  const kinds: { key: PlaceKind; label: string; count: number; icon?: LucideIcon }[] = [
    { key: "", label: "전체", count: counts.all },
    { key: "shop", label: "구매처", count: counts.shop, icon: Store },
    { key: "promo", label: "프로모션", count: counts.promo, icon: UtensilsCrossed },
  ];

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div role="group" aria-label="갈래로 고르기" className="flex flex-wrap items-center gap-2">
          {kinds.map(({ key, label, count, icon: Icon }) => {
            const on = kind === key;
            return (
              <button
                key={key || "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setKind(key)}
                className={`inline-flex items-center gap-1.5 rounded-pill border px-4 py-2 text-sm font-bold transition-colors ${
                  on ? "border-meok bg-meok text-hanji" : "border-gold/40 bg-hanji text-meok hover:border-gold"
                }`}
              >
                {Icon && <Icon size={15} aria-hidden="true" className={on ? "text-gold-light" : key === "shop" ? "text-gold" : "text-dongbaek"} />}
                {label}
                <span className={`text-xs font-normal ${on ? "text-hanji/75" : "text-muted"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <div role="group" aria-label="술로 고르기" className="flex flex-wrap gap-2">
          {["", ...drinkNames].map((name) => {
            const on = drink === name;
            const found = guide.drinks.find((d) => d.name === name);
            const Icon = found ? drinkIcon(found.icon).icon : null;
            return (
              <button
                key={name || "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setDrink(name)}
                className={`inline-flex items-center gap-1.5 rounded-pill border px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                  on ? "border-gold bg-gold/15 text-meok" : "border-gold/30 bg-transparent text-muted hover:border-gold hover:text-meok"
                }`}
              >
                {Icon && <Icon size={14} aria-hidden="true" className="text-gold" />}
                {name || "모든 술"}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-auto w-full max-w-xl">
      <JejuMap
        points={points}
        selected={picked}
        dimmed={(id) => !fits(promotions.find((p) => p.id === id)!)}
        onPick={pick}
        highlight={chosen ? [chosen.region] : undefined}
        label="제주 전통주 구매처와 프로모션을 하는 곳 지도"
        legend={<Legend />}
      />
      </div>

      <div className="space-y-6">
        {promosByCity(promotions).map(({ city, list }) => {
          const shown = list.filter(fits);
          if ((drink || kind) && shown.length === 0) return null;
          return (
            <section key={city} aria-labelledby={`promo-${city}`} className="space-y-3">
              <h4 id={`promo-${city}`} className="flex items-baseline gap-3 border-b border-gold/40 pb-2">
                <span className="font-serif text-lg font-bold text-meok">{city}</span>
                <span className="text-xs text-muted">{shown.length}곳</span>
              </h4>
              <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {shown.map((p) => (
                  <PromoCard key={p.id} promo={p} here={p.id === picked} onPick={() => pick(p.id)} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <div ref={detailRef} className="scroll-mt-24">
        {chosen ? (
          <Detail promo={chosen} drinks={guide.drinks} groups={guide.sool_groups} />
        ) : (
          <p className="rounded-card border border-dashed border-gold/40 px-5 py-4 text-center text-sm text-muted">
            카드나 지도의 표시를 누르면, 이 자리에 큰 사진과 자세한 설명이 펼쳐져요.
          </p>
        )}
      </div>
      <p className="text-xs text-muted">표시는 마을 수준의 대략 위치예요. 지도의 표시나 카드를 누르면 그 지역이 금빛으로 보여요.</p>
    </div>
  );
}

/** 지도 오른쪽 아래 범례 — 두 그림의 뜻(세로로). */
function Legend() {
  return (
    <ul className="space-y-1.5 rounded-card border border-gold/40 bg-hanji/95 py-2 pl-2 pr-4 text-xs font-semibold text-meok shadow-sm">
      {(["shop", "promo"] as const).map((k) => {
        const { icon: Icon, label, dot } = KIND[k];
        return (
          <li key={k} className="flex items-center gap-1.5">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-white ${dot}`}>
              <Icon size={12} strokeWidth={2.4} aria-hidden="true" />
            </span>
            {k === "promo" ? `${label} 음식점` : label}
          </li>
        );
      })}
    </ul>
  );
}

/** 갈래 그림 동그라미 — 금빛 상점 / 동백빛 수저. */
function KindBadge({ promo, size }: { promo: EnjoyPromotion; size: number }) {
  const { icon: Icon, dot } = kindOf(promo);
  return (
    <span
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-full border-2 border-white text-white shadow-sm ${dot}`}
    >
      <Icon size={Math.round(size * 0.47)} strokeWidth={2.2} aria-hidden="true" />
    </span>
  );
}

// 작은 카드: 왼쪽 갈래 그림, 오른쪽에 갈래 · 이름 · 마을과 기간 · 혜택 한 줄. 사진은 자세히 칸에서만 보입니다.
function PromoCard({ promo, here, onPick }: { promo: EnjoyPromotion; here: boolean; onPick: () => void }) {
  const kind = kindOf(promo);
  return (
    <li>
      <button
        type="button"
        aria-pressed={here}
        onClick={onPick}
        className={`flex h-full w-full items-center gap-3 rounded-card border bg-surface p-3.5 text-left transition ${
          here ? "border-meok shadow-md ring-2 ring-gold/50" : "border-gold/30 hover:border-gold hover:shadow-sm"
        }`}
      >
        <KindBadge promo={promo} size={44} />
        <span className="min-w-0 space-y-0.5">
          <span className="flex items-center gap-1.5 text-[11px] font-bold">
            <span className={kind.ink}>{kind.label}</span>
            {promo.dummy && <span className="font-normal text-muted">예시</span>}
          </span>
          <span className="block truncate font-serif text-[15px] font-bold text-meok">{plain(promo.name)}</span>
          <span className="block truncate text-[11.5px] text-muted">
            {promo.town} · {plain(promo.period)}
          </span>
          <span className={`mt-1 block border-l-2 pl-2 font-serif text-[12.5px] font-bold leading-snug text-meok [word-break:keep-all] ${kind.line}`}>
            {promo.offer}
          </span>
        </span>
      </button>
    </li>
  );
}

// 자세히 칸: 왼쪽 큰 사진 자리(없으면 이미지 준비중), 오른쪽에 큰 이름 · 혜택 · 설명 · 기간 · 시간 · 쉬는 날 · 대상 술.
function Detail({ promo, drinks, groups }: { promo: EnjoyPromotion; drinks: LocalDrink[]; groups: SoolGroup[] }) {
  const kind = kindOf(promo);
  const OfferIcon = kind.offerIcon;
  const facts: { icon: LucideIcon; text: string }[] = [
    { icon: CalendarDays, text: `기간 · ${plain(promo.period)}` },
    ...(promo.hours ? [{ icon: Clock, text: `시간 · ${plain(promo.hours)}` }] : []),
    ...(promo.closed ? [{ icon: Clock, text: `쉬는 날 · ${plain(promo.closed)}` }] : []),
  ];
  return (
    <article
      aria-live="polite"
      className="grid overflow-hidden rounded-card border border-meok bg-surface shadow-md ring-2 ring-gold/40 md:grid-cols-[1fr_1.1fr]"
    >
      {promo.image ? (
        <img src={promo.image} alt="" className="h-full min-h-60 w-full object-cover" />
      ) : (
        <ImagePending className="min-h-60 md:min-h-80" />
      )}
      <div className="space-y-4 p-6 md:p-8">
        <p className="flex items-center gap-2.5 text-sm font-bold">
          <KindBadge promo={promo} size={38} />
          <span className={kind.ink}>{isShop(promo) ? "구매처" : "프로모션 음식점"}</span>
          {promo.dummy && <span className="font-normal text-muted">예시</span>}
        </p>
        <div>
          <h4 className="font-serif text-2xl font-bold text-meok md:text-3xl">{plain(promo.name)}</h4>
          <p className="mt-1 text-sm text-muted">
            {promo.town} · {promo.region}
          </p>
        </div>
        <p className={`flex items-start gap-2.5 border-l-[3px] pl-3 font-serif text-lg font-bold leading-snug text-meok [word-break:keep-all] md:text-xl ${kind.line}`}>
          <OfferIcon size={18} aria-hidden="true" className={`mt-1.5 shrink-0 ${kind.ink}`} />
          {promo.offer}
        </p>
        {promo.detail && <p className="leading-loose text-muted [word-break:keep-all]">{promo.detail}</p>}
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 border-t border-gold/25 pt-4 text-sm text-meok">
          {facts.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5">
              <Icon size={14} aria-hidden="true" className="text-gold" />
              {text}
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-muted">대상 술</span>
          {promo.drinks.map((name) => (
            <DrinkTagLink key={name} name={name} drinks={drinks} groups={groups} />
          ))}
        </p>
      </div>
    </article>
  );
}
