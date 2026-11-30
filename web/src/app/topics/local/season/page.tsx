"use client";

// 壹 알기 — 제주의 달마다 피는 꽃과 제철 특산품.
// 달을 고르면 그 달에 피는 꽃과 제철 특산품이 또렷해지고(아닌 것은 흐리게 — "언제 오면 되는지" 보이도록),
// 특산품을 누르면 그것을 파는 시장(서버가 종류로 짝지어 준 shops)과 온라인 판매처 찾기가 열립니다.
import { useEffect, useRef, useState } from "react";
import { ExternalLink, MapPin, ShoppingBag, X } from "lucide-react";
import { LocalNav } from "@/components/local/LocalNav";
import { BuyButton, ChapterHead, IconBadge, LocalNotice } from "@/components/local/LocalParts";
import { ErrorBox, Loading } from "@/components/States";
import { bloomFirst, marketDays, shoppingSearch, shopsOf } from "@/lib/aragil";
import { productIcon } from "@/lib/localIcons";
import { osmLink, seasonText } from "@/lib/topics";
import type { LocalCompany, LocalFlower, LocalGuide, LocalProduct, LocalShop } from "@/lib/types";
import { useLocalGuide } from "@/hooks/useLocalGuide";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export default function SeasonPage() {
  // null 이면 서버가 이번 달로 봅니다. 달을 고르면 그 달로 다시 묻습니다.
  const [month, setMonth] = useState<number | null>(null);
  const guide = useLocalGuide(month);

  return (
    <div className="space-y-8 md:space-y-10">
      <LocalNav />
      <ChapterHead as="h1" mark="壹" title="알기 · 꽃과 제철 특산품" line="제주의 열두 달은 꽃이 먼저 알려 줍니다" />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Season guide={guide.data} onMonth={setMonth} />}
    </div>
  );
}

function Season({ guide, onMonth }: { guide: LocalGuide; onMonth: (month: number) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const product = guide.products.find((p) => p.id === picked) ?? null;
  return (
    <div className="space-y-10">
      <LocalNotice text={guide.notice} />
      <MonthPicker month={guide.month} onMonth={onMonth} />

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-meok">{guide.month}월의 꽃</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {bloomFirst(guide.flowers).map((flower) => (
            <FlowerCard key={flower.id} flower={flower} company={guide.company} />
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-bold text-meok">{guide.month}월의 제철 특산품</h2>
          <p className="text-sm text-muted">특산품을 누르면 파는 곳이 나와요.</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {guide.products.map((p) => (
            <ProductButton key={p.id} product={p} selected={p.id === picked} onPick={() => setPicked(p.id === picked ? null : p.id)} />
          ))}
        </ul>
        {product && <ShopPanel product={product} shops={shopsOf(product, guide.shops)} onClose={() => setPicked(null)} />}
      </section>
    </div>
  );
}

// 열두 달 — 둥근 도장 모양. 고른 달은 먹색으로 채웁니다.
function MonthPicker({ month, onMonth }: { month: number; onMonth: (month: number) => void }) {
  return (
    <div role="group" aria-label="달 고르기" className="flex flex-wrap gap-2">
      {MONTHS.map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={month === m}
          onClick={() => onMonth(m)}
          className={`flex h-12 w-12 flex-col items-center justify-center rounded-full border font-serif leading-none transition-colors ${
            month === m ? "border-meok bg-meok text-gold" : "border-gold/40 bg-hanji text-meok hover:border-gold"
          }`}
        >
          <span className="text-base font-bold">{m}</span>
          <span className="text-[10px]">월</span>
        </button>
      ))}
    </div>
  );
}

