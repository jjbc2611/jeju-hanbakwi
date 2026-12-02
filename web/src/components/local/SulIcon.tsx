// 술 모양 그림 — 목이 잘록한 호리병에 끈을 맨 모양. 지도 위 양조장 표시를 이 그림 하나로 통일합니다.
// lucide 그림과 같은 방식(currentColor 선)이라 글자 색을 따라 칠해집니다.
export function SulIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* 마개 */}
      <path d="M10 2.5h4" />
      {/* 호리병: 위 작은 배 · 잘록한 허리 · 아래 큰 배 */}
      <path d="M10.6 2.5v2.8c0 .6-.3 1-.8 1.4C8.6 7.6 8 8.8 8.3 10.2c.2.8.6 1.4 1.2 1.9-2.3.9-3.8 3-3.8 5.4 0 2.9 2.4 4 6.3 4s6.3-1.1 6.3-4c0-2.4-1.5-4.5-3.8-5.4.6-.5 1-1.1 1.2-1.9.3-1.4-.3-2.6-1.5-3.5-.5-.4-.8-.8-.8-1.4V2.5" />
      {/* 허리에 맨 끈 */}
      <path d="M9.6 12.4h4.8" />
    </svg>
  );
}
