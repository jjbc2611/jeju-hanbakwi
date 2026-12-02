import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "취향 찾기 · 나에게 맞는 제주 술",
  description: "도수 · 맛 · 함께할 음식 세 가지로 나에게 맞는 제주 술을 찾아 줍니다. (학습용 샘플)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
