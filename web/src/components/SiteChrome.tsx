"use client";

// 주소에 따라 화면의 겉(머리 · 아래 탭 · 본문 틀)을 고릅니다.
// 제주 술 · 특산품 도감(/dogam)은 따로 서는 홈페이지라 자기 머리와 바닥글을 쓰고(app/dogam/layout.tsx),
// 그 밖의 주소는 제주 한 바퀴의 머리와 본문 틀을 씁니다.
import { usePathname } from "next/navigation";
import { isDogamPath } from "@/lib/aragil";
import { ChatWidget } from "./ChatWidget";
import { Header } from "./Header";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (isDogamPath(pathname)) return <>{children}</>;
  return (
    <>
      <Header />
      {/* 아래 pb-24 는 좁은 화면에서 하단 탭에 내용이 가리지 않게 하는 여백 */}
      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 md:pb-12">{children}</main>
      <ChatWidget />
    </>
  );
}
