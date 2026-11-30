"use client";

// 탐라아라길 양조장 소개 · 홍보 화면 (학습용 샘플)
// 회사가 다루는 술(꽃술 3종 · 푸드페어링 4종)을 목차의 중심에 두었습니다.
// 술 이름 · 양조장 이야기는 서버(/topics/local 의 company)에서 받고, 맛 · 원료 같은 제품 정보는
// 회사에 확인하라는 조건이 있어 아직 적지 않습니다. 그 자리는 "준비 중" 으로 비워 둡니다.
// 술마다 구매 단추(가방 그림)를 붙였습니다. 공식 구매처를 받기 전에는 쇼핑 검색으로 잇습니다.
import { LocalNav } from "@/components/local/LocalNav";
import { AgeNote, BuyButton, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { FLOWER_TONES, PAIRING_TONES, lineupItems, sealChar, toneAt, type Tone } from "@/lib/aragil";
import type { LocalCompany } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

// 이 화면의 두 장. 도감 전체의 차례(壹 · 貳 · 參)와 헷갈리지 않게 꽃(花) · 맛(味)으로 표시합니다.
const CHAPTERS = [
  { id: "flower", no: "花", keyword: "꽃술", title: "꽃술", line: "제주의 계절을 한 잔에 담습니다" },
  { id: "pairing", no: "味", keyword: "푸드페어링", title: "푸드페어링", line: "제주의 맛 곁에 놓일 한 잔" },
] as const;

export default function AragilPage() {
  const guide = useLocalGuide();

  return (
    <div className="space-y-10 md:space-y-14">
      <LocalNav />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && (
        <>
          {/* 학습용 표시와 음주 나이 안내는 늘 맨 위에 둡니다 */}
          <div className="-mt-4 md:-mt-8">
            <LocalNotice text={guide.data.notice} />
          </div>
          <Brand company={guide.data.company} />
        </>
      )}
    </div>
  );
}

function Brand({ company }: { company: LocalCompany }) {
  const flowers = lineupItems(company, CHAPTERS[0].keyword);
  const pairings = lineupItems(company, CHAPTERS[1].keyword);
  return (
    <>
      <Hero company={company} />
      <Contents chapters={[flowers, pairings]} />
      <Chapter chapter={CHAPTERS[0]} count={flowers.length}>
        <ul className="grid gap-4 sm:grid-cols-3">
          {flowers.map((name, i) => (
            <FlowerCard key={name} company={company} name={name} tone={toneAt(FLOWER_TONES, i)} />
          ))}
        </ul>
      </Chapter>
      <Chapter chapter={CHAPTERS[1]} count={pairings.length}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pairings.map((name, i) => (
            <PairingCard key={name} company={company} name={name} tone={toneAt(PAIRING_TONES, i)} />
          ))}
        </ul>
      </Chapter>
      <History company={company} />
    </>
  );
}

// 첫 화면: 먹색 바탕에 옅은 창살 무늬, 오른쪽에 세로로 쓴 옛 이름 "耽羅"(탐라).
function Hero({ company }: { company: LocalCompany }) {
  return (
    <section className="relative overflow-hidden rounded-card bg-meok px-6 py-14 text-hanji md:px-12 md:py-20">
      <div aria-hidden="true" className="aragil-lattice absolute inset-0 opacity-[0.08]" />
      <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div className="space-y-6">
          <p className="text-xs font-semibold tracking-[0.4em] text-gold">{company.where} · 전통주 양조장</p>
          <h1 className="font-serif text-4xl font-bold leading-tight md:text-6xl">{company.name}</h1>
          <p className="h-px w-16 bg-gold" aria-hidden="true" />
          <p className="max-w-lg font-serif leading-relaxed text-hanji/85">{company.name_story}</p>
          <div className="flex flex-wrap gap-2">
            <BuyButton company={company} dark />
            {CHAPTERS.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                className="inline-flex items-center gap-2 rounded-pill border border-gold/60 px-5 py-2.5 text-sm font-semibold text-hanji transition-colors hover:bg-gold hover:text-meok"
              >
                <span className="font-serif text-gold">{c.no}</span>
                {c.title}
              </a>
            ))}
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

