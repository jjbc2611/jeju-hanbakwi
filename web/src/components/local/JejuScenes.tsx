// 도감 홈에 넣는 제주 그림들. 사진 대신 이 파일에서 직접 그린 SVG 라 저작권 걱정이 없고, 글꼴처럼 선명하며 가볍습니다.
// 색은 globals.css 의 토큰(fill-gold, fill-meok …)만 씁니다. 먹 · 금빛 · 한지 위에 동백 붉은빛 · 감귤빛을 조금 얹어 전통 그림 느낌으로.
// 모두 꾸밈 그림이라 화면 읽기 프로그램이 건너뛰도록 aria-hidden 을 붙입니다.
import { useId } from "react";

type Art = { className?: string };

/** 물결 한 줄: y 높이에서 반 물결 길이 len, 높이 amp 로 폭 width 를 채웁니다. */
function wavePath(y: number, len: number, amp: number, width: number, shift = 0): string {
  let d = `M${-len + shift} ${y}`;
  for (let x = -len + shift; x < width + len; x += len * 2) d += ` q${len / 2} ${-amp} ${len} 0 t${len} 0`;
  return d;
}

// 아주 넓은 화면에서는 그림을 1440 크기로 가운데 두고, 양옆을 산자락 · 안개 · 바다로 이어 그려 채웁니다(svg overflow=visible).
// 물결은 한 주기의 배수만큼 왼쪽으로 늘려, 가운데 그림의 물결 위치가 바뀌지 않게 합니다.
const SPILL = 1200;

/** 새 한 마리(먹선 두 획). */
function birdPath(x: number, y: number, size: number): string {
  return `M${x} ${y} q${size * 0.5} ${-size * 0.45} ${size} 0 q${size * 0.5} ${-size * 0.45} ${size} 0`;
}

/** 옛 그림의 구름무늬: 말린 고리 몇 개와 길게 끌리는 꼬리. */
function cloudPath(x: number, y: number, s: number): string {
  return (
    `M${x} ${y} q${-12 * s} ${-14 * s} ${4 * s} ${-20 * s} q${14 * s} ${-4 * s} ${16 * s} ${10 * s}` +
    ` q${6 * s} ${-16 * s} ${22 * s} ${-10 * s} q${12 * s} ${6 * s} ${4 * s} ${16 * s} h${90 * s}`
  );
}

/**
 * 첫 화면 아래에 까는 섬 풍경: 달 · 구름 · 새 · 한라산 · 안개 · 오름 · 성산일출봉 · 바다와 테우(뗏목 배).
 * 먹색 바탕 위에 한지빛 · 금빛을 옅게 겹쳐 수묵 산수화처럼 보이게 합니다. 멀리 있는 것일수록 옅게 그립니다.
 */
