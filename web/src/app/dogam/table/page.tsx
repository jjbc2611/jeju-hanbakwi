"use client";

// 06 즐기기 — 제주 술을 즐기는 두 갈래.
//   오프라인(위): 제주 전통주를 맛볼 수 있는 축제 · 행사, 구매처 · 프로모션을 하는 음식점(그림 지도에 표시)
//   온라인(아래): 제주 술을 사거나 찾아보는 사이트
// 술 곁들이는 음식점은 01 나의 제주술 · 음식으로 찾기 아래로 옮겼습니다.
// 실제 행사 하나 말고는 예시 자료라서, 화면은 enjoy.notice 를 늘 함께 보여 줍니다.
import { ArrowUpRight, CalendarDays, Globe, Store } from "lucide-react";
import { ImagePending } from "@/components/local/enjoy/ImagePending";
import { Promotions } from "@/components/local/enjoy/Promotions";
import { AgeNote, BuyButton, ChapterHead, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import type { EnjoyFestival, EnjoyOnline, LocalGuide } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

export default function TablePage() {
  const guide = useLocalGuide();
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 md:space-y-10 md:py-14">
      <ChapterHead as="h1" mark="06" title="즐기기 · 제주 술을 만나는 곳" line="가서 맛보고, 집에서 받아 보는 제주의 한 잔" />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Enjoy guide={guide.data} />}
    </div>
  );
}

function Enjoy({ guide }: { guide: LocalGuide }) {
  const enjoy = guide.enjoy;
  if (!enjoy || (enjoy.festivals.length === 0 && enjoy.promotions.length === 0 && enjoy.online.length === 0)) {
    return <p className="text-sm text-muted">소개할 행사와 구매처를 준비하고 있어요.</p>;
  }
  return (
    <div className="space-y-20 md:space-y-28">
      <div className="space-y-3">
        <LocalNotice text={guide.notice} />
        {enjoy.notice && (
          <p role="note" className="rounded-card border border-dashed border-gold/60 bg-gold/10 px-4 py-3 text-sm text-bam">
            <span className="font-semibold text-dongbaek">예시 자료 · </span>
            {enjoy.notice}
          </p>
        )}
      </div>

      <section aria-labelledby="enjoy-offline" className="space-y-12 md:space-y-16">
        <PartHead id="enjoy-offline" mark="I" eyebrow="오프라인" title="가서 맛보기" line="제주 전통주를 맛볼 수 있는 축제 · 행사와 구매처 · 프로모션" />
        {enjoy.festivals.length > 0 && <Festivals festivals={enjoy.festivals} />}
        {enjoy.promotions.length > 0 && (
          <div className="space-y-5">
            <SectionTitle icon={Store}>제주 전통주 구매처 &amp; 프로모션</SectionTitle>
            <Promotions guide={guide} promotions={enjoy.promotions} />
          </div>
        )}
      </section>

      <section aria-labelledby="enjoy-online" className="space-y-10">
        <PartHead id="enjoy-online" mark="II" eyebrow="온라인" title="집에서 받아 보기" line="제주 술을 사거나 찾아보는 곳" />
        <Online guide={guide} sites={enjoy.online} />
      </section>
    </div>
  );
}

/** 오프라인 · 온라인 머리 — 장 머리(ChapterHead)보다 한 단계 작게. */
function PartHead({ id, mark, eyebrow, title, line }: { id: string; mark: string; eyebrow: string; title: string; line: string }) {
  return (
    <div className="flex items-end gap-6 border-b border-gold/40 pb-4">
      <span aria-hidden="true" className="pl-1 pr-1 font-serif text-5xl italic leading-none text-gold md:pr-2">
        {mark}
      </span>
      <div>
        <p className="text-xs font-semibold tracking-[0.12em] text-gold">{eyebrow}</p>
        <h2 id={id} className="mt-0.5 font-serif text-2xl font-bold text-meok md:text-[1.75rem]">
          {title}
        </h2>
        <p className="mt-1 font-serif text-sm text-muted md:text-[15px]">{line}</p>
      </div>
    </div>
  );
}

type Credit = EnjoyFestival["credit"];

function Photo({ src, credit, className }: { src: string; credit: Credit; className: string }) {
  return (
    <figure className={`relative overflow-hidden bg-hanji ${className}`}>
      {/* 사진이 없는 예시는 "이미지 준비중". 있는 것은 무료 사진이라 제주에서 찍은 것이 아닐 수 있어요 */}
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <ImagePending size="sm" className="h-full w-full" />}
      {credit && (
        <figcaption className="absolute bottom-1.5 right-2 rounded bg-meok/60 px-1.5 py-0.5 text-[10px] text-hanji/85">
          사진 {credit.author} · {credit.license}
        </figcaption>
      )}
    </figure>
  );
}

function SectionTitle({ icon: Icon, children }: { icon: typeof Store; children: string }) {
  return (
    <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-meok">
      <Icon size={20} className="text-gold" aria-hidden="true" />
      {children}
    </h3>
  );
}

