// 도감 화면들이 함께 쓰는 작은 부품: 구매 단추 · 동그란 그림 · 학습용 안내 · 장 머리 · 술 도장.
import { ShoppingBag } from "lucide-react";
import { buyLink } from "@/lib/aragil";
import type { Tone } from "@/lib/aragil";
import type { IconTone } from "@/lib/localIcons";
import type { LocalCompany } from "@/lib/types";
import type { LucideIcon } from "lucide-react";

type Company = Pick<LocalCompany, "name" | "shop_url">;

/**
 * 탐라아라길 술을 사러 가는 단추. 공식 구매처를 아직 모르면 쇼핑 검색으로 잇고, 단추 글은 짧게 "구매처"로 씁니다.
 * compact 면 동그란 가방 그림만(카드 귀퉁이용), 아니면 글이 붙은 알약 단추입니다.
 */
export function BuyButton({ company, name, compact = false, dark = false }: { company: Company; name?: string; compact?: boolean; dark?: boolean }) {
  const link = buyLink(company, name);
  if (compact) {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${link.label} (새 창)`}
        title={link.label}
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm transition-transform hover:scale-110 ${
          dark ? "bg-gold text-meok" : "bg-meok text-gold"
        }`}
      >
        <ShoppingBag size={18} aria-hidden="true" />
      </a>
    );
  }
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-pill px-5 py-2.5 text-sm font-semibold transition-colors ${
        dark ? "bg-gold text-meok hover:bg-hanji" : "bg-meok text-hanji hover:bg-gold hover:text-meok"
      }`}
    >
      <ShoppingBag size={16} aria-hidden="true" />
      {link.official ? "구매하러 가기" : "구매처"}
      <span className="sr-only">(새 창)</span>
    </a>
  );
}

/** 술은 만 19세부터. 구매 단추 가까이에 늘 함께 둡니다. */
export function AgeNote({ company, dark = false }: { company: Company; dark?: boolean }) {
  return (
    <p className={`text-xs ${dark ? "text-hanji/60" : "text-muted"}`}>
      술은 만 19세부터 살 수 있어요.
      {!company.shop_url && " 공식 구매처를 확인하기 전이라 쇼핑 검색으로 이어 드려요."}
    </p>
  );
}

/** 동그란 바탕 위의 아기자기한 그림. */
export function IconBadge({ icon: Icon, tone, label, size = "md" }: { icon: LucideIcon; tone: IconTone; label: string; size?: "sm" | "md" | "lg" }) {
  const box = { sm: "h-9 w-9", md: "h-12 w-12", lg: "h-16 w-16" }[size];
  const px = { sm: 18, md: 24, lg: 32 }[size];
  return (
    <span role="img" aria-label={label} className={`inline-flex shrink-0 items-center justify-center rounded-full ${box} ${tone.soft} ${tone.ink}`}>
      <Icon size={px} strokeWidth={1.75} aria-hidden="true" />
    </span>
  );
}

/** 학습용 표시 · 음주 나이 안내. 도감의 모든 화면 맨 위에 둡니다. */
export function LocalNotice({ text }: { text: string }) {
  return (
    <p role="note" className="rounded-card bg-hanji px-4 py-3 text-sm text-muted ring-1 ring-line">
      {text}
    </p>
  );
}

/** 장 머리: 차례 번호 · 명조체 제목 · 한 줄 소개. */
export function ChapterHead({ mark, title, line, as: Tag = "h2" }: { mark: string; title: string; line: string; as?: "h1" | "h2" }) {
  return (
    <header className="flex items-end gap-4 border-b border-gold/40 pb-4">
      <span aria-hidden="true" className="font-serif text-5xl leading-none text-gold">
        {mark}
      </span>
      <div className="space-y-1">
        <Tag className="font-serif text-2xl font-bold text-meok md:text-3xl">{title}</Tag>
        <p className="font-serif text-muted">{line}</p>
      </div>
    </header>
  );
}

/**
 * 술 이름 첫 글자를 새긴 네모 도장. 탐라아라길의 꽃술 · 푸드페어링마다 색(Tone)이 정해져 있어,
 * 탐라아라길 화면과 홈이 같은 도장을 씁니다. 흰 도장(메밀꽃)과 먹색 바탕 위의 도장(onDark)은 금빛 테를 둘러 바탕과 구별합니다.
 */
export function Seal({ char, tone, size = "md", onDark = false }: { char: string; tone: Tone; size?: "sm" | "md"; onDark?: boolean }) {
  const box = size === "sm" ? "h-10 w-10 text-lg" : "h-14 w-14 text-2xl";
  return (
    <span
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center rounded-md font-serif font-bold shadow-sm ${box} ${tone.bg} ${tone.text} ${
        tone.night || onDark ? "ring-1 ring-gold" : ""
      }`}
    >
      {char}
    </span>
  );
}
