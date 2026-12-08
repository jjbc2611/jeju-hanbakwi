"use client";

// 탐라아라길 양조장 소개 · 홍보 화면 (학습용 샘플)
// 첫 화면 다음에 회사가 다루는 술(꽃술 3종 · 푸드페어링 4종)을 놓고, 맨 아래에 양조장의 시간(내력)을 둡니다.
// 술 이름 · 양조장 이야기는 서버(/topics/local 의 company)에서 받고, 맛 · 원료 같은 제품 정보는
// 회사에 확인하라는 조건이 있어 아직 적지 않습니다. 그 자리는 "준비 중" 으로 비워 둡니다.
// 술마다 구매 단추(가방 그림)를 붙였습니다. 공식 구매처를 받기 전에는 쇼핑 검색으로 잇습니다.
import { AgeNote, BuyButton, LocalNotice, Seal } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { FLOWER_TONES, PAIRING_TONES, historyMark, lineupItems, sealChar, toneAt, type Tone } from "@/lib/aragil";
import type { LocalCompany } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

// 이 화면의 두 장. 장 머리에는 차례 번호를 씁니다(한자는 어지러워 보여 쓰지 않습니다).
const CHAPTERS = [
  { id: "flower", no: "01", keyword: "꽃술", title: "꽃술", line: "제주의 계절을 한 잔에 담습니다" },
  { id: "pairing", no: "02", keyword: "푸드페어링", title: "푸드페어링", line: "제주의 맛 곁에 놓일 한 잔" },
] as const;

export default function AragilPage() {
  const guide = useLocalGuide();

  return (
    <div className="mx-auto max-w-6xl space-y-8 md:space-y-12 px-4 py-8 md:py-12">
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && (
        <>
          {/* 학습용 표시와 음주 나이 안내는 늘 맨 위에 둡니다 */}
          <LocalNotice text={guide.data.notice} />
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

// 첫 화면: 먹색 바탕에 옅은 창살 무늬, 오른쪽에 세로로 쓴 옛 이름 "탐라".
function Hero({ company }: { company: LocalCompany }) {
  return (
    <section className="relative overflow-hidden rounded-card bg-meok px-6 py-10 text-hanji md:px-12 md:py-12">
      <div aria-hidden="true" className="aragil-lattice absolute inset-0 opacity-[0.08]" />
      <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div className="space-y-4">
          <p className="text-xs font-semibold tracking-[0.3em] text-gold-light">{company.where} · 전통주 양조장</p>
          <h1 className="font-serif text-4xl font-bold leading-tight tracking-[-0.03em] md:text-5xl">{company.name}</h1>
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
                {c.title}
              </a>
            ))}
          </div>
          <AgeNote company={company} dark />
        </div>
        <p aria-hidden="true" className="hidden font-serif text-5xl leading-none tracking-[0.2em] text-gold/40 [writing-mode:vertical-rl] md:block">
          탐라
        </p>
      </div>
    </section>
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
    <section id={chapter.id} className="scroll-mt-24 space-y-5">
      <header className="flex items-end gap-3.5 border-b border-gold/40 pb-3">
        <span aria-hidden="true" className="font-serif text-4xl leading-none text-gold">
          {chapter.no}
        </span>
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-bold tracking-[-0.02em] text-meok md:text-2xl">
            {chapter.title} {count}종
          </h2>
          <p className="font-serif text-sm text-muted">{chapter.line}</p>
        </div>
      </header>
      {count > 0 ? children : <p className="text-sm text-muted">소개할 술을 준비하고 있어요.</p>}
    </section>
  );
}

