// 도감 홈페이지의 바닥글. 먹색 바탕에 로고 · 메뉴 · 학습용과 음주 안내를 둡니다.
import Link from "next/link";
import { DOGAM, DOGAM_PAGES } from "@/lib/brand";
import { BottleCupIcon } from "./SulIcon";

export function DogamFooter() {
  return (
    <footer className="relative mt-20 overflow-hidden bg-meok text-hanji">
      <div aria-hidden="true" className="aragil-lattice absolute inset-0 opacity-[0.05]" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <p className="flex items-center gap-3">
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-md border border-gold/60 text-gold">
              <BottleCupIcon size={24} />
            </span>
            <span className="font-serif text-xl font-bold">{DOGAM.name}</span>
          </p>
          <p className="max-w-md font-serif leading-relaxed text-hanji/70">{DOGAM.tagline}</p>
          <p className="max-w-md text-xs leading-relaxed text-hanji/50">{DOGAM.notice}</p>
          <div className="space-y-1 border-t border-gold/20 pt-4 text-xs text-hanji/60">
            <p className="font-semibold text-gold/80">이용 문의</p>
            <p>
              전화{" "}
              <a href={`tel:${DOGAM.contact.phone.replace(/-/g, "")}`} className="hover:text-hanji hover:underline">
                {DOGAM.contact.phone}
              </a>{" "}
              · {DOGAM.contact.hours}
            </p>
            <p>
              이메일{" "}
              <a href={`mailto:${DOGAM.contact.email}`} className="hover:text-hanji hover:underline">
                {DOGAM.contact.email}
              </a>
            </p>
          </div>
        </div>
        <nav aria-label="도감 메뉴(바닥글)">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-4">
            {DOGAM_PAGES.map((page) => (
              <li key={page.href}>
                <Link href={page.href} className="group block">
                  <span className="flex items-baseline gap-2">
                    <span className="font-serif font-bold group-hover:underline">{page.label}</span>
                  </span>
                  <span className="block text-xs text-hanji/50">{page.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="relative border-t border-gold/20 py-5 text-center text-[11px] tracking-[0.3em] text-gold/70">{DOGAM.mark}</p>
    </footer>
  );
}
