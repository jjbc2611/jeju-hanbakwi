import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "즐기기 · 제주 술을 만나는 곳",
  description: "제주 전통주를 맛볼 수 있는 축제 · 행사와 프로모션, 제주 술을 사는 온라인 사이트를 소개합니다. (학습용 샘플)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
