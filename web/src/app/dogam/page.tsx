"use client";

// 탐라아라길(로컬상품) 샘플 — 제주 술 · 특산품 도감의 홈
// 주제를 낸 탐라아라길 양조장과 그 술을 첫 자리(主)에 두고, 기업의 세 낱말 "알기 · 찾기 · 경험하기"를
// 세 장(壹 · 貳 · 參)으로 나눠 각각의 화면으로 잇습니다.
// 도수 · 원료 같은 제품 정보는 회사에 확인하라는 조건이 있어, 양조장 소개에는 영상에 나온 것만 적었습니다.
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LOCAL_PAGES, LocalNav } from "@/components/local/LocalNav";
import { AgeNote, BuyButton, IconBadge, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { TopicHeader } from "@/components/TopicHeader";
import { drinkKinds, lineupItems, sealChar } from "@/lib/aragil";
import { drinkIcon, productIcon, type IconEntry } from "@/lib/localIcons";
import type { LocalCompany, LocalGuide } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";
import { useTopic } from "@/hooks/useTopic";

const FALLBACK = {
  company: "탐라아라길",
  field: "로컬상품",
  question: "양조장과 전통주를 사람들이 더 알고, 찾고, 경험하게 하려면?",
};

export default function LocalPage() {
  const topic = useTopic("local");
  const guide = useLocalGuide();

  return (
    <div className="space-y-8 md:space-y-12">
      <TopicHeader topic={topic ?? FALLBACK} title={topic?.title ?? "제주 술 · 특산품 도감"} />
      <LocalNav />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && (
        <>
          <LocalNotice text={guide.data.notice} />
          <Feature company={guide.data.company} />
          <Chapters guide={guide.data} />
        </>
      )}
    </div>
  );
}

// 主 — 이 도감의 주인공. 먹색 바탕에 창살 무늬, 술 이름마다 구매 단추를 붙입니다.
function Feature({ company }: { company: LocalCompany }) {
  return (
    <section aria-labelledby="aragil-feature" className="relative overflow-hidden rounded-card bg-meok px-6 py-12 text-hanji md:px-12 md:py-16">
      <div aria-hidden="true" className="aragil-lattice absolute inset-0 opacity-[0.08]" />
      <div className="relative grid gap-10 md:grid-cols-[1fr_auto]">
        <div className="space-y-6">
          <p className="text-xs font-semibold tracking-[0.4em] text-gold">主 · 이 도감의 주인공 · {company.where}</p>
          <h2 id="aragil-feature" className="font-serif text-4xl font-bold leading-tight md:text-5xl">
            {company.name}
          </h2>
          <p className="h-px w-16 bg-gold" aria-hidden="true" />
          <p className="max-w-xl font-serif leading-relaxed text-hanji/85">{company.name_story}</p>

          <div className="grid gap-4 sm:grid-cols-2">
            {company.lineup.map((group) => (
              <div key={group.group} className="space-y-3 rounded-card border border-gold/30 bg-white/5 p-4">
                <p className="font-serif text-sm font-semibold text-gold">{group.group}</p>
                <ul className="space-y-2">
                  {group.items.map((name) => (
                    <li key={name} className="flex items-center gap-3">
                      <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-md border border-gold/50 font-serif text-sm text-gold">
                        {sealChar(name)}
                      </span>
                      <span className="flex-1 font-serif">{name}</span>
                      <BuyButton company={company} name={name} compact dark />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/topics/local/brand"
              className="inline-flex items-center gap-2 rounded-pill border border-gold/60 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-gold hover:text-meok"
            >
              양조장 이야기 보기
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <BuyButton company={company} dark />
          </div>
          <AgeNote company={company} dark />
        </div>
        <p aria-hidden="true" className="hidden font-serif text-8xl leading-none text-gold/60 [writing-mode:vertical-rl] md:block">
          耽羅
        </p>
      </div>
    </section>
  );
}

// 세 장의 목차. 각 장이 무엇을 담았는지 지금 자료로 살짝 보여 주고, 눌러서 들어갑니다.
function Chapters({ guide }: { guide: LocalGuide }) {
  const [, , season, drinks, breweries] = LOCAL_PAGES;
  const blooming = guide.flowers.filter((f) => f.in_bloom);
  const inSeason = guide.products.filter((p) => p.in_season);
  const flowerSul = lineupItems(guide.company, "꽃술");
  return (
    <nav aria-labelledby="local-chapters" className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold tracking-[0.3em] text-gold">目次 · 목차</p>
        <h2 id="local-chapters" className="font-serif text-2xl font-bold text-meok md:text-3xl">
          알고 · 찾고 · 경험하기
        </h2>
        <p className="font-serif text-muted">꽃술 {flowerSul.length}종이 피어난 제주의 들판에서, 술잔이 놓인 양조장까지</p>
      </div>
      <ol className="grid gap-4 md:grid-cols-3">
        <ChapterCard page={season}>
          <p className="text-sm text-muted">{guide.month}월에 피는 꽃</p>
          <ul className="flex flex-wrap gap-1.5">
            {blooming.map((f) => (
              <li key={f.id} className="rounded-pill bg-dongbaek/10 px-2.5 py-0.5 text-xs font-semibold text-dongbaek">
                {f.name}
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">제철 특산품 {inSeason.length}가지</p>
          <IconRow items={inSeason.slice(0, 5).map((p) => ({ key: p.id, ...productIcon(p.kind) }))} />
        </ChapterCard>
        <ChapterCard page={drinks}>
          <p className="text-sm text-muted">
            제주 술 {guide.drinks.length}가지 · {drinkKinds(guide.drinks).length}갈래
          </p>
          <IconRow items={guide.drinks.map((d) => ({ key: d.id, ...drinkIcon(d.icon) }))} />
        </ChapterCard>
        <ChapterCard page={breweries}>
          <p className="text-sm text-muted">양조장 {guide.breweries.length}곳 · 제주시 · 서귀포시</p>
          <IconRow items={guide.breweries.map((b) => ({ key: b.id, ...drinkIcon(b.icon) }))} />
        </ChapterCard>
      </ol>
    </nav>
  );
}

function ChapterCard({ page, children }: { page: (typeof LOCAL_PAGES)[number]; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={page.href}
        className="group flex h-full flex-col gap-4 rounded-card border border-gold/30 bg-hanji p-6 transition-shadow hover:shadow-md"
      >
        <span className="flex items-baseline gap-3">
          <span aria-hidden="true" className="font-serif text-4xl text-gold">
            {page.mark}
          </span>
          <span>
            <span className="block font-serif text-xl font-bold text-meok">{page.label}</span>
            <span className="block text-sm text-muted">{page.line}</span>
          </span>
        </span>
        <span className="h-px w-full bg-gold/30" aria-hidden="true" />
        <div className="space-y-3">{children}</div>
        <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-meok group-hover:underline">
          들어가기
          <ArrowRight size={16} aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}

function IconRow({ items }: { items: (IconEntry & { key: string })[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <IconBadge key={item.key} icon={item.icon} tone={item.tone} label={item.label} size="sm" />
      ))}
    </div>
  );
}
