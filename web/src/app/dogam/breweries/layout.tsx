import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "경험하기 · 양조장 찾아가기",
  description: "읍 · 면으로 나눈 제주 그림 지도 위에서 양조장을 찾아봅니다. (학습용 샘플)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
