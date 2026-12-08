"use client";

// 05 경험하기 — 양조장 찾아가기.
// 섬을 읍 · 면과 시내, 열세 지역으로 나눈 그림 지도 위에 양조장을 양조 설비 그림으로 올렸습니다.
// 지도 밑 "술 종류로 보기" 단추(찾기 메뉴와 같은 갈래)로 고르면, 그 갈래 술을 빚지 않는 양조장은 지도에서 흐려지고 목록에서 빠집니다.
// 표시나 목록을 누르면 그 양조장이 짧게 펼쳐지며 지도에 그 지역이 금빛으로 칠해집니다.
// 아래 목록은 제주시(왼쪽) · 서귀포시(오른쪽) 두 줄로 나누고, 양조장마다 오른쪽에 빚는 술의 갈래를 짧은 꼬리표(그림 · 갈래 · 몇 종)로 적되(숫자 없이) 셋 넘게 빚으면 둘째 꼬리표에 "외 N종"을 붙입니다.
// 방문 · 체험이 되는 양조장은 그림 왼쪽 위에 발자국을 겹쳐 지도와 목록에 같이 보입니다.
// 펼친 칸에는 공개 자료로 모은 주소 · 전화 · 누리집 · 방문 안내 · 대표 술을 적고, 모르는 칸은 숨깁니다.
import { useMemo, useState, type ReactNode } from "react";
import { Footprints, Globe, MapPin, Phone } from "lucide-react";
import { BreweryIcon } from "@/components/local/BreweryIcon";
import { JejuMap, type MapPoint } from "@/components/local/JejuMap";
import { ChapterHead, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { breweryGroups, groupFilters, makesGroup, shortDrinkName } from "@/lib/breweryDrinks";
import { regionOf } from "@/lib/jejuMap";
import { drinkIcon } from "@/lib/localIcons";
import { addressMapLink, osmLink, telLink } from "@/lib/topics";
import type { Brewery, LocalGuide, SoolGroup } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

const CITIES = ["제주시", "서귀포시"] as const;
const MAX_TAGS = 2;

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
    () => guide.breweries.map((b) => ({ id: b.id, name: b.name, lat: b.lat, lng: b.lng, visit: !!b.visit })),
    [guide.breweries],
  );
  const filters = useMemo(() => groupFilters(guide.breweries, guide.drinks, guide.sool_groups), [guide.breweries, guide.drinks, guide.sool_groups]);
  const makes = (b: Brewery, group: string) => makesGroup(b.name, guide.drinks, group);
  const tagsOf = (b: Brewery) =>
    breweryGroups(b.name, guide.drinks, guide.sool_groups).map(({ id, count }) => ({ group: guide.sool_groups.find((g) => g.id === id)!, count }));
  const brewery = guide.breweries.find((b) => b.id === picked) ?? null;
  const pick = (id: string) => setPicked(id === picked ? null : id);
  // 술을 고를 때, 펼쳐 둔 양조장이 그 술을 빚지 않으면 목록에서 빠지므로 펼침도 함께 풉니다
  const chooseDrink = (group: string) => {
    setDrink(group);
    if (brewery && !makes(brewery, group)) setPicked(null);
  };

  if (guide.breweries.length === 0) {
    return <p className="text-sm text-muted">소개할 양조장을 준비하고 있어요.</p>;
  }

  return (
    <div className="space-y-6">

      <JejuMap
        points={points}
        marker="brewery"
        selected={picked}
        dimmed={(id) => !makes(guide.breweries.find((b) => b.id === id)!, drink)}
        onPick={pick}
        highlight={brewery ? [regionOf(brewery.town, brewery.area)] : undefined}
        label="양조장 지도"
        legend={<VisitLegend />}
      />

      {brewery && <Detail brewery={brewery} />}

      <section aria-labelledby="drink-filter" className="space-y-3">
        <h2 id="drink-filter" className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-serif text-lg font-bold text-meok">술 종류로 보기</span>
          <span className="text-xs text-muted">찾기와 같은 갈래 · 그 술을 빚는 양조장만 남습니다</span>
        </h2>
        <div role="group" aria-label="술 종류 고르기" className="flex flex-wrap gap-2">
          <FilterChip label="전체" count={guide.breweries.length} on={drink === ""} onClick={() => chooseDrink("")} />
          {filters.map(({ group, count }) => (
            <FilterChip key={group.id} label={group.name} icon={group.icon} count={count} on={drink === group.id} onClick={() => chooseDrink(group.id)} />
          ))}
        </div>
      </section>

      <div className="grid gap-8 md:grid-cols-2 md:gap-6">
      {CITIES.map((c) => {
        const list = guide.breweries.filter((b) => b.area === c && makes(b, drink));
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
                    <BreweryRow brewery={b} tags={tagsOf(b)} chosen={drink} here={b.id === picked} onClick={() => pick(b.id)} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
      </div>
      <LocalNotice text={guide.notice} />
    </div>
  );
}

/** 지도 오른쪽 아래 범례 — 양조장 그림에 발자국이 겹친 모습과 뜻(탐방 · 체험이 되는 양조장). */
function VisitLegend() {
  return (
    <p className="flex items-center gap-2.5 rounded-card border border-gold/40 bg-hanji/95 py-2 pl-3 pr-4 text-xs font-semibold text-meok shadow-sm">
      <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-yuchae/20 text-meok shadow-sm">
        <BreweryIcon size={14} />
        <span className="absolute -left-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-dongbaek text-white">
          <Footprints size={9} strokeWidth={2.4} aria-hidden="true" />
        </span>
      </span>
      탐방 · 체험 가능 양조장
    </p>
  );
}

/** 술 종류 단추 — 갈래 그림(그 갈래 색) · 갈래 이름 · 빚는 양조장 수. */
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
function BreweryBadge({ size = "sm", visit = false }: { size?: "sm" | "lg"; visit?: boolean }) {
  return (
    <span className="relative shrink-0 rounded-full bg-white">
      {visit && (
        <span
          title="탐방 · 체험 가능"
          className="absolute -left-1 -top-1 z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-dongbaek text-white shadow-sm"
        >
          <Footprints size={11} strokeWidth={2.4} aria-hidden="true" />
        </span>
      )}
      <span className={`flex items-center justify-center rounded-full bg-yuchae/20 text-meok ${size === "lg" ? "h-16 w-16" : "h-11 w-11"}`}>
        <BreweryIcon size={size === "lg" ? 32 : 22} />
      </span>
    </span>
  );
}

/** 양조장 한 줄: 왼쪽은 그림 · 이름 · 마을과 지역, 오른쪽은 빚는 술의 갈래 꼬리표(고른 갈래는 금빛 테두리). */
function BreweryRow({
  brewery,
  tags,
  chosen,
  here,
  onClick,
}: {
  brewery: Brewery;
  tags: { group: SoolGroup; count: number }[];
  chosen: string;
  here: boolean;
  onClick: () => void;
}) {
  // 꼬리표는 둘까지 — 고른 갈래는 늘 앞에 두고, 셋 넘게 빚으면 둘째 꼬리표에 "외 (전체 − 2)종"을 붙입니다
  const ordered = [...tags].sort((a, b) => Number(b.group.id === chosen) - Number(a.group.id === chosen));
  const shown = ordered.slice(0, MAX_TAGS);
  const rest = ordered.length - shown.length;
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
        <BreweryBadge visit={!!brewery.visit} />
        <span className="min-w-0">
          <span className="block truncate font-serif text-base font-bold">{brewery.name}</span>
          <span className={`block text-xs ${here ? "text-hanji/70" : "text-muted"}`}>
            {brewery.town} · {regionOf(brewery.town, brewery.area)}
          </span>
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-2 sm:justify-end">
        {shown.map(({ group }, i) => (
          <GroupTag key={group.id} group={group} lit={chosen === group.id} more={i === shown.length - 1 ? rest : 0} />
        ))}
      </span>
    </button>
  );
}

/** 빚는 술의 갈래 꼬리표 — 갈래 그림 · 짧은 갈래 이름("제주 " 뗌). 더 있으면 같은 상자에 "외 N종". */
function GroupTag({ group, lit, more }: { group: SoolGroup; lit: boolean; more: number }) {
  const entry = drinkIcon(group.icon);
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
      <span className="font-bold text-meok">{shortDrinkName(group.name)}</span>
      {more > 0 && <span className="text-xs font-semibold text-muted">외 {more}종</span>}
    </span>
  );
}

