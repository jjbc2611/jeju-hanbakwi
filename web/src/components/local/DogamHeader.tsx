"use client";

// 도감 홈페이지의 머리. 한지 바탕에 금빛 밑줄, 왼쪽에 도장 로고, 오른쪽에 네 장의 메뉴.
// 좁은 화면에서는 메뉴가 로고 아래 한 줄로 내려가 옆으로 밀어 봅니다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCurrent } from "@/lib/aragil";
import { DOGAM, DOGAM_PAGES } from "@/lib/brand";

export function DogamHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-gold/30 bg-hanji/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:py-4">
        <Link href="/dogam" className="group flex items-center gap-3" aria-label={`${DOGAM.name} 처음으로`}>
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-md bg-meok font-serif text-xl text-gold shadow-sm transition-transform group-hover:-rotate-6"
          >
            {DOGAM.seal}
          </span>
          <span className="leading-tight">
            <span className="block font-serif text-lg font-bold text-meok">{DOGAM.name}</span>
            <span className="block text-[11px] tracking-[0.4em] text-gold">{DOGAM.mark}</span>
          </span>
        </Link>

        <nav aria-label="도감 메뉴" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <ul className="flex min-w-max gap-1">
            {DOGAM_PAGES.map((page) => {
              const here = isCurrent(pathname, page.href);
              return (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    aria-current={here ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-pill px-4 py-2 text-sm font-semibold transition-colors ${
                      here ? "bg-meok text-hanji" : "text-meok hover:bg-gold/15"
                    }`}
                  >
                    <span aria-hidden="true" className="font-serif text-gold">
                      {page.mark}
                    </span>
                    {page.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
