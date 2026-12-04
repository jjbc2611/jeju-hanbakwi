"use client";

// 05 경험하기 — 양조장 찾아가기.
// 섬을 읍 · 면과 시내, 열세 지역으로 나눈 그림 지도 위에 양조장을 양조 설비 그림으로 올렸습니다.
// 지도 밑 "술 종류로 보기" 단추로 고르면, 그 술을 빚지 않는 양조장은 지도에서 흐려지고 목록에서 빠집니다.
// 표시나 목록을 누르면 그 양조장이 짧게 펼쳐지며 지도에 그 지역이 금빛으로 칠해집니다.
// 아래 목록은 제주시 · 서귀포시로 나누고, 양조장마다 오른쪽에 빚는 술을 짧은 꼬리표(그림 · 이름 · 종류)로 적습니다.
import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { BreweryIcon } from "@/components/local/BreweryIcon";
import { JejuMap, type MapPoint } from "@/components/local/JejuMap";
import { ChapterHead, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { drinkFilters, kindWord, makesDrink, shortDrinkName } from "@/lib/breweryDrinks";
import { regionOf } from "@/lib/jejuMap";
import { drinkIcon } from "@/lib/localIcons";
import { osmLink } from "@/lib/topics";
import type { Brewery, LocalDrink, LocalGuide } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

const CITIES = ["제주시", "서귀포시"] as const;

export default function BreweriesPage() {
  const guide = useLocalGuide();
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 md:space-y-10 md:py-14">
      <ChapterHead as="h1" mark="05" title="경험하기 · 양조장 찾아가기" line="술이 익어 가는 마을로" />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Breweries guide={guide.data} />}
    </div>
  );
}

