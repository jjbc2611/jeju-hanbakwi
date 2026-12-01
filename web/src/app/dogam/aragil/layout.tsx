import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "탐라아라길 양조장",
  description: "제주의 꽃과 맛을 빚는 탐라아라길 양조장의 꽃술 3종 · 푸드페어링 4종을 소개합니다. (학습용 샘플)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