// 꽃 카드. 탐라아라길 꽃술이 된 꽃(aragil)은 그 술의 이름과 구매 단추를 함께 보여 줍니다.
function FlowerCard({ flower, company }: { flower: LocalFlower; company: LocalCompany }) {
  return (
    <li className={`space-y-2 rounded-card border border-gold/30 bg-hanji p-5 transition-opacity ${flower.in_bloom ? "" : "opacity-50"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-serif text-lg font-bold text-meok">{flower.name}</h3>
        {flower.in_bloom && (
          <span className="rounded-pill bg-dongbaek px-2.5 py-0.5 text-xs font-semibold text-white">지금 피는 꽃</span>
        )}
        <span className="ml-auto text-xs font-semibold text-gold">{seasonText(flower.months)}</span>
      </div>
      <p className="text-sm leading-relaxed text-muted">{flower.story}</p>
      {flower.aragil && (
        <div className="flex items-center gap-3 border-t border-gold/30 pt-3">
          <p className="flex-1 text-sm">
            <span className="text-xs text-gold">탐라아라길 꽃술</span>
            <span className="block font-serif font-bold text-meok">{flower.aragil}</span>
          </p>
          <BuyButton company={company} name={flower.aragil} compact />
        </div>
      )}
    </li>
  );
}

function ProductButton({ product, selected, onPick }: { product: LocalProduct; selected: boolean; onPick: () => void }) {
  const entry = productIcon(product.kind);
  return (
    // 제철이 아닌 것은 지우지 않고 흐리게 둡니다 — "언제 다시 오면 되는지"가 보이도록
    <li className={product.in_season ? "" : "opacity-60"}>
      <button
        type="button"
        aria-expanded={selected}
        onClick={onPick}
        className={`flex h-full w-full flex-col items-start gap-2 rounded-card border p-4 text-left transition-colors ${
          selected ? "border-meok bg-meok text-hanji" : "border-gold/30 bg-surface hover:border-gold"
        }`}
      >
        <span className="flex w-full items-center gap-2">
          <IconBadge icon={entry.icon} tone={entry.tone} label={entry.label} size="sm" />
          {product.in_season && (
            <span className="ml-auto rounded-pill bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">제철</span>
          )}
        </span>
        <span className="font-serif font-bold">{product.name}</span>
        <span className={`text-xs ${selected ? "text-hanji/70" : "text-muted"}`}>
          {product.kind} · {product.area}
        </span>
        <span className={`text-xs font-semibold ${selected ? "text-gold" : "text-secondary"}`}>{seasonText(product.months)}</span>
      </button>
    </li>
  );
}

// 고른 특산품의 판매처. 시장은 서버가 준 것만 보여 주고, 온라인은 쇼핑 검색으로 잇습니다.
function ShopPanel({ product, shops, onClose }: { product: LocalProduct; shops: LocalShop[]; onClose: () => void }) {
  // 판매처는 특산품 목록 아래에 열려서, 고르자마자 그쪽으로 부드럽게 내려 보여 줍니다.
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [product.id]);
  return (
    <div ref={ref} aria-live="polite" className="scroll-mt-24 space-y-5 rounded-card border border-gold/40 bg-hanji p-5 md:p-6">
      <div className="flex items-start gap-3">
        <div className="flex-1 space-y-1">
          <p className="text-xs font-semibold tracking-widest text-gold">파는 곳</p>
          <h3 className="font-serif text-2xl font-bold text-meok">{product.name}</h3>
          <p className="text-sm text-muted">{product.note}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="파는 곳 닫기" className="rounded-full p-2 text-muted hover:bg-white">
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {shops.length === 0 ? (
        <p className="text-sm text-muted">아직 이어 둔 시장이 없어요. 아래 온라인 판매처 찾기를 이용해 주세요.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {shops.map((shop) => (
            <li key={shop.id} className="space-y-2 rounded-card border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-serif font-bold text-meok">{shop.name}</h4>
                <span className="rounded-pill bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold">{marketDays(shop.days)}</span>
              </div>
              <p className="text-xs text-muted">
                {shop.area} · {shop.town}
              </p>
              <p className="text-sm text-muted">{shop.note}</p>
              <a
                href={osmLink(shop.lat, shop.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline"
              >
                <MapPin size={14} aria-hidden="true" />
                지도에서 대략의 위치 보기
                <span className="sr-only">(새 창)</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <a
        href={shoppingSearch(`제주 ${product.name}`)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-pill bg-meok px-5 py-2.5 text-sm font-semibold text-hanji transition-colors hover:bg-gold hover:text-meok"
      >
        <ShoppingBag size={16} aria-hidden="true" />
        온라인 판매처 찾아보기
        <ExternalLink size={14} aria-hidden="true" />
        <span className="sr-only">(새 창)</span>
      </a>
      <p className="text-xs text-muted">장날과 파는 물건은 철마다 바뀌어요. 가기 전에 꼭 확인하세요.</p>
    </div>
  );
}