// 축제 · 행사 — 확인한 실제 행사는 먹색 큰 카드, 예시는 한지색 작은 카드.
function Festivals({ festivals }: { festivals: EnjoyFestival[] }) {
  const real = festivals.filter((f) => !f.dummy);
  const examples = festivals.filter((f) => f.dummy);
  return (
    <div className="space-y-3">
      <SectionTitle icon={CalendarDays}>축제 · 행사</SectionTitle>
      {real.map((f) => (
        <article key={f.id} className="relative isolate grid overflow-hidden rounded-card bg-meok text-hanji md:grid-cols-[13rem_1fr]">
          <div aria-hidden="true" className="aragil-lattice absolute inset-0 -z-10 opacity-[0.07]" />
          {/* 공식 포스터는 글자가 많아 잘리면 안 되므로, 한지색 바탕 위에 통째로 보여 줍니다 */}
          <Photo src={f.image} credit={f.credit} className="aspect-[4/5] max-h-72 w-full md:aspect-auto md:h-full md:max-h-none [&_img]:object-contain" />
          <div className="space-y-3 p-5 md:p-6">
            <p className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-pill bg-gold px-2.5 py-0.5 font-bold text-meok">실제 행사</span>
              {f.status && <span className="rounded-pill border border-hanji/30 px-2.5 py-0.5 text-hanji/70">{f.status}</span>}
            </p>
            <h4 className="font-serif text-xl font-bold leading-snug [word-break:keep-all] md:text-2xl">{f.name}</h4>
            <p className="font-serif text-sm leading-relaxed text-hanji/80 [word-break:keep-all]">{f.summary}</p>
            <dl className="space-y-1 text-sm">
              <div className="flex gap-3">
                <dt className="w-10 shrink-0 text-gold-light">언제</dt>
                <dd>{f.when}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-10 shrink-0 text-gold-light">어디</dt>
                <dd>{f.place}</dd>
              </div>
            </dl>
            <ul className="flex flex-wrap gap-1.5" aria-label="프로그램">
              {f.programs.map((p) => (
                <li key={p} className="rounded-pill bg-hanji/10 px-2.5 py-0.5 text-xs">
                  {p}
                </li>
              ))}
            </ul>
            {f.source_url && (
              <a
                href={f.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-pill bg-gold px-4 py-2 text-[13px] font-semibold text-meok transition-colors hover:bg-hanji"
              >
                {f.source}에서 자세히 보기
                <ArrowUpRight size={16} aria-hidden="true" />
                <span className="sr-only">(새 창)</span>
              </a>
            )}
          </div>
        </article>
      ))}
      {examples.length > 0 && (
        <ul className="grid gap-3 md:grid-cols-2">
          {examples.map((f) => (
            <li key={f.id} className="grid grid-cols-[6.5rem_1fr] overflow-hidden rounded-card bg-surface ring-1 ring-gold/30">
              <Photo src={f.image} credit={null} className="h-full min-h-24" />
              <div className="space-y-1 p-3">
                <span className="rounded-pill bg-gold/15 px-2 py-0.5 text-[11px] font-semibold text-bam">예시</span>
                <h4 className="font-serif text-[15px] font-bold leading-snug text-meok [word-break:keep-all]">{f.name}</h4>
                <p className="text-xs text-muted">
                  {f.when} · {f.place}
                </p>
                <p className="line-clamp-2 text-[13px] leading-relaxed text-ink [word-break:keep-all]">{f.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// 온라인 — 이 도감의 양조장(탐라아라길) 구매 단추를 맨 앞에, 그 뒤로 사이트. 주소가 없는 예시는 "준비 중"으로 흐리게.
function Online({ guide, sites }: { guide: LocalGuide; sites: EnjoyOnline[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <article className="relative isolate flex flex-col gap-4 overflow-hidden rounded-card bg-meok p-6 text-hanji md:row-span-2 md:p-8">
        <div aria-hidden="true" className="aragil-lattice absolute inset-0 -z-10 opacity-[0.07]" />
        <p className="text-xs font-semibold tracking-[0.12em] text-gold-light">이 도감의 양조장</p>
        <h3 className="font-serif text-3xl font-bold">{guide.company.name}</h3>
        <p className="font-serif leading-relaxed text-hanji/75">{guide.company.name_story}</p>
        <div className="mt-auto space-y-3">
          <BuyButton company={guide.company} dark />
          <AgeNote company={guide.company} dark />
        </div>
      </article>
      {sites.map((s) => (
        <SiteCard key={s.id} site={s} />
      ))}
    </div>
  );
}

function SiteCard({ site }: { site: EnjoyOnline }) {
  const inner = (
    <>
      <span className="flex items-start justify-between gap-3">
        <span className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-meok text-gold-light">
            <Globe size={20} aria-hidden="true" />
          </span>
          <span>
            <span className="block font-serif text-lg font-bold text-meok">{site.name}</span>
            <span className="mt-0.5 block text-[13px] text-gold">{site.kind}</span>
          </span>
        </span>
        {site.url ? (
          <ArrowUpRight size={20} aria-hidden="true" className="shrink-0 text-gold" />
        ) : (
          <span className="shrink-0 rounded-pill bg-line px-2.5 py-0.5 text-[11px] font-semibold text-muted">준비 중</span>
        )}
      </span>
      <span className="block text-[15px] leading-relaxed text-muted [word-break:keep-all]">{site.note}</span>
      {site.drinks.length > 0 && (
        <span className="flex flex-wrap gap-1.5">
          {site.drinks.map((d) => (
            <span key={d} className="rounded-pill bg-hanji px-2.5 py-0.5 text-xs text-meok ring-1 ring-gold/30">
              {d}
            </span>
          ))}
        </span>
      )}
    </>
  );
  const box = "flex h-full flex-col gap-3.5 rounded-card border bg-surface p-6";
  return site.url ? (
    <a href={site.url} target="_blank" rel="noopener noreferrer" className={`${box} border-gold/40 transition-colors hover:border-gold`}>
      {inner}
      <span className="sr-only">(새 창)</span>
    </a>
  ) : (
    <div className={`${box} border-dashed border-gold/40 opacity-75`}>{inner}</div>
  );
}
