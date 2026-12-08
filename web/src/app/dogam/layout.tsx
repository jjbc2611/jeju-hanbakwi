import type { Metadata, Viewport } from "next";
import { ChatWidget } from "@/components/ChatWidget";
import { DogamFooter } from "@/components/local/DogamFooter";
import { DogamHeader } from "@/components/local/DogamHeader";
import { DOGAM } from "@/lib/brand";

// 제주 술 · 특산품 도감 — 따로 서는 홈페이지의 겉. 제주 한 바퀴의 머리 · 아래 탭은 SiteChrome 이 빼 줍니다.
export const metadata: Metadata = {
  // absolute: 바깥(제주 한 바퀴)의 "… | 제주 한 바퀴" 꼬리를 붙이지 않습니다. 이 아래 화면은 "… | 도감 이름" 으로.
  title: { absolute: `${DOGAM.name} — ${DOGAM.tagline}`, template: `%s | ${DOGAM.name}` },
  description: DOGAM.description,
};

// 휴대폰 주소창 색. 먹색(globals.css 의 --color-meok)과 같은 값입니다.
export const viewport: Viewport = { themeColor: "#1C1A17" };

export default function DogamLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <DogamHeader />
      <main className="flex-1">{children}</main>
      <DogamFooter />
      <ChatWidget variant="dogam" />
    </div>
  );
}
