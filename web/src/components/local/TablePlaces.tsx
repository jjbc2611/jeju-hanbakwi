"use client";

// 술 곁들이는 음식점 — 술 단추 · 그림 지도 · 시 별 카드. 06 즐기기 화면과 나의 제주술 · 음식으로 찾기 아래에서 함께 씁니다.
// drink 를 주면 바깥(음식으로 찾기에서 고른 짝의 술)이 술 고르기를 정하고, 주지 않으면 이 안에서 고릅니다.
// food 를 주면 그 음식을 내는 곳에 "이 음식이 있어요" 표시를 붙이고 앞에 세웁니다.
import { useMemo, useState } from "react";
import { JejuMap, type MapPoint } from "@/components/local/JejuMap";
import { DrinkTagLink, IconBadge } from "@/components/local/LocalParts";
import { drinkIcon, placeIcon } from "@/lib/localIcons";
import { placesForFood } from "@/lib/mine";
import type { LocalDrink, LocalGuide, LocalRestaurant, SoolGroup } from "@/lib/types";

const CITIES = ["제주시", "서귀포시"] as const;

export function TablePlaces({ guide, drink: outerDrink, onDrink, food }: { guide: LocalGuide; drink?: string; onDrink?: (name: string) => void; food?: string }) {
  const [innerDrink, setInnerDrink] = useState("");
  const drink = outerDrink ?? innerDrink;
  const setDrink = onDrink ?? setInnerDrink;
  const [picked, setPicked] = useState<string | null>(null);
  const places = food === undefined ? guide.restaurants : placesForFood(guide.restaurants, food, drink);
  const points: MapPoint[] = useMemo(() => places.map((r) => ({ id: r.id, name: r.name, lat: r.lat, lng: r.lng })), [places]);
  // 고른 음식을 내는 곳은 술이 달라도 흐리게 하지 않습니다(그 음식을 맛볼 수 있는 곳이라)
  const fits = (r: LocalRestaurant) => !drink || r.drinks.includes(drink) || (!!food && r.dishes.includes(food));
  const chosen = places.find((r) => r.id === picked) ?? null;
  const pick = (id: string) => setPicked(id === picked ? null : id);
  // 어울리는 곳이 하나라도 있는 술만 단추로 둡니다(눌러서 빈 화면이 나오지 않게)
  const drinkNames = guide.drinks.map((d) => d.name).filter((name) => places.some((r) => r.drinks.includes(name)));

  if (places.length === 0) {
    return <p className="text-sm text-muted">소개할 음식점을 준비하고 있어요.</p>;
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted">가게 하나하나가 아니라 음식점 거리 · 시장 · 포구 단위로 소개합니다. 여는 때와 메뉴는 가기 전에 확인하세요.</p>

      <div role="group" aria-label="술로 고르기" className="flex flex-wrap gap-2">
        {["", ...drinkNames].map((name) => {
          const on = drink === name;
          const entry = name ? drinkIcon(guide.drinks.find((d) => d.name === name)!.icon) : null;
          const Icon = entry?.icon;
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
        marker="food"
        selected={picked}
        dimmed={(id) => !fits(places.find((r) => r.id === id)!)}
        onPick={pick}
        highlight={chosen ? [chosen.region] : undefined}
        label="술 곁들이는 음식점 지도"
      />

      <div className="space-y-10">
        {(food === undefined ? [...CITIES] : [...CITIES].sort((a, b) => places.filter((r) => r.area === b && fits(r)).length - places.filter((r) => r.area === a && fits(r)).length)).map((city) => {
          const list = places.filter((r) => r.area === city);
          if (list.length === 0) return null;
          return (
            <section key={city} aria-labelledby={`table-${city}`} className="space-y-4">
              <h2 id={`table-${city}`} className="flex items-baseline gap-3 border-b border-gold/40 pb-2">
                <span className="font-serif text-xl font-bold text-meok">{city}</span>
                <span className="text-xs text-muted">{list.length}곳</span>
              </h2>
              <ul className="grid gap-4 md:grid-cols-2">
                {list.map((r) => (
                  <PlaceCard
                    key={r.id}
                    place={r}
                    here={r.id === picked}
                    faded={!fits(r)}
                    hasFood={!!food && r.dishes.includes(food)}
                    onPick={() => pick(r.id)}
                    drinks={guide.drinks}
                    groups={guide.sool_groups}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

// 음식점 카드: 위에 종류 · 지역, 가운데 이름과 이야기, 아래에 대표 음식(금빛)과 어울리는 술(먹색) 꼬리표.
function PlaceCard({
  place,
  here,
  faded,
  hasFood,
  onPick,
  drinks,
  groups,
}: {
  place: LocalRestaurant;
  here: boolean;
  faded: boolean;
  hasFood: boolean;
  onPick: () => void;
  drinks: LocalDrink[];
  groups: SoolGroup[];
}) {
  const kind = placeIcon(place.kind);
  return (
    <li
      className={`flex flex-col rounded-card border bg-surface transition ${faded ? "opacity-40" : ""} ${
        here ? "border-meok shadow-md ring-2 ring-gold/50" : "border-gold/30 hover:border-gold"
      }`}
    >
      <button type="button" aria-pressed={here} onClick={onPick} className="flex flex-1 flex-col gap-4 rounded-card p-5 pb-2 text-left">
        <span className="flex items-center gap-3">
          <IconBadge icon={kind.icon} tone={kind.tone} label={kind.label} size="sm" />
          <span className="text-xs font-semibold tracking-widest text-gold">{place.kind}</span>
          {hasFood && <span className="rounded-pill bg-meok px-2.5 py-0.5 text-[11px] font-semibold text-gold-light">이 음식이 있어요</span>}
          <span className="ml-auto rounded-pill bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold">{place.region}</span>
        </span>
        <span className="space-y-1">
          <span className="block font-serif text-xl font-bold text-meok">{place.name}</span>
          <span className="block text-xs text-muted">{place.town}</span>
          <span className="block pt-1 text-sm leading-relaxed text-muted">{place.note}</span>
        </span>
        <span className="mt-auto space-y-2 border-t border-gold/20 pt-3">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="w-16 shrink-0 text-[11px] font-semibold text-muted">대표 음식</span>
            {place.dishes.map((dish) => (
              <span key={dish} className="rounded-pill bg-hanji px-2.5 py-0.5 text-xs font-semibold text-meok ring-1 ring-gold/30">
                {dish}
              </span>
            ))}
          </span>
        </span>
      </button>
      <p className="flex flex-wrap items-center gap-1.5 px-5 pb-5">
        <span className="w-16 shrink-0 text-[11px] font-semibold text-muted">어울리는 술</span>
        {place.drinks.map((name) => (
          <DrinkTagLink key={name} name={name} drinks={drinks} groups={groups} />
        ))}
      </p>
    </li>
  );
}
