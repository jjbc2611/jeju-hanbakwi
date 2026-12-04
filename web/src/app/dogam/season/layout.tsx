import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "제주알기 · 꽃과 제철 특산품",
  description: "제주의 달마다 피는 꽃과 제철 특산품 — 나는 곳 · 즐기는 법 · 다루는 곳을 소개합니다. (학습용 샘플)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
