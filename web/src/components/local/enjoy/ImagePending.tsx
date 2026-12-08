// 실제 사진이 없는 곳에 사진 대신 두는 "이미지 준비중" 칸 — 한지빛 바탕에 점선 상자.
// size: "lg" 는 자세히 칸의 큰 사진 자리, "sm" 는 행사 카드 같은 작은 자리.
import { ImageOff } from "lucide-react";

export function ImagePending({ size = "lg", className = "" }: { size?: "sm" | "lg"; className?: string }) {
  const big = size === "lg";
  return (
    <div role="img" aria-label="이미지 준비중" className={`flex items-center justify-center bg-hanji ${className}`}>
      <span
        className={`flex flex-col items-center gap-2 rounded-card border border-dashed border-gold/50 text-gold/80 ${
          big ? "px-12 py-8 text-sm" : "px-5 py-4 text-xs"
        }`}
      >
        <ImageOff size={big ? 36 : 22} strokeWidth={1.6} aria-hidden="true" />
        이미지 준비중
      </span>
    </div>
  );
}
