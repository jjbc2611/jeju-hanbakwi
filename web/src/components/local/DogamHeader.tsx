"use client";

// 도감 홈페이지의 머리. 한지 바탕에 금빛 밑줄, 왼쪽에 도장 로고(먹색 네모에 금빛 술병과 잔), 오른쪽에 여섯 장의 메뉴.
// 좁은 화면에서는 메뉴가 로고 아래 한 줄로 내려가 옆으로 밀어 봅니다.
// 넓은 화면에서 "나의 제주술"에 커서를 대거나(키보드로 들어가면) 아래로 네 갈래 세부메뉴가 펼쳐집니다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCurrent } from "@/lib/aragil";
import { DOGAM, DOGAM_PAGES } from "@/lib/brand";
import { WAYS } from "@/lib/mine";
import { BottleCupIcon } from "./SulIcon";

export function DogamHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-gold/30 bg-hanji/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:py-4">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${DOGAM.name} 처음으로`}>
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-md bg-meok text-gold shadow-sm transition-transform group-hover:-rotate-6"
          >
            <BottleCupIcon size={24} />
          </span>
          <span className="leading-tight">
            <span className="block font-serif text-lg font-bold text-meok">{DOGAM.name}</span>
            <span className="block text-[11px] tracking-[0.4em] text-gold">{DOGAM.mark}</span>
          </span>
        </Link>

        <nav aria-label="도감 메뉴" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:overflow-visible md:px-0">
          <ul className="flex min-w-max gap-1">
            {DOGAM_PAGES.map((page) => {
              const here = isCurrent(pathname, page.href);
              const hasSub = page.href === "/dogam/mine";
              return (
                <li key={page.href} className={hasSub ? "group relative" : undefined}>
                  <Link
                    href={page.href}
                    aria-current={here ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-pill px-4 py-2 text-sm font-semibold transition-colors ${
                      here ? "bg-meok text-hanji" : "text-meok hover:bg-gold/15"
                    }`}
                  >
                    {page.label}
                  </Link>
                  {hasSub && <MineSubMenu href={page.href} />}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}

// 나의 제주술 세부메뉴 — 네 갈래(로마 숫자 · 이름). 넓은 화면에서만, 커서를 대거나 키보드(Tab)로 들어오면 보입니다.
// 마우스로 누른 뒤에도 열려 있지 않도록 초점은 :focus-visible(키보드 초점)일 때만 셉니다.
// 위쪽 pt-3 은 메뉴 단추와 상자 사이의 빈틈을 메워, 커서가 내려가는 도중에 닫히지 않게 합니다.
function MineSubMenu({ href }: { href: string }) {
  return (
    <div className="invisible absolute left-1/2 top-full z-40 hidden -translate-x-1/2 pt-2 opacity-0 transition-all duration-200 group-has-[:focus-visible]:visible group-has-[:focus-visible]:opacity-100 group-hover:visible group-hover:opacity-100 md:block">
      {/* 가로 한 줄의 흰 띠 — 어두운 대문 위에서도 잘 읽히도록 밝게, 글은 먹색. 그림 없이 로마 숫자 + 이름만, 사이는 가는 금빛 줄.
          물음은 길어서 빼고, 커서를 올리면 말풍선(title)으로 보여 줍니다. 위 작은 삼각형이 "나의 제주술"을 가리킵니다. */}
      <span aria-hidden="true" className="absolute left-1/2 top-[3px] h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-l border-t border-gold/40 bg-white" />
      <ul className="flex w-max items-center rounded-card border border-gold/40 bg-white px-2 py-1.5 shadow-xl shadow-meok/20">
        {WAYS.map((w) => (
          <li key={w.key} className="border-l border-gold/20 first:border-l-0">
            <Link
              href={`${href}?way=${w.key}`}
              title={w.ask}
              className="group/item relative flex items-baseline gap-1.5 rounded-pill px-4 py-1.5 font-serif text-sm font-semibold text-meok transition-colors hover:bg-gold/15"
            >
              <span aria-hidden="true" className="text-xs italic text-gold">{w.mark}</span>
              {w.label}
              <span aria-hidden="true" className="absolute inset-x-4 bottom-0.5 h-0.5 origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover/item:scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