// 이 화면의 중심 — 양조장이 다루는 술의 목차.
function Contents({ chapters }: { chapters: string[][] }) {
  return (
    <nav aria-labelledby="aragil-contents" className="rounded-card border border-gold/40 bg-hanji p-6 md:p-10">
      <p className="text-xs font-semibold tracking-[0.3em] text-gold">目次 · 목차</p>
      <h2 id="aragil-contents" className="mt-2 font-serif text-2xl font-bold text-meok md:text-3xl">
        탐라아라길이 빚는 술
      </h2>
      <ol className="mt-8 grid gap-8 md:grid-cols-2 md:gap-0 md:divide-x md:divide-gold/30">
        {CHAPTERS.map((c, i) => (
          <li key={c.id} className={i === 0 ? "md:pr-10" : "md:pl-10"}>
            <a href={`#${c.id}`} className="group flex items-baseline gap-4">
              <span className="font-serif text-4xl text-gold">{c.no}</span>
              <span className="space-y-1">
                <span className="block font-serif text-xl font-bold text-meok group-hover:underline">
                  {c.title} {chapters[i].length}종
                </span>
                <span className="block text-sm text-muted">{c.line}</span>
              </span>
            </a>
            <ul className="mt-4 space-y-2 border-t border-gold/30 pt-4 pl-14">
              {chapters[i].map((name, n) => (
                // 옛 목차처럼 이름과 차례 번호 사이를 점선으로 잇습니다
                <li key={name} className="flex items-baseline gap-2 font-serif text-meok">
                  <span>{name}</span>
                  <span aria-hidden="true" className="flex-1 border-b border-dotted border-gold/50" />
                  <span className="text-sm text-gold">{n + 1}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Chapter({
  chapter,
  count,
  children,
}: {
  chapter: (typeof CHAPTERS)[number];
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section id={chapter.id} className="scroll-mt-24 space-y-6">
      <header className="flex items-end gap-4 border-b border-gold/40 pb-4">
        <span aria-hidden="true" className="font-serif text-5xl leading-none text-gold">
          {chapter.no}
        </span>
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-bold text-meok md:text-3xl">
            {chapter.title} {count}종
          </h2>
          <p className="font-serif text-muted">{chapter.line}</p>
        </div>
      </header>
      {count > 0 ? children : <p className="text-sm text-muted">소개할 술을 준비하고 있어요.</p>}
    </section>
  );
}

// 꽃술: 족자처럼 세로로 긴 카드. 꽃 무늬와 이름 첫 글자를 새긴 도장으로 꾸미고, 오른쪽 위에 구매 단추.
function FlowerCard({ company, name, tone }: { company: LocalCompany; name: string; tone: Tone }) {
  return (
    <li className="relative flex min-h-96 flex-col overflow-hidden rounded-card border border-gold/30 bg-hanji p-6">
      <FlowerMark className={`absolute -right-10 -top-10 h-48 w-48 opacity-15 ${tone.accent}`} />
      <div className="relative flex items-start justify-between">
        <Seal char={sealChar(name)} tone={tone} />
        <BuyButton company={company} name={name} compact />
      </div>
      <div className="mt-auto space-y-4">
        <h3 className={`font-serif text-3xl font-bold ${tone.accent}`}>{name}</h3>
        <p className="h-px w-10 bg-gold" aria-hidden="true" />
        <Coming label="이 꽃술의 이야기를 빚고 있어요" />
      </div>
    </li>
  );
}

// 푸드페어링: 위에 색 띠와 술잔 무늬(겹친 동그라미), 아래에 이름과 "어울리는 음식" 자리.
function PairingCard({ company, name, tone }: { company: LocalCompany; name: string; tone: Tone }) {
  return (
    <li className="overflow-hidden rounded-card border border-gold/30 bg-surface">
      <div className={`relative flex h-36 items-center justify-center ${tone.bg} ${tone.text}`}>
        <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute h-32 w-32 opacity-25">
          {[44, 34, 24, 14].map((r) => (
            <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth="0.8" />
          ))}
        </svg>
        <span className="relative font-serif text-4xl font-bold">{sealChar(name)}</span>
      </div>
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif text-xl font-bold text-meok">{name}</h3>
          <BuyButton company={company} name={name} compact />
        </div>
        <p className="text-xs font-semibold tracking-widest text-gold">어울리는 음식</p>
        <Coming label="함께 놓일 제주의 맛을 고르고 있어요" />
      </div>
    </li>
  );
}

function History({ company }: { company: LocalCompany }) {
  return (
    <section className="grid gap-8 rounded-card bg-meok px-6 py-12 text-hanji md:grid-cols-[1fr_2fr] md:px-12">
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-[0.3em] text-gold">이야기</p>
        <h2 className="font-serif text-2xl font-bold md:text-3xl">양조장의 시간</h2>
      </div>
      <div className="space-y-6">
        <ol className="space-y-5 border-l border-gold/50 pl-6">
          {company.history.map((line) => (
            <li key={line} className="relative font-serif leading-relaxed text-hanji/90">
              <span aria-hidden="true" className="absolute -left-[29px] top-2 h-2 w-2 rounded-full bg-gold" />
              {line}
            </li>
          ))}
        </ol>
        <p className="text-xs text-hanji/60">
          {company.confirm} (출처: {company.source})
        </p>
      </div>
    </section>
  );
}

function Seal({ char, tone }: { char: string; tone: Tone }) {
  return (
    <span
      aria-hidden="true"
      className={`relative flex h-14 w-14 items-center justify-center rounded-md font-serif text-2xl font-bold shadow-sm ${tone.bg} ${tone.text}`}
    >
      {char}
    </span>
  );
}

/** 아직 넣지 않은 내용 자리. 글 대신 옅은 줄을 깔아 "곧 채워질 자리"로 보이게 합니다. */
function Coming({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="font-serif text-sm text-muted">{label}</p>
      <div aria-hidden="true" className="space-y-1.5">
        <p className="h-1.5 w-full rounded-pill bg-line" />
        <p className="h-1.5 w-3/4 rounded-pill bg-line" />
      </div>
      <p className="text-xs font-semibold tracking-widest text-gold">곧 소개합니다</p>
    </div>
  );
}

// 다섯 꽃잎 무늬. currentColor 를 써서 카드마다 꽃술의 색으로 칠해집니다.
function FlowerMark({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse key={deg} cx="50" cy="27" rx="15" ry="22" fill="currentColor" transform={`rotate(${deg} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="8" fill="currentColor" />
    </svg>
  );
}
