// 양조장 그림 — 둥근 뚜껑의 발효 탱크 · 위 밸브 · 왼쪽의 굽은 관과 계기판 상자 · 앞의 술 받는 꼭지.
// lucide 그림과 같은 방식(24 칸, currentColor 선)이라 글자 색을 따라 칠해집니다. 앱의 BreweryMark 와 같은 선입니다.
export function BreweryIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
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
      {/* 탱크와 뚜껑 이음매 */}
      <path d="M10.5 21V12c0-2.2 2.4-3.4 5.25-3.4S21 9.8 21 12v9" />
      <path d="M10.5 12.4H21" />
      {/* 위 밸브 */}
      <path d="M15.75 8.6V6.4M14 6.4h3.5" />
      {/* 굽은 관과 손잡이 */}
      <path d="M6 15V6.2c0-1 .8-1.8 1.8-1.8h2.4c1 0 1.8.8 1.8 1.8v3.4" />
      <path d="M3.5 10.5H6" />
      {/* 계기판 상자 */}
      <rect x="3" y="15" width="6" height="6" rx=".8" />
      <circle cx="6" cy="18" r="1" />
      {/* 술 받는 꼭지 */}
      <path d="M15.75 15v1.6M14.6 18.6h2.3" />
      <path d="M14.9 16.6h1.7l.3 2h-2.3z" />
      {/* 바닥 */}
      <path d="M2.5 21h19.5" />
    </svg>
  );
}
