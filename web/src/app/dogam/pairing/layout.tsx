import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "짝 맞추기 · 제주 음식과 술",
  description: "제주 향토 음식마다 어울리는 제주 술을 짝지어 소개합니다. (학습용 예시)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
