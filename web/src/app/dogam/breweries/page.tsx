"use client";

// 參 경험하기 — 양조장 찾아가기.
// 자세한 지도 대신 섬 모양만 그린 그림 지도에 지역(제주시 · 서귀포시)을 나누고, 양조장마다 특징을 담은 그림을 올렸습니다.
// 지역 단추로 거르고, 그림을 누르면 아래에 그 양조장이 짧게 펼쳐집니다.
import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { JejuMap, type MapPoint } from "@/components/local/JejuMap";
import { LocalNav } from "@/components/local/LocalNav";
import { ChapterHead, IconBadge, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { drinkIcon } from "@/lib/localIcons";
import { osmLink } from "@/lib/topics";
import type { Brewery, LocalGuide } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

export default function BreweriesPage() {
  const guide = useLocalGuide();
  return (
    <div className="space-y-8 md:space-y-10">
      <LocalNav />
      <ChapterHead as="h1" mark="參" title="경험하기 · 양조장 찾아가기" line="술이 익어 가는 마을로" />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Breweries guide={guide.data} />}
    </div>
  );
}

function Breweries({ guide }: { guide: LocalGuide }) {
  const [area, setArea] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const areas = [...new Set(guide.breweries.map((b) => b.area))];
  const points: MapPoint[] = useMemo(
    () => guide.breweries.map((b) => ({ id: b.id, name: b.name, lat: b.lat, lng: b.lng, entry: drinkIcon(b.icon) })),
    [guide.breweries],
  );
  const inArea = (b: Brewery) => !area || b.area === area;
  const shown = guide.breweries.filter(inArea);
  const brewery = guide.breweries.find((b) => b.id === picked) ?? null;

  return (
    <div className="space-y-6">
      <LocalNotice text={guide.notice} />
      <div role="group" aria-label="지역 고르기" className="flex flex-wrap gap-2">
        {["", ...areas].map((a) => (
          <button
            key={a || "all"}
            type="button"
            aria-pressed={area === a}
            onClick={() => setArea(a)}
            className={`rounded-pill border px-4 py-2 text-sm font-semibold transition-colors ${
              area === a ? "border-meok bg-meok text-hanji" : "border-gold/40 bg-hanji text-meok hover:border-gold"
            }`}
          >
            {a || "제주 전체"}
          </button>
        ))}
      </div>

      <JejuMap
        points={points}
        selected={picked}
        dimmed={(id) => !inArea(guide.breweries.find((b) => b.id === id)!)}
        onPick={(id) => setPicked(id === picked ? null : id)}
      />

      {brewery && <Detail brewery={brewery} />}

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((b) => {
          const entry = drinkIcon(b.icon);
          return (
            <li key={b.id}>
              <button
                type="button"
                aria-pressed={b.id === picked}
                onClick={() => setPicked(b.id === picked ? null : b.id)}
                className={`flex w-full items-center gap-3 rounded-card border p-3 text-left transition-colors ${
                  b.id === picked ? "border-meok bg-meok text-hanji" : "border-gold/30 bg-surface hover:border-gold"
                }`}
              >
                <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate font-serif font-bold">{b.name}</span>
                  <span className={`block text-xs ${b.id === picked ? "text-hanji/70" : "text-muted"}`}>
                    {b.area} · {b.town}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Detail({ brewery }: { brewery: Brewery }) {
  const entry = drinkIcon(brewery.icon);
  return (
    <div aria-live="polite" className="flex flex-col gap-4 rounded-card border border-gold/40 bg-hanji p-5 sm:flex-row sm:items-center">
      <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="lg" />
      <div className="flex-1 space-y-1">
        <p className="text-xs text-muted">
          {brewery.area} · {brewery.town}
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
