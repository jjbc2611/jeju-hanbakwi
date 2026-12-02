"use client";

// 05 즐기기 — 제주 술을 곁들이기 좋은 음식점.
// 가게 하나하나가 아니라 음식점 거리 · 시장 · 포구 단위로 소개합니다(가게 이름은 확인한 뒤에 더합니다).
// 술 단추로 거르면 그 술과 어울리는 곳만 또렷해지고, 지도의 수저 표시나 카드를 누르면 그 지역이 금빛으로 칠해집니다.
import { useMemo, useState } from "react";
import { JejuMap, type MapPoint } from "@/components/local/JejuMap";
import { ChapterHead, IconBadge, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { drinkIcon, placeIcon } from "@/lib/localIcons";
import type { LocalGuide, LocalRestaurant } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

const CITIES = ["제주시", "서귀포시"] as const;

export default function TablePage() {
  const guide = useLocalGuide();
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 md:space-y-10 md:py-14">
      <ChapterHead as="h1" mark="05" title="즐기기 · 술 곁들이는 음식점" line="제주의 맛 곁에 놓일 한 잔" />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Table guide={guide.data} />}
    </div>
  );
}

function Table({ guide }: { guide: LocalGuide }) {
  const [drink, setDrink] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const places = guide.restaurants;
  const points: MapPoint[] = useMemo(() => places.map((r) => ({ id: r.id, name: r.name, lat: r.lat, lng: r.lng })), [places]);
  const fits = (r: LocalRestaurant) => !drink || r.drinks.includes(drink);
  const chosen = places.find((r) => r.id === picked) ?? null;
  const pick = (id: string) => setPicked(id === picked ? null : id);
  // 어울리는 곳이 하나라도 있는 술만 단추로 둡니다(눌러서 빈 화면이 나오지 않게)
  const drinkNames = guide.drinks.map((d) => d.name).filter((name) => places.some((r) => r.drinks.includes(name)));

  if (places.length === 0) {
    return <p className="text-sm text-muted">소개할 음식점을 준비하고 있어요.</p>;
  }

  return (
    <div className="space-y-6">
      <LocalNotice text={guide.notice} />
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
        {CITIES.map((city) => {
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
                  <PlaceCard key={r.id} place={r} here={r.id === picked} faded={!fits(r)} onPick={() => pick(r.id)} />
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
function PlaceCard({ place, here, faded, onPick }: { place: LocalRestaurant; here: boolean; faded: boolean; onPick: () => void }) {
  const kind = placeIcon(place.kind);
  return (
    <li className={`transition-opacity ${faded ? "opacity-40" : ""}`}>
      <button
        type="button"
        aria-pressed={here}
        onClick={onPick}
        className={`flex h-full w-full flex-col gap-4 rounded-card border bg-surface p-5 text-left transition-shadow ${
          here ? "border-meok shadow-md ring-2 ring-gold/50" : "border-gold/30 hover:border-gold"
        }`}
      >
        <span className="flex items-center gap-3">
          <IconBadge icon={kind.icon} tone={kind.tone} label={kind.label} size="sm" />
          <span className="text-xs font-semibold tracking-widest text-gold">{place.kind}</span>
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
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="w-16 shrink-0 text-[11px] font-semibold text-muted">어울리는 술</span>
            {place.drinks.map((name) => (
              <span key={name} className="rounded-pill bg-meok px-2.5 py-0.5 text-xs font-semibold text-gold">
                {name}
              </span>
            ))}
          </span>
        </span>
      </button>
    </li>
  );
}