export function JejuLandscape({ className = "" }: Art) {
  // 한 화면에 그림이 둘 이상 있어도 그라데이션 이름이 겹치지 않게 합니다.
  const id = useId().replace(/:/g, "");
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice" overflow="visible" className={className}>
      <defs>
        <radialGradient id={`${id}-moon`}>
          <stop offset="0%" stopColor="var(--color-gold)" stopOpacity="0.42" />
          <stop offset="100%" stopColor="var(--color-gold)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-halla`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-hanji)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--color-hanji)" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id={`${id}-oreum`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-gold)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--color-meok)" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`${id}-mist`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-gold)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--color-gold)" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-bada)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--color-bada)" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* 달과 달무리 — 하늘 높이 띄웁니다. 달무리가 그림 위 끝을 넘어도 끊기지 않게 svg 에 overflow="visible" 을 줍니다 */}
      <circle cx="880" cy="30" r="68" fill={`url(#${id}-moon)`} />
      <circle cx="880" cy="30" r="30" className="fill-gold" fillOpacity="0.55" />
      <circle cx="880" cy="30" r="40" fill="none" className="stroke-gold" strokeOpacity="0.25" />

      {/* 구름무늬와 새. 첫 화면은 글이 왼쪽 하늘에 겹쳐 놓이므로, 옅은 구름 하나와 새 떼는 해 양옆 하늘에 둡니다 */}
      <g fill="none" className="stroke-gold" strokeOpacity="0.4" strokeLinecap="round">
        <path d={cloudPath(150, 96, 1.2)} />
        <path d={cloudPath(960, 128, 0.9)} />
        <path d={cloudPath(650, 24, 0.8)} strokeOpacity="0.25" />
      </g>
      <g fill="none" className="stroke-hanji" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round">
        <path d={birdPath(1020, 62, 12)} />
        <path d={birdPath(1046, 50, 9)} />
        <path d={birdPath(1070, 68, 7)} />
      </g>

      {/* 한라산 — 완만하게 퍼진 방패 모양 화산. 꼭대기는 백록담 분화구라 평평하고 눈이 남아 있습니다 */}
      <path
        d="M-1220 320 L-1220 252 L-20 252 C120 240 260 206 400 160 C470 137 520 112 560 100 Q580 92 600 92 L640 92 Q660 92 680 100 C720 112 780 137 850 160 C980 202 1100 232 1220 246 L2420 246 L2420 320 Z"
        fill={`url(#${id}-halla)`}
      />
      <path
        d="M-1220 252 L-20 252 C120 240 260 206 400 160 C470 137 520 112 560 100 Q580 92 600 92 L640 92 Q660 92 680 100 C720 112 780 137 850 160 C980 202 1100 232 1220 246 L2420 246"
        fill="none"
        className="stroke-gold"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <path
        d="M556 102 Q572 94 590 96 L600 104 L614 98 L630 106 L646 98 L662 104 L676 98 Q686 100 690 104 Q640 116 556 102 Z"
        className="fill-hanji"
        fillOpacity="0.4"
      />
      {/* 산등성이를 따라 내려오는 가는 먹선(능선) */}
      <g fill="none" className="stroke-gold" strokeOpacity="0.2">
        {[
          "M566 104 C530 140 480 182 420 226",
          "M598 104 C590 150 572 200 540 250",
          "M642 106 C660 150 690 196 740 236",
          "M682 108 C740 146 820 184 930 214",
          "M548 110 C470 150 360 196 220 232",
        ].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      {/* 산허리에 걸린 안개 */}
      <rect x={-SPILL} y="170" width={1200 + SPILL * 2} height="130" fill={`url(#${id}-mist)`} />

      {/* 오름 — 섬 곳곳에 솟은 작은 화산. 둥근 등성이에 분화구가 살짝 패어 있습니다 */}
      {[
        "M40 300 Q80 226 160 218 Q176 224 190 218 Q262 226 300 300 Z",
        "M250 300 Q290 250 340 246 Q392 250 430 300 Z",
        "M700 300 Q748 236 812 230 Q826 236 842 230 Q904 236 950 300 Z",
        "M880 300 Q910 262 952 258 Q994 262 1016 300 Z",
      ].map((d) => (
        <path key={d} d={d} fill={`url(#${id}-oreum)`} className="stroke-gold" strokeOpacity="0.35" />
      ))}

      {/* 성산일출봉 — 바다에서 솟은 봉우리. 꼭대기를 둥글게 둘러싼 바위 봉우리들이 왕관처럼 보입니다 */}
      <path
        d="M1018 300 L1034 262 L1044 248 L1052 252 L1060 238 L1070 244 L1080 232 L1092 240 L1102 230 L1112 240 L1122 234 L1130 246 L1140 244 L1150 260 L1170 300 Z"
        fill={`url(#${id}-oreum)`}
        className="stroke-gold"
        strokeOpacity="0.6"
      />
      <g className="stroke-gold" strokeOpacity="0.3">
        {[1048, 1066, 1086, 1106, 1126, 1144].map((x, i) => (
          <path key={x} d={`M${x} ${250 - (i % 2) * 6} L${x + (i < 3 ? -6 : 6)} 292`} />
        ))}
      </g>

      {/* 바다와 물결 */}
      <rect x={-SPILL} y="292" width={1200 + SPILL * 2} height="28" fill={`url(#${id}-sea)`} />
      {[
        { y: 294, len: 22, amp: 5, o: 0.6, s: 0 },
        { y: 304, len: 28, amp: 5, o: 0.4, s: 14 },
        { y: 314, len: 34, amp: 6, o: 0.28, s: 6 },
      ].map((w) => (
        <path key={w.y} d={wavePath(w.y, w.len, w.amp, 1200 + SPILL, w.s - Math.ceil(SPILL / (w.len * 2)) * w.len * 2)} fill="none" className="stroke-gold" strokeOpacity={w.o} />
      ))}

      {/* 테우 — 통나무를 엮어 만든 제주의 뗏목 배. 돛 하나를 달고 바다에 떠 있습니다 */}
      <g transform="translate(560 286)">
        <path d="M0 8 L46 8 L40 14 L6 14 Z" className="fill-meok stroke-gold" strokeOpacity="0.7" />
        <path d="M22 8 L22 -26" className="stroke-gold" strokeWidth="1.5" />
        <path d="M23 -24 Q38 -10 24 4 Z" className="fill-hanji" fillOpacity="0.55" />
      </g>
    </svg>
  );
}

