import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "즐기기 · 술 곁들이는 음식점",
  description: "제주 술을 곁들이기 좋은 음식점 거리 · 시장 · 포구를 지역별로 소개합니다. (학습용 샘플)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