// 꽃술: 세 장 모두 같은 한지 카드. 꽃 무늬와 이름 첫 글자를 새긴 도장으로 꾸미고, 오른쪽 위에 구매 단추.
// 흰 꽃(메밀꽃)은 꽃무늬를 흰색으로 칠하고(옅은 그림자로 한지와 구별), 이름은 먹색, 도장은 금빛 테로 한지와 구별합니다.
function FlowerCard({ company, name, tone }: { company: LocalCompany; name: string; tone: Tone }) {
  const white = tone.night ?? false;
  const accent = white ? "text-meok" : tone.accent;
  return (
    <li className="relative flex min-h-72 flex-col overflow-hidden rounded-card border border-gold/30 bg-hanji p-6">
      <FlowerMark
        className={`absolute -right-8 -top-8 h-40 w-40 ${white ? "text-white opacity-90 drop-shadow-[0_2px_8px_rgba(168,131,74,0.35)]" : `opacity-15 ${accent}`}`}
      />
      <div className="relative flex items-start justify-between">
        <Seal char={sealChar(name)} tone={tone} />
        <BuyButton company={company} name={name} compact />
      </div>
      <div className="relative mt-auto space-y-3 pt-8">
        <h3 className={`font-serif text-3xl font-bold tracking-[-0.03em] ${accent}`}>{name}</h3>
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

// 양조장의 시간 — 페이지 맨 아래의 맺음. 상자 없이 금빛 선 하나 아래에 가로 연표만 놓아 가볍게 둡니다.
// 넓은 화면은 가로 연표(금빛 줄 위의 마름모 점 → 명조체 연도 → 한 줄 이야기), 좁은 화면은 세로 연표입니다.
function History({ company }: { company: LocalCompany }) {
  const steps = company.history.map((line) => ({ line, mark: historyMark(line) }));
  const span = steps.length > 0 ? `${steps[0].mark} — ${steps[steps.length - 1].mark}` : "";
  return (
    <section aria-labelledby="aragil-history" className="border-t border-gold/40 pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="aragil-history" className="flex items-baseline gap-3 font-serif text-xl font-bold tracking-[-0.02em] text-meok md:text-2xl">
          <span className="text-xs font-semibold tracking-[0.3em] text-[#8f6d37]">이야기</span>
          양조장의 시간
        </h2>
        {span && <p className="font-serif text-sm tracking-widest text-muted">{span}</p>}
      </div>

      <ol className="mt-7 grid gap-6 border-l border-gold/40 pl-6 md:grid-cols-3 md:gap-10 md:border-l-0 md:border-t md:pl-0">
        {steps.map(({ line, mark }, i) => (
          <li key={line} className="relative md:pt-6">
            {/* 연표 위의 점. 마지막(지금)은 금빛으로 채워 "여기까지 왔다"를 보입니다 */}
            <span
              aria-hidden="true"
              className={`absolute -left-[31px] top-1.5 h-2.5 w-2.5 rotate-45 border border-gold md:-top-[5.5px] md:left-0 ${
                i === steps.length - 1 ? "bg-gold" : "bg-sand"
              }`}
            />
            <p className="font-serif text-2xl font-bold leading-none tracking-[-0.02em] text-gold md:text-3xl">{mark}</p>
            <p className="mt-2.5 font-serif text-[15px] leading-relaxed text-meok [word-break:keep-all]">{line}</p>
          </li>
        ))}
      </ol>

      <p className="mt-7 text-xs text-muted">
        {company.confirm} (출처: {company.source})
      </p>
    </section>
  );
}

/** 아직 넣지 않은 내용 자리. 글 대신 옅은 줄을 깔아 "곧 채워질 자리"로 보이게 합니다. */
function Coming({ label, dark = false }: { label: string; dark?: boolean }) {
  const bar = dark ? "bg-hanji/15" : "bg-line";
  return (
    <div className="space-y-2">
      <p className={`font-serif text-sm ${dark ? "text-hanji/70" : "text-muted"}`}>{label}</p>
      <div aria-hidden="true" className="space-y-1.5">
        <p className={`h-1.5 w-full rounded-pill ${bar}`} />
        <p className={`h-1.5 w-3/4 rounded-pill ${bar}`} />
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