/** 동백 한 가지와 감귤 두 알 — 제주의 겨울. 동백은 통꽃째 툭 떨어지는 꽃이라, 한 송이는 가지 아래에 떨어진 모습으로. */
export function CamelliaGyul({ className = "" }: Art) {
  const petals = [-90, -18, 54, 126, 198];
  // 끝이 둥근 꽃잎 하나(가운데에서 위로 뻗음). 회전해 다섯 장을 겹칩니다.
  const petal = "M0 0 C-12 -6 -14 -20 -6 -24 Q0 -27 6 -24 C14 -20 12 -6 0 0 Z";
  const leaf = "M0 0 Q14 -9 30 0 Q14 9 0 0 Z";
  return (
    <svg aria-hidden="true" viewBox="0 0 190 120" className={className}>
      {/* 가지 */}
      <path d="M4 108 Q46 92 70 72 Q86 58 104 54" fill="none" className="stroke-meok" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M58 80 Q60 66 72 56" fill="none" className="stroke-meok" strokeWidth="2" strokeLinecap="round" />
      {/* 잎 — 반짝이는 두꺼운 동백 잎. 먹빛에 금빛 잎맥 */}
      {[
        { x: 26, y: 98, r: -40 },
        { x: 44, y: 88, r: 30 },
        { x: 70, y: 70, r: -70 },
        { x: 82, y: 64, r: 10 },
      ].map((l) => (
        <g key={`${l.x}-${l.y}`} transform={`translate(${l.x} ${l.y}) rotate(${l.r})`}>
          <path d={leaf} className="fill-meok" />
          <path d="M2 0 L28 0" className="stroke-gold" strokeOpacity="0.6" />
          <path d="M8 -2 Q14 -6 20 -4" fill="none" className="stroke-hanji" strokeOpacity="0.25" />
        </g>
      ))}
      {/* 핀 꽃 — 다섯 장의 꽃잎이 겹치고, 가운데 노란 꽃술이 기둥처럼 모여 있습니다 */}
      <g transform="translate(112 50)">
        {petals.map((a) => (
          <path key={a} d={petal} transform={`rotate(${a + 90})`} className="fill-dongbaek stroke-meok" strokeOpacity="0.25" />
        ))}
        {petals.map((a) => (
          <path key={`in-${a}`} d={petal} transform={`rotate(${a + 126}) scale(0.55)`} className="fill-meok" fillOpacity="0.18" />
        ))}
        <circle r="6.5" className="fill-yuchae" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 4.5} cy={Math.sin((a * Math.PI) / 180) * 4.5} r="1.6" className="fill-gold" />
        ))}
      </g>
      {/* 꽃봉오리 */}
      <g transform="translate(64 50) rotate(-20)">
        <path d="M0 0 C-7 -4 -6 -14 0 -16 C6 -14 7 -4 0 0 Z" className="fill-dongbaek" />
        <path d="M0 0 C-5 -2 -6 -6 -3 -8 L0 -3 L3 -8 C6 -6 5 -2 0 0 Z" className="fill-meok" />
      </g>
      {/* 떨어진 꽃 한 송이 */}
      <g transform="translate(96 104) scale(0.5)">
        {petals.map((a) => (
          <path key={a} d={petal} transform={`rotate(${a + 90})`} className="fill-dongbaek" fillOpacity="0.85" />
        ))}
        <circle r="6" className="fill-yuchae" />
      </g>
      {/* 감귤 두 알 */}
      {[
        { x: 150, y: 88, r: 18 },
        { x: 174, y: 100, r: 12 },
      ].map((g) => (
        <g key={g.x}>
          <circle cx={g.x} cy={g.y} r={g.r} className="fill-primary" />
          <circle cx={g.x - g.r * 0.35} cy={g.y - g.r * 0.35} r={g.r * 0.22} className="fill-hanji" fillOpacity="0.35" />
          <ellipse cx={g.x + 4} cy={g.y - g.r - 2} rx="6" ry="2.5" transform={`rotate(-25 ${g.x + 4} ${g.y - g.r - 2})`} className="fill-meok" />
        </g>
      ))}
    </svg>
  );
}

