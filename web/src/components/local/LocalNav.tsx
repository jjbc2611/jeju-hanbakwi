"use client";

// 제주 술 · 특산품 도감의 목차 막대. 도감 홈 · 탐라아라길 · 알기 · 찾기 · 경험하기를 오갑니다.
// 한자 차례 숫자(壹 · 貳 · 參)로 옛 책의 목차처럼 보이게 하고, 지금 있는 장은 먹색으로 채웁니다.
import Link from "next/link";
import { usePathname } from "next/navigation";

export const LOCAL_PAGES = [
  { href: "/topics/local", mark: "圖", label: "도감 홈", line: "제주 술 · 특산품 도감" },
  { href: "/topics/local/brand", mark: "主", label: "탐라아라길", line: "꽃술 3종 · 푸드페어링 4종" },
  { href: "/topics/local/season", mark: "壹", label: "알기", line: "달마다 피는 꽃과 제철 특산품" },
  { href: "/topics/local/drinks", mark: "貳", label: "찾기", line: "제주 술 도감" },
  { href: "/topics/local/breweries", mark: "參", label: "경험하기", line: "양조장 찾아가기" },
] as const;

export function LocalNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="도감 목차" className="-mx-4 overflow-x-auto px-4">
      <ol className="flex min-w-max gap-2 border-b border-gold/40 pb-3">
        {LOCAL_PAGES.map((page) => {
          const here = pathname === page.href;
          return (
            <li key={page.href}>
              <Link
                href={page.href}
                aria-current={here ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-pill border px-4 py-2 text-sm font-semibold transition-colors ${
                  here ? "border-meok bg-meok text-hanji" : "border-gold/40 bg-hanji text-meok hover:border-gold"
                }`}
              >
                <span className="font-serif text-gold" aria-hidden="true">
                  {page.mark}
                </span>
                {page.label}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
