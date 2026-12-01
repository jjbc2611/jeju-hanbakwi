"use client";

// 제주 술 · 특산품 도감 — 홈
// 한 화면에서 도감 전체를 맛보게 하고, 각 장(主 · 壹 · 貳 · 參)으로 들어가게 합니다.
//   첫 화면(무엇을 담은 곳인지) → 학습용 · 음주 안내 → 主 탐라아라길(이 도감의 주인공, 구매 단추)
//   → 壹 이 달의 제주(꽃 · 제철 특산품) → 貳 제주 술 도감(그림 카드) → 參 양조장 지도 → 맺음(구매로 이어 주기)
// 도수 · 원료 같은 제품 정보는 회사에 확인하라는 조건이 있어, 탐라아라길의 술은 이름과 구매 단추만 둡니다.
// 제주다움은 직접 그린 그림(JejuScenes — 한라산 · 오름 · 동백 · 초가 · 돌하르방)으로 냅니다. 사진이 아니라 저작권 걱정이 없습니다.
import { useMemo, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { JejuMap, type MapPoint } from "@/components/local/JejuMap";
import { CamelliaGyul, Choga, Dolhareubang, JejuLandscape, Onggi } from "@/components/local/JejuScenes";
import { AgeNote, BuyButton, IconBadge, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { bloomFirst, drinkKinds, sealChar } from "@/lib/aragil";
import { DOGAM, DOGAM_PAGES } from "@/lib/brand";
import { drinkIcon, productIcon } from "@/lib/localIcons";
import { seasonText } from "@/lib/topics";
import type { LocalCompany, LocalGuide } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

const [ARAGIL, SEASON, DRINKS, BREWERIES] = DOGAM_PAGES;

export default function DogamHome() {
  const guide = useLocalGuide();
  return (
    <>
      <Hero guide={guide.data} />
      <div className="mx-auto max-w-6xl space-y-20 px-4 pt-8 md:space-y-28">
        {guide.loading && <Loading />}
        {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
        {guide.data && (
          <>
            <LocalNotice text={guide.data.notice} />
            <Aragil company={guide.data.company} />
            <ThisMonth guide={guide.data} />
            <Drinks guide={guide.data} />
            <Breweries guide={guide.data} />
            <Closing company={guide.data.company} />
          </>
        )}
      </div>
    </>
  );
}

// 첫 화면 — 화면 폭을 다 쓰는 먹색 띠. 자료가 오기 전에도 글은 바로 보이고, 숫자만 자료가 오면 채워집니다.
function Hero({ guide }: { guide: LocalGuide | null }) {
  const stats = guide
    ? [
        { label: "제주 술", value: guide.drinks.length, unit: "가지" },
        { label: "제철 특산품", value: guide.products.length, unit: "가지" },
        { label: "양조장", value: guide.breweries.length, unit: "곳" },
      ]
    : [];
  return (
    <section className="relative overflow-hidden bg-meok text-hanji">
      <div aria-hidden="true" className="aragil-lattice absolute inset-0 opacity-[0.07]" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-4 pt-16 md:grid-cols-[1fr_auto] md:items-end md:pb-8 md:pt-28">
        <div className="space-y-7">
          <p className="text-xs font-semibold tracking-[0.4em] text-gold">
            {guide ? `${guide.month}월의 제주` : "제주의 열두 달"} · {DOGAM.mark}
          </p>
          <h1 className="font-serif text-5xl font-bold leading-[1.15] md:text-7xl">
            제주의 계절을,
            <br />
            <span className="text-gold">한 잔에.</span>
          </h1>
          <p className="h-px w-20 bg-gold" aria-hidden="true" />
          <p className="max-w-xl font-serif text-lg leading-relaxed text-hanji/80">
            꽃이 피는 달을 따라 빚은 술, 그 곁에 놓일 제철의 맛.
            <br className="hidden md:block" /> 섬의 술과 특산품을 알고 · 찾고 · 경험하는 도감입니다.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={ARAGIL.href}
              className="inline-flex items-center gap-2 rounded-pill bg-gold px-6 py-3 text-sm font-semibold text-meok transition-colors hover:bg-hanji"
            >
              탐라아라길의 술 보기
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              href={SEASON.href}
              className="inline-flex items-center gap-2 rounded-pill border border-gold/60 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
            >
              이 달의 꽃 보기
            </Link>
          </div>
          {stats.length > 0 && (
            <dl className="flex flex-wrap gap-x-10 gap-y-4 border-t border-gold/20 pt-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="text-xs text-hanji/60">{s.label}</dt>
                  <dd className="font-serif text-3xl font-bold text-gold">
                    {s.value}
                    <span className="ml-1 text-sm text-hanji/70">{s.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <p aria-hidden="true" className="hidden font-serif text-9xl leading-none text-gold/50 [writing-mode:vertical-rl] md:block">
          耽羅
        </p>
      </div>
      {/* 섬 풍경(달 · 한라산 · 오름 · 성산일출봉 · 바다)을 글 아래에 둡니다. 산꼭대기만 글 쪽으로 살짝 올라오게 겹칩니다.
          좁은 화면은 그림을 덜 납작하게(5:2) 보이고 양 끝을 잘라 한라산이 가운데 오게 합니다 */}
      <JejuLandscape className="pointer-events-none relative -mt-4 block aspect-[5/2] w-full md:-mt-20 md:aspect-[15/4]" />
    </section>
  );
}

/** 장 머리: 한자 차례 · 명조체 제목 · 한 줄, 오른쪽에 제주 그림(있으면)과 "모두 보기" 링크. */
function SectionHead({ page, title, line, art }: { page: (typeof DOGAM_PAGES)[number]; title: string; line: string; art?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-gold/40 pb-4">
      <div className="flex items-end gap-4">
        <span aria-hidden="true" className="font-serif text-5xl leading-none text-gold">
          {page.mark}
        </span>
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-[0.3em] text-gold">{page.label}</p>
          <h2 className="font-serif text-2xl font-bold text-meok md:text-3xl">{title}</h2>
          <p className="font-serif text-muted">{line}</p>
        </div>
      </div>
      <div className="flex items-end gap-5">
        {art && <div className="hidden sm:block">{art}</div>}
        <Link href={page.href} className="inline-flex items-center gap-1 text-sm font-semibold text-meok hover:underline">
          모두 보기
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

// 主 — 이 도감의 주인공. 술 이름마다 구매 단추를 붙입니다.
function Aragil({ company }: { company: LocalCompany }) {
  return (
    <section className="space-y-8">
      <SectionHead page={ARAGIL} title={company.name} line={company.name_story} art={<Onggi className="h-16 w-auto" />} />
      <div className="grid gap-4 md:grid-cols-2">
        {company.lineup.map((group, g) => (
          <div key={group.group} className={`space-y-4 rounded-card p-6 ${g === 0 ? "bg-hanji ring-1 ring-gold/30" : "bg-meok text-hanji"}`}>
            <p className={`font-serif text-lg font-bold ${g === 0 ? "text-meok" : "text-gold"}`}>{group.group}</p>
            <ul className="space-y-3">
              {group.items.map((name) => (
                <li key={name} className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 items-center justify-center rounded-md border font-serif ${
                      g === 0 ? "border-gold/50 text-gold" : "border-gold/40 text-gold"
                    }`}
                  >
                    {sealChar(name)}
                  </span>
                  <span className="flex-1 font-serif text-lg">{name}</span>
                  <BuyButton company={company} name={name} compact dark={g === 1} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <AgeNote company={company} />
    </section>
  );
}

// 壹 — 이 달의 제주. 지금 피는 꽃과 지금 제철인 특산품만 골라 보여 줍니다.
function ThisMonth({ guide }: { guide: LocalGuide }) {
  const flowers = bloomFirst(guide.flowers).filter((f) => f.in_bloom);
  const products = guide.products.filter((p) => p.in_season);
  return (
    <section className="space-y-8">
      <SectionHead
        page={SEASON}
        title={`${guide.month}월의 제주`}
        line="꽃이 먼저 계절을 알려 줍니다"
        art={<CamelliaGyul className="h-24 w-auto" />}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <ul className="space-y-3">
          {flowers.map((f) => (
            <li key={f.id} className="rounded-card border border-gold/30 bg-hanji p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-xl font-bold text-meok">{f.name}</h3>
                <span className="text-xs font-semibold text-gold">{seasonText(f.months)}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.story}</p>
              {f.aragil && <p className="mt-3 text-xs font-semibold text-dongbaek">탐라아라길 꽃술 · {f.aragil}</p>}
            </li>
          ))}
        </ul>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {products.map((p) => {
            const entry = productIcon(p.kind);
            return (
              <li key={p.id}>
                <Link
                  href={SEASON.href}
                  className="flex h-full flex-col gap-2 rounded-card border border-gold/30 bg-surface p-4 transition-colors hover:border-gold"
                >
                  <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="sm" />
                  <span className="font-serif font-bold text-meok">{p.name}</span>
                  <span className="text-xs text-muted">
                    {p.kind} · {p.area}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// 貳 — 제주 술 도감. 술마다 아기자기한 그림 카드로, 누르면 도감으로 들어갑니다.
function Drinks({ guide }: { guide: LocalGuide }) {
  return (
    <section className="space-y-8">
      <SectionHead page={DRINKS} title="제주 술 도감" line={`섬의 곡식과 열매가 술이 되기까지 · ${drinkKinds(guide.drinks).length}갈래`} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {guide.drinks.map((d) => {
          const entry = drinkIcon(d.icon);
          return (
            <li key={d.id}>
              <Link
                href={DRINKS.href}
                className="flex h-full flex-col items-center gap-3 rounded-card border border-gold/30 bg-surface px-3 py-6 text-center transition-transform hover:-translate-y-1"
              >
                <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="lg" />
                <span className="font-serif font-bold text-meok">{d.name}</span>
                <span className={`rounded-pill px-2 py-0.5 text-[11px] font-semibold ${entry.tone.soft} ${entry.tone.ink}`}>{d.kind}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// 參 — 양조장 지도. 그림을 누르면 양조장 찾아가기 화면으로 갑니다.
function Breweries({ guide }: { guide: LocalGuide }) {
  const router = useRouter();
  const points: MapPoint[] = useMemo(
    () => guide.breweries.map((b) => ({ id: b.id, name: b.name, lat: b.lat, lng: b.lng, entry: drinkIcon(b.icon) })),
    [guide.breweries],
  );
  return (
    <section className="space-y-8">
      <SectionHead page={BREWERIES} title="양조장 찾아가기" line="술이 익어 가는 마을로" art={<Choga className="h-16 w-auto" />} />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-center">
        <JejuMap points={points} selected={null} dimmed={() => false} onPick={() => router.push(BREWERIES.href)} />
        <ul className="space-y-2">
          {guide.breweries.map((b) => {
            const entry = drinkIcon(b.icon);
            return (
              <li key={b.id} className="flex items-center gap-3 border-b border-gold/20 pb-2">
                <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="sm" />
                <span className="flex-1 font-serif font-bold text-meok">{b.name}</span>
                <span className="text-xs text-muted">{b.area}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// 맺음 — 다 둘러본 사람을 구매로 이어 줍니다.
function Closing({ company }: { company: LocalCompany }) {
  return (
    <section className="relative overflow-hidden rounded-card bg-hanji px-6 pb-14 pt-14 text-center ring-1 ring-gold/30 md:pb-20 md:pt-20">
      {/* 마을 어귀를 지키는 돌하르방 한 쌍이 양쪽에서 맞이합니다 */}
      <Dolhareubang className="absolute bottom-0 left-4 hidden h-40 w-auto md:block lg:left-10 lg:h-52" />
      <Dolhareubang className="absolute bottom-0 right-4 hidden h-40 w-auto -scale-x-100 md:block lg:right-10 lg:h-52" />
      <p aria-hidden="true" className="font-serif text-6xl text-gold/40">
        {DOGAM.seal}
      </p>
      <h2 className="mt-4 font-serif text-3xl font-bold text-meok md:text-4xl">한 잔의 이야기, 곧 이어집니다</h2>
      <p className="mx-auto mt-3 max-w-lg font-serif text-muted">
        {company.name}의 꽃술과 푸드페어링을 먼저 만나 보세요.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <BuyButton company={company} />
        <Link
          href={ARAGIL.href}
          className="inline-flex items-center gap-2 rounded-pill border border-meok/30 px-5 py-2.5 text-sm font-semibold text-meok transition-colors hover:bg-white"
        >
          양조장 이야기
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className="mt-6">
        <AgeNote company={company} />
      </div>
    </section>
  );
}