/** 술독(옹기) 두 개 — 술이 익어 가는 항아리. */
export function Onggi({ className = "" }: Art) {
  return (
    <svg aria-hidden="true" viewBox="0 0 130 100" className={className}>
      {[
        { x: 8, s: 1 },
        { x: 70, s: 0.8 },
      ].map(({ x, s }) => (
        <g key={x} transform={`translate(${x} ${100 - 96 * s}) scale(${s})`}>
          <path d="M14 16 Q-6 44 8 80 Q30 96 52 80 Q66 44 46 16 Z" className="fill-meok" />
          <rect x="12" y="8" width="36" height="10" rx="3" className="fill-meok" />
          <path d="M6 42 Q30 50 54 42" fill="none" className="stroke-gold" strokeWidth="2" />
          <path d="M10 56 q5 -6 10 0 t10 0 t10 0 t10 0" fill="none" className="stroke-gold" strokeOpacity="0.6" />
          <ellipse cx="18" cy="30" rx="4" ry="9" className="fill-hanji" fillOpacity="0.15" />
        </g>
      ))}
    </svg>
  );
}

/** 제주 초가 — 바람에 날리지 않게 띠 지붕을 새끼줄로 엮어 덮고, 둘레를 돌담으로 쌓은 집. */
export function Choga({ className = "" }: Art) {
  return (
    <svg aria-hidden="true" viewBox="0 0 170 100" className={className}>
      {/* 돌 벽 */}
      <rect x="30" y="52" width="110" height="38" rx="4" className="fill-meok" />
      {[
        [44, 62],
        [70, 70],
        [118, 64],
        [128, 80],
        [52, 82],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" className="fill-hanji" fillOpacity="0.25" />
      ))}
      {/* 문 */}
      <rect x="76" y="62" width="20" height="28" rx="2" className="fill-gold" fillOpacity="0.8" />
      {/* 둥근 띠 지붕과 새끼줄 그물 */}
      <path d="M18 56 Q85 4 152 56 Q85 46 18 56 Z" className="fill-yuchae" />
      {/* 지붕 위 곡선의 높이(위에서 잰 값)에서 처마까지 줄을 내립니다 */}
      {[
        [40, 45],
        [62, 37],
        [85, 34],
        [108, 37],
        [130, 45],
      ].map(([x, top]) => (
        <path key={x} d={`M${x} ${top} L${x} 53`} className="stroke-meok" strokeOpacity="0.55" />
      ))}
      <path d="M28 46 Q85 14 142 46" fill="none" className="stroke-meok" strokeOpacity="0.55" />
      <path d="M40 34 Q85 10 130 34" fill="none" className="stroke-meok" strokeOpacity="0.45" />
      {/* 앞 돌담 */}
      <path d="M0 96 Q10 88 20 96 Q30 88 40 96 M130 96 Q140 88 150 96 Q160 88 170 96" fill="none" className="stroke-meok" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** 돌하르방 — 벙거지 모자, 툭 튀어나온 눈, 긴 코, 배 위에 얹은 두 손. 제주를 지키는 돌 할아버지. */
export function Dolhareubang({ className = "" }: Art) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 220" className={className}>
      {/* 몸 */}
      <path d="M26 48 Q12 130 22 212 L98 212 Q108 130 94 48 Z" className="fill-meok" />
      {/* 모자 */}
      <path d="M24 48 Q22 4 60 4 Q98 4 96 48 Z" className="fill-meok stroke-gold" strokeOpacity="0.5" />
      <path d="M22 48 Q60 56 98 48" fill="none" className="stroke-gold" strokeOpacity="0.7" strokeWidth="2" />
      {/* 눈 */}
      {[42, 78].map((x) => (
        <g key={x}>
          <circle cx={x} cy="74" r="12" fill="none" className="stroke-gold" strokeWidth="2.5" />
          <circle cx={x} cy="74" r="4.5" className="fill-gold" />
        </g>
      ))}
      {/* 코와 입 */}
      <path d="M60 76 Q48 104 50 114 Q60 124 70 114 Q72 104 60 76" fill="none" className="stroke-gold" strokeWidth="2" />
      <path d="M48 128 Q60 133 72 128" fill="none" className="stroke-gold" strokeWidth="2" strokeLinecap="round" />
      {/* 두 손 — 한 손은 위, 한 손은 아래 */}
      <path d="M26 154 Q58 140 90 152" fill="none" className="stroke-gold" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M30 180 Q62 168 94 182" fill="none" className="stroke-gold" strokeWidth="2.5" strokeLinecap="round" />
      {/* 현무암 구멍 */}
      {[
        [40, 100],
        [82, 108],
        [46, 196],
        [76, 200],
        [62, 160],
        [52, 26],
        [72, 22],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" className="fill-hanji" fillOpacity="0.25" />
      ))}
    </svg>
  );
}
