import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "나의 제주술 · 색 · 맛 · 음식 · 전통으로 찾기",
  description: "제주의 색, 내 취향, 오늘의 음식, 향토 전통주 — 네 가지 길로 나에게 어울리는 제주 술을 찾아 줍니다. (학습용 샘플)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
