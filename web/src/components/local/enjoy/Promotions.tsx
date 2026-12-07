"use client";

// 06 즐기기 · 제주 전통주 프로모션 — 음식점 지도(TablePlaces)와 같은 짜임: 술 단추 → 그림 지도 → 시 별 카드.
// 카드는 사진을 위에 크게 두고, 혜택 한 줄을 명조로 돋보이게 합니다. 지금 자료는 모두 예시라 카드마다 "예시"를 붙입니다.
import { useMemo, useState } from "react";
import { CalendarDays, Gift } from "lucide-react";
import { JejuMap, type MapPoint } from "@/components/local/JejuMap";
import { DrinkTagLink } from "@/components/local/LocalParts";
import { drinkIcon } from "@/lib/localIcons";
import { promoDrinkNames, promoFits, promosByCity } from "@/lib/enjoy";
import type { EnjoyPromotion, LocalDrink, LocalGuide, SoolGroup } from "@/lib/types";

export function Promotions({ guide, promotions }: { guide: LocalGuide; promotions: EnjoyPromotion[] }) {
  const [drink, setDrink] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const points: MapPoint[] = useMemo(() => promotions.map((p) => ({ id: p.id, name: p.name, lat: p.lat, lng: p.lng })), [promotions]);
  const chosen = promotions.find((p) => p.id === picked) ?? null;
  const pick = (id: string) => setPicked(id === picked ? null : id);
  const drinkNames = promoDrinkNames(
    guide.drinks.map((d) => d.name),
    promotions,
  );

  return (
    <div className="space-y-8">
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
              className={`inline-flex items-center gap-1.5 rounded-pill border px-4 py-2 text-sm font-semibold transition-colors ${
                on ? "border-meok bg-meok text-hanji" : "border-gold/40 bg-hanji text-meok hover:border-gold"
              }`}
            >
              {Icon && <Icon size={15} aria-hidden="true" className="text-gold" />}
              {name || "모든 술"}
            </button>
          );
        })}
      </div>

      <JejuMap
        points={points}
        marker="sul"
        selected={picked}
        dimmed={(id) => !promoFits(promotions.find((p) => p.id === id)!, drink)}
        onPick={pick}
        highlight={chosen ? [chosen.region] : undefined}
        label="제주 전통주 프로모션을 하는 곳 지도"
      />

      <div className="space-y-14">
        {promosByCity(promotions).map(({ city, list }) => (
          <section key={city} aria-labelledby={`promo-${city}`} className="space-y-5">
            <h4 id={`promo-${city}`} className="flex items-baseline gap-3 border-b border-gold/40 pb-2">
              <span className="font-serif text-xl font-bold text-meok">{city}</span>
              <span className="text-xs text-muted">{list.length}곳</span>
            </h4>
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => (
                <PromoCard
                  key={p.id}
                  promo={p}
                  here={p.id === picked}
                  faded={!promoFits(p, drink)}
                  onPick={() => pick(p.id)}
                  drinks={guide.drinks}
                  groups={guide.sool_groups}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="text-xs text-muted">표시는 마을 수준의 대략 위치예요. 지도의 술병이나 카드를 누르면 그 지역이 금빛으로 보여요.</p>
    </div>
  );
}

// 프로모션 카드: 위에 사진(종류 · 지역 꼬리표를 얹음), 가운데 이름 · 혜택, 아래에 기간과 대상 술.
function PromoCard({
  promo,
  here,
  faded,
  onPick,
  drinks,
  groups,
}: {
  promo: EnjoyPromotion;
  here: boolean;
  faded: boolean;
  onPick: () => void;
  drinks: LocalDrink[];
  groups: SoolGroup[];
}) {
  return (
    <li
      className={`flex flex-col overflow-hidden rounded-card border bg-surface transition ${faded ? "opacity-40" : ""} ${
        here ? "border-meok shadow-md ring-2 ring-gold/50" : "border-gold/30 hover:border-gold hover:shadow-sm"
      }`}
    >
      <button type="button" aria-pressed={here} onClick={onPick} className="group flex flex-1 flex-col text-left">
        <span className="relative block aspect-[16/10] overflow-hidden bg-hanji">
          {/* 무료 사진(CC0 · 퍼블릭 도메인 · 공공누리 1유형). 분위기를 보여 주는 용도입니다 */}
          <img src={promo.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-meok/70 via-meok/10 to-transparent" />
          <span className="absolute left-3 top-3 flex gap-1.5 text-[11px] font-semibold">
            <span className="rounded-pill bg-hanji/90 px-2.5 py-0.5 text-meok">{promo.kind}</span>
            {promo.dummy && <span className="rounded-pill bg-meok/70 px-2.5 py-0.5 text-gold-light">예시</span>}
          </span>
          <span className="absolute bottom-3 left-4 right-4">
            <span className="block text-xs tracking-wider text-gold-light">{promo.region}</span>
            <span className="block font-serif text-lg font-bold leading-snug text-hanji">{promo.name}</span>
          </span>
          {promo.credit && (
            <span className="absolute right-2 top-3 rounded bg-meok/50 px-1.5 py-0.5 text-[9px] text-hanji/80">
              사진 {promo.credit.author} · {promo.credit.license}
            </span>
          )}
        </span>
        <span className="flex flex-1 flex-col gap-4 p-5">
          <span className="block text-[13px] text-muted">{promo.town}</span>
          <span className="flex items-start gap-2.5 border-l-2 border-dongbaek pl-3">
            <Gift size={16} aria-hidden="true" className="mt-1 shrink-0 text-dongbaek" />
            <span className="font-serif font-bold leading-relaxed text-meok [word-break:keep-all]">{promo.offer}</span>
          </span>
          <span className="mt-auto space-y-2 border-t border-gold/20 pt-3">
            <span className="flex items-center gap-1.5 text-[13px] text-muted">
              <CalendarDays size={13} aria-hidden="true" className="text-gold" />
              {promo.period}
            </span>
          </span>
        </span>
      </button>
      <p className="flex flex-wrap items-center gap-1.5 px-5 pb-5">
        <span className="w-16 shrink-0 text-xs font-semibold text-muted">대상 술</span>
        {promo.drinks.map((name) => (
          <DrinkTagLink key={name} name={name} drinks={drinks} groups={groups} />
        ))}
      </p>
    </li>
  );
}