function Detail({ brewery }: { brewery: Brewery }) {
  const known = brewery.address || brewery.phone || brewery.url;
  return (
    <div aria-live="polite" className="space-y-4 rounded-card border border-gold/40 bg-hanji p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <BreweryBadge size="lg" visit={!!brewery.visit} />
        <div className="flex-1 space-y-1">
          <p className="text-xs text-muted">
            {brewery.area} · {regionOf(brewery.town, brewery.area)} · {brewery.town}
          </p>
          <h2 className="font-serif text-xl font-bold text-meok">{brewery.name}</h2>
          <p className="text-sm text-muted">{brewery.note}</p>
        </div>
      </div>

      {brewery.products.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-serif text-sm font-semibold text-gold">대표 술</span>
          {brewery.products.map((p) => (
            <span key={p} className="rounded-pill bg-white px-2.5 py-0.5 text-xs font-semibold text-meok ring-1 ring-gold/30">
              {p}
            </span>
          ))}
        </div>
      )}

      <dl className="grid gap-2 border-t border-gold/30 pt-4 text-sm sm:grid-cols-2">
        {brewery.address && (
          <InfoRow icon={<MapPin size={15} />} label="주소">
            <a href={addressMapLink(brewery.address)} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {brewery.address}
              <span className="sr-only">(지도 새 창)</span>
            </a>
          </InfoRow>
        )}
        {brewery.phone && (
          <InfoRow icon={<Phone size={15} />} label="전화">
            <a href={telLink(brewery.phone)} className="hover:underline">
              {brewery.phone}
            </a>
          </InfoRow>
        )}
        {brewery.url && (
          <InfoRow icon={<Globe size={15} />} label="누리집">
            <a href={brewery.url} target="_blank" rel="noopener noreferrer" className="break-all hover:underline">
              {brewery.url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}
              <span className="sr-only">(새 창)</span>
            </a>
          </InfoRow>
        )}
        {brewery.visit && (
          <InfoRow icon={<Footprints size={15} />} label="방문">
            {brewery.visit}
          </InfoRow>
        )}
      </dl>

      <p className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          {known ? "주소 · 연락처는 공개 자료를 모은 것이라 바뀔 수 있어요. 가기 전에 꼭 전화나 지도로 확인하세요." : "주소 · 연락처는 아직 모으지 못했어요."}
        </span>
        <a
          href={osmLink(brewery.lat, brewery.lng)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-secondary hover:underline"
        >
          <MapPin size={13} aria-hidden="true" />
          대략의 위치 보기
          <span className="sr-only">(새 창)</span>
        </a>
      </p>
    </div>
  );
}

/** 방문 정보 한 줄 — 금빛 그림 · 이름(명조) · 내용. */
function InfoRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="flex w-16 shrink-0 items-center gap-1.5 font-serif font-semibold text-gold">
        <span aria-hidden="true">{icon}</span>
        {label}
      </dt>
      <dd className="min-w-0 text-meok">{children}</dd>
    </div>
  );
}
