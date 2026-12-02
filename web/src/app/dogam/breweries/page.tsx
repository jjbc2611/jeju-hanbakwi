"use client";

// 04 경험하기 — 양조장 찾아가기.
// 섬을 읍 · 면과 시내, 열세 지역으로 나눈 그림 지도 위에 양조장을 올렸습니다. 표시는 그 양조장이 빚는 대표 술의 그림입니다.
// 시 단추로 거르고, 표시나 목록을 누르면 그 양조장이 짧게 펼쳐지며 지도에 그 지역이 금빛으로 칠해집니다.
// 아래 목록은 제주시 · 서귀포시로 나누고, 양조장마다 어느 지역(애월 · 표선 …)인지 함께 적습니다.
import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { JejuMap, type MapPoint } from "@/components/local/JejuMap";
import { ChapterHead, IconBadge, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { regionOf } from "@/lib/jejuMap";
import { breweryDrinkIcons, drinkIcon } from "@/lib/localIcons";
import { osmLink } from "@/lib/topics";
import type { Brewery, LocalDrink, LocalGuide } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

const CITIES = ["제주시", "서귀포시"] as const;

export default function BreweriesPage() {
  const guide = useLocalGuide();
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 md:space-y-10 md:py-14">
      <ChapterHead as="h1" mark="04" title="경험하기 · 양조장 찾아가기" line="술이 익어 가는 마을로" />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Breweries guide={guide.data} />}
    </div>
  );
}

function Breweries({ guide }: { guide: LocalGuide }) {
  const [city, setCity] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const points: MapPoint[] = useMemo(
    () =>
      guide.breweries.map((b) => ({
        id: b.id,
        name: b.name,
        lat: b.lat,
        lng: b.lng,
        icon: breweryDrinkIcons(b, guide.drinks)[0],
      })),
    [guide.breweries, guide.drinks],
  );
  const inCity = (b: Brewery) => !city || b.area === city;
  const brewery = guide.breweries.find((b) => b.id === picked) ?? null;
  const pick = (id: string) => setPicked(id === picked ? null : id);

  if (guide.breweries.length === 0) {
    return <p className="text-sm text-muted">소개할 양조장을 준비하고 있어요.</p>;
  }

  return (
    <div className="space-y-6">
      <LocalNotice text={guide.notice} />
      <div role="group" aria-label="시 고르기" className="flex flex-wrap gap-2">
        {["", ...CITIES].map((c) => (
          <button
            key={c || "all"}
            type="button"
            aria-pressed={city === c}
            onClick={() => setCity(c)}
            className={`rounded-pill border px-4 py-2 text-sm font-semibold transition-colors ${
              city === c ? "border-meok bg-meok text-hanji" : "border-gold/40 bg-hanji text-meok hover:border-gold"
            }`}
          >
            {c || "제주 전체"}
          </button>
        ))}
      </div>

      <JejuMap
        points={points}
        selected={picked}
        dimmed={(id) => !inCity(guide.breweries.find((b) => b.id === id)!)}
        onPick={pick}
        highlight={brewery ? [regionOf(brewery.town, brewery.area)] : undefined}
      />

      {brewery && <Detail brewery={brewery} drinks={guide.drinks} />}

      <div className="grid gap-8 md:grid-cols-2">
        {CITIES.filter((c) => !city || c === city).map((c) => {
          const list = guide.breweries.filter((b) => b.area === c);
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
                  {list.map((b) => {
                    const here = b.id === picked;
                    return (
                      <li key={b.id}>
                        <button
                          type="button"
                          aria-pressed={here}
                          onClick={() => pick(b.id)}
                          className={`flex w-full items-center gap-3 rounded-card border p-3 text-left transition-colors ${
                            here ? "border-meok bg-meok text-hanji" : "border-gold/30 bg-surface hover:border-gold"
                          }`}
                        >
                          <DrinkBadge icon={breweryDrinkIcons(b, guide.drinks)[0]} size="sm" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-serif font-bold">{b.name}</span>
                            <span className={`block text-xs ${here ? "text-hanji/70" : "text-muted"}`}>{b.town}</span>
                          </span>
                          <span
                            className={`shrink-0 rounded-pill px-2.5 py-0.5 text-[11px] font-semibold ${
                              here ? "bg-gold/30 text-hanji" : "bg-gold/15 text-gold"
                            }`}
                          >
                            {regionOf(b.town, b.area)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** 술 그림 동그라미 — 술 도감 카드 · 지도 표시와 같은 색. 먹색 줄(고른 양조장) 위에서도 색이 비치지 않게 흰 바탕을 깝니다. */
function DrinkBadge({ icon, size }: { icon: string; size: "sm" | "lg" }) {
  const entry = drinkIcon(icon);
  return (
    <span className="shrink-0 rounded-full bg-white">
      <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size={size} />
    </span>
  );
}

function Detail({ brewery, drinks }: { brewery: Brewery; drinks: LocalDrink[] }) {
  const icons = breweryDrinkIcons(brewery, drinks);
  return (
    <div aria-live="polite" className="flex flex-col gap-4 rounded-card border border-gold/40 bg-hanji p-5 sm:flex-row sm:items-center">
      {/* 빚는 술이 여럿이면 그림도 나란히 */}
      <span className="flex shrink-0 gap-2">
        {icons.map((icon) => (
          <DrinkBadge key={icon} icon={icon} size="lg" />
        ))}
      </span>
      <div className="flex-1 space-y-1">
        <p className="text-xs text-muted">
          {brewery.area} · {regionOf(brewery.town, brewery.area)} · {brewery.town}
        </p>
        <h2 className="font-serif text-xl font-bold text-meok">{brewery.name}</h2>
        <p className="text-sm text-muted">{brewery.note}</p>
        <p className="flex flex-wrap gap-1.5 pt-1">
          {brewery.drinks.map((name) => (
            <span key={name} className="rounded-pill bg-white px-2.5 py-0.5 text-xs font-semibold text-meok ring-1 ring-gold/30">
              {name}
            </span>
          ))}
        </p>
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
