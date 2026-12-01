import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "찾기 · 제주 술 도감",
  description: "제주의 전통주와 지역 술을 분류별로 소개합니다. (학습용 샘플)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
