"use client";

// 01 나의 제주술 — 색 · 취향 · 음식 · 전통, 네 가지 길로 나에게 어울리는 제주 술을 찾습니다.
// 어느 길인지는 주소의 ?way= 로 정해, 홈의 목차에서 바로 그 길로 들어옵니다(모르는 값이면 색으로 찾기).
// 길마다 하는 일은 components/local/mine/ 에, 계산은 lib/mine.ts · match.ts · pairing.ts(순수 함수)에 있습니다.
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChapterHead, LocalNotice } from "@/components/local/LocalParts";
import { ColorWay } from "@/components/local/mine/ColorWay";
import { FoodWay } from "@/components/local/mine/FoodWay";
import { HeritageWay } from "@/components/local/mine/HeritageWay";
import { TasteWay } from "@/components/local/mine/TasteWay";
import { ErrorBox, Loading } from "@/components/States";
import { WAYS, wayOf } from "@/lib/mine";
import type { LocalGuide } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

export default function MinePage() {
  // useSearchParams 는 Suspense 안에서 써야 정적 빌드가 됩니다
  return (
    <Suspense fallback={<Loading />}>
      <Mine />
    </Suspense>
  );
}

function Mine() {
  const way = wayOf(useSearchParams().get("way"));
  const guide = useLocalGuide();
  const current = WAYS.find((w) => w.key === way) ?? WAYS[0];
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 md:space-y-10 md:py-14">
      <ChapterHead as="h1" mark="01" title={`나의 제주술 · ${current.label}`} line={current.ask} />
      <nav aria-label="찾는 길" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <ul className="flex min-w-max gap-2 border-b border-gold/30">
          {WAYS.map((w) => (
            <li key={w.key}>
              <Link
                href={`/dogam/mine?way=${w.key}`}
                replace
                scroll={false}
                aria-current={w.key === way ? "page" : undefined}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 font-serif text-base transition-colors ${
                  w.key === way ? "border-gold font-bold text-meok" : "border-transparent text-muted hover:text-meok"
                }`}
              >
                <span aria-hidden="true" className="text-sm italic text-gold">
                  {w.mark}
                </span>
                {w.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Body guide={guide.data} way={way} />}
    </div>
  );
}

function Body({ guide, way }: { guide: LocalGuide; way: string }) {
  return (
    <div className="space-y-6">
      <LocalNotice text={guide.notice} />
      {guide.mine_notice && (
        <p role="note" className="rounded-card border border-dashed border-gold/70 bg-gold/10 px-4 py-3 text-sm text-bam">
          <span className="font-semibold text-dongbaek">예시 자료</span> · {guide.mine_notice}
        </p>
      )}
      {way === "color" && <ColorWay guide={guide} />}
      {way === "taste" && <TasteWay guide={guide} />}
      {way === "food" && <FoodWay guide={guide} />}
      {way === "heritage" && <HeritageWay guide={guide} />}
    </div>
  );
}