function Breweries({ guide }: { guide: LocalGuide }) {
  const [drink, setDrink] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const points: MapPoint[] = useMemo(
    () => guide.breweries.map((b) => ({ id: b.id, name: b.name, lat: b.lat, lng: b.lng })),
    [guide.breweries],
  );
  const filters = useMemo(() => drinkFilters(guide.breweries, guide.drinks), [guide.breweries, guide.drinks]);
  const brewery = guide.breweries.find((b) => b.id === picked) ?? null;
  const pick = (id: string) => setPicked(id === picked ? null : id);
  // 술을 고를 때, 펼쳐 둔 양조장이 그 술을 빚지 않으면 목록에서 빠지므로 펼침도 함께 풉니다
  const chooseDrink = (name: string) => {
    setDrink(name);
    if (brewery && !makesDrink(brewery, name)) setPicked(null);
  };

  if (guide.breweries.length === 0) {
    return <p className="text-sm text-muted">소개할 양조장을 준비하고 있어요.</p>;
  }

  return (
    <div className="space-y-6">
      <LocalNotice text={guide.notice} />

      <JejuMap
        points={points}
        marker="brewery"
        selected={picked}
        dimmed={(id) => !makesDrink(guide.breweries.find((b) => b.id === id)!, drink)}
        onPick={pick}
        highlight={brewery ? [regionOf(brewery.town, brewery.area)] : undefined}
        label="양조장 지도"
      />

      {brewery && <Detail brewery={brewery} />}

      <section aria-labelledby="drink-filter" className="space-y-3">
        <h2 id="drink-filter" className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-serif text-lg font-bold text-meok">술 종류로 보기</span>
          <span className="text-xs text-muted">고른 술을 빚는 양조장만 지도와 목록에 남습니다</span>
        </h2>
        <div role="group" aria-label="술 종류 고르기" className="flex flex-wrap gap-2">
          <FilterChip label="전체" count={guide.breweries.length} on={drink === ""} onClick={() => chooseDrink("")} />
          {filters.map((f) => (
            <FilterChip key={f.name} label={f.label} icon={f.icon} count={f.count} on={drink === f.name} onClick={() => chooseDrink(f.name)} />
          ))}
        </div>
      </section>

      {CITIES.map((c) => {
        const list = guide.breweries.filter((b) => b.area === c && makesDrink(b, drink));
        // 술을 고른 뒤 그 시에 남는 양조장이 없으면 시 제목째 숨깁니다
        if (drink && list.length === 0) return null;
        return (
          <section key={c} aria-labelledby={`city-${c}`} className="space-y-3">
            <h2 id={`city-${c}`} className="flex items-baseline gap-3 border-b border-gold/40 pb-2">
              <span className="font-serif text-xl font-bold text-meok">{c}</span>
              <span className="text-xs text-muted">{list.length}곳</span>
            </h2>
            {list.length === 0 ? (
              <p className="text-sm text-muted">아직 소개한 양조장이 없어요.</p>
            ) : (
              <ul className="space-y-2">
                {list.map((b) => (
                  <li key={b.id}>
                    <BreweryRow brewery={b} drinks={guide.drinks} chosen={drink} here={b.id === picked} onClick={() => pick(b.id)} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** 술 종류 단추 — 술 그림(그 술 색) · 짧은 이름 · 빚는 양조장 수. */
function FilterChip({ label, icon, count, on, onClick }: { label: string; icon?: string; count: number; on: boolean; onClick: () => void }) {
  const entry = icon ? drinkIcon(icon) : null;
  const Icon = entry?.icon;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-pill border py-1.5 pr-4 text-sm font-semibold transition-colors ${entry ? "pl-1.5" : "pl-4"} ${
        on ? "border-meok bg-meok text-hanji" : "border-gold/40 bg-hanji text-meok hover:border-gold"
      }`}
    >
      {entry && Icon && (
        <span className="rounded-full bg-white">
          <span className={`flex h-7 w-7 items-center justify-center rounded-full ${entry.tone.soft} ${entry.tone.ink}`}>
            <Icon size={15} strokeWidth={2} aria-hidden="true" />
          </span>
        </span>
      )}
      {label}
      <span className={`text-xs font-normal ${on ? "text-hanji/80" : "text-muted"}`}>{count}</span>
    </button>
  );
}

/** 양조장 그림 동그라미 — 지도 표시와 같은 옅은 노란 바탕 · 먹색 양조 설비. */
function BreweryBadge({ size = "sm" }: { size?: "sm" | "lg" }) {
  return (
    <span className="shrink-0 rounded-full bg-white">
      <span className={`flex items-center justify-center rounded-full bg-yuchae/20 text-meok ${size === "lg" ? "h-16 w-16" : "h-11 w-11"}`}>
        <BreweryIcon size={size === "lg" ? 32 : 22} />
      </span>
    </span>
  );
}

/** 양조장 한 줄: 왼쪽은 그림 · 이름 · 마을과 지역, 오른쪽은 빚는 술 꼬리표(고른 술은 그 술 색으로). */
function BreweryRow({
  brewery,
  drinks,
  chosen,
  here,
  onClick,
}: {
  brewery: Brewery;
  drinks: LocalDrink[];
  chosen: string;
  here: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={here}
      onClick={onClick}
      className={`flex w-full flex-col gap-3 rounded-card border p-3 text-left transition-colors sm:flex-row sm:items-center ${
        here ? "border-meok bg-meok text-hanji" : "border-gold/30 bg-surface hover:border-gold"
      }`}
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <BreweryBadge />
        <span className="min-w-0">
          <span className="block truncate font-serif text-base font-bold">{brewery.name}</span>
          <span className={`block text-xs ${here ? "text-hanji/70" : "text-muted"}`}>
            {brewery.town} · {regionOf(brewery.town, brewery.area)}
          </span>
        </span>
      </span>
      <span className="flex flex-wrap gap-2 sm:justify-end">
        {brewery.drinks.map((name) => (
          <DrinkTag key={name} name={name} drink={drinks.find((d) => d.name === name)} lit={chosen === name} />
        ))}
      </span>
    </button>
  );
}

/** 빚는 술 꼬리표 — 술 그림 · 짧은 이름 · 종류 한 낱말. 도감에 없는 술이면 이름만. */
function DrinkTag({ name, drink, lit }: { name: string; drink?: LocalDrink; lit: boolean }) {
  const entry = drinkIcon(drink?.icon ?? "");
  const Icon = entry.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill border py-1 pl-2 pr-3 text-sm ${
        lit ? "border-gold bg-white" : "border-gold/30 bg-sand"
      }`}
    >
      <span className={`flex h-6 w-6 items-center justify-center rounded-full ${entry.tone.soft} ${entry.tone.ink}`}>
        <Icon size={14} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="font-bold text-meok">{shortDrinkName(name)}</span>
      {drink && <span className="text-xs text-muted">{kindWord(drink.kind)}</span>}
    </span>
  );
}

function Detail({ brewery }: { brewery: Brewery }) {
  return (
    <div aria-live="polite" className="flex flex-col gap-4 rounded-card border border-gold/40 bg-hanji p-5 sm:flex-row sm:items-center">
      <BreweryBadge size="lg" />
      <div className="flex-1 space-y-1">
        <p className="text-xs text-muted">
          {brewery.area} · {regionOf(brewery.town, brewery.area)} · {brewery.town}
        </p>
        <h2 className="font-serif text-xl font-bold text-meok">{brewery.name}</h2>
        <p className="text-sm text-muted">{brewery.note}</p>
      </div>
      <a
        href={osmLink(brewery.lat, brewery.lng)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 self-start text-sm font-semibold text-secondary hover:underline sm:self-center"
      >
        <MapPin size={14} aria-hidden="true" />
        대략의 위치 보기
        <span className="sr-only">(새 창)</span>
      </a>
    </div>
  );
}
