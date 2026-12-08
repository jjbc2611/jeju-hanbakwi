// 예시 화면 전용(더미) — 먼셀 표색계처럼 제주의 빛 12가지를 고리로 두르고, 가운데에 제주도를 그린다
// 순서는 색상환 순서(빨강 → 주황 → 노랑 → 연두 → 초록 → 청록 → 파랑 → 보라 → 분홍)
const JEJU = [
  { id: 'camellia', name: '동백 붉은빛',   c: '#B3242F', place: '위미 동백군락',     at: [35, 30],
    line: '눈 속에서도 지지 않는 꽃처럼, 속을 데우는 한 잔', drinks: ['고소리술', '오메기술'], food: '흑돼지 수육 · 방어회' },
  { id: 'sunset',   name: '노을 주홍빛',   c: '#E0533A', place: '수월봉 해넘이',     at: [-88, 8],
    line: '해 지는 서쪽 바다, 붉게 익은 약주 한 잔', drinks: ['오메기술', '감귤 와인'], food: '옥돔구이 · 전복구이' },
  { id: 'citrus',   name: '감귤 귤빛',     c: '#F27A1D', place: '서귀포 귤밭',       at: [8, 30],
    line: '햇볕을 머금은 귤밭처럼, 새콤달콤 환한 한 잔', drinks: ['감귤 와인', '제주 수제 맥주'], food: '한라봉 디저트 · 치즈 · 귤 정과' },
  { id: 'canola',   name: '유채 노란빛',   c: '#F2C81E', place: '녹산로 · 산방산',   at: [46, 6],
    line: '봄 들판처럼 달큰하고 부드러운 한 사발', drinks: ['제주 막걸리', '감귤 와인'], food: '빙떡 · 해물파전' },
  { id: 'gosari',   name: '고사리 순빛',   c: '#8C8B32', place: '한라산 들녘',       at: [22, -4],
    line: '비 온 뒤 꺾은 고사리처럼, 구수하고 곧은 한 잔', drinks: ['고소리술', '제주 막걸리'], food: '고사리 육개장 · 고사리 전' },
  { id: 'barley',   name: '청보리 연둣빛', c: '#A8C23E', place: '가파도 청보리밭',   at: [-52, 50],
    line: '바람에 눕는 보리처럼 가볍게 톡 쏘는 한 잔', drinks: ['제주 수제 맥주', '제주 막걸리'], food: '보리빵 · 한치튀김' },
  { id: 'oreum',    name: '오름 풀빛',     c: '#5E9440', place: '동부 오름 군락',    at: [56, -12],
    line: '풀 내음 나는 오름길 끝, 구수한 막걸리', drinks: ['제주 막걸리', '오메기술'], food: '메밀묵 · 빙떡' },
  { id: 'greentea', name: '녹차밭 초록빛', c: '#2E7D4F', place: '서광 녹차밭',       at: [-48, 16],
    line: '차밭 사이를 걷듯 은은하고 맑은 한 잔', drinks: ['오메기술', '제주 지역 소주'], food: '오메기떡 · 녹차 다식' },
  { id: 'jade',     name: '바다 옥빛',     c: '#25A3A0', place: '협재 · 금능 바다',  at: [-74, -14],
    line: '얕은 바다처럼 시원하고 맑은 거품', drinks: ['제주 수제 맥주', '제주 지역 소주'], food: '한치 물회 · 자리돔 강회' },
  { id: 'deepsea',  name: '바다 쪽빛',     c: '#1C5F8F', place: '김녕 · 세화 바다',  at: [52, -30],
    line: '깊은 바다처럼 깔끔하고 곧게 떨어지는 한 잔', drinks: ['제주 지역 소주', '고소리술'], food: '고등어회 · 갈치조림' },
  { id: 'hydrangea',name: '수국 보랏빛',   c: '#6A5AA8', place: '종달리 수국길',     at: [80, -20],
    line: '초여름 수국처럼 향긋하고 여린 한 잔', drinks: ['감귤 와인', '오메기술'], food: '문어숙회 · 과일 화채' },
  { id: 'cherry',   name: '왕벚 분홍빛',   c: '#D9638F', place: '전농로 벚꽃길',     at: [-6, -30],
    line: '흩날리는 꽃잎처럼 달콤하고 산뜻한 한 잔', drinks: ['오메기술', '감귤 와인'], food: '화전 · 쑥떡' },
];
// 술 종류 이름(술 이름은 api/data/topic_local.json 의 drinks 와 같게)
const KIND = { '오메기술': '맑은 술(약주)', '고소리술': '증류식 소주', '감귤 와인': '과실주', '제주 막걸리': '탁주', '제주 수제 맥주': '맥주', '제주 지역 소주': '희석식 소주' };

function arc(a0, a1, R, r, cx, cy) {
  const p = (a, rr) => [cx + rr * Math.cos(a * Math.PI / 180), cy + rr * Math.sin(a * Math.PI / 180)];
  const [x1, y1] = p(a0, R), [x2, y2] = p(a1, R), [x3, y3] = p(a1, r), [x4, y4] = p(a0, r);
  return `M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${r} ${r} 0 0 0 ${x4} ${y4}Z`;
}

// 제주도 실루엣(어림) — 가로 약 180, 세로 약 80, 위가 북쪽(제주시), 아래가 남쪽(서귀포)
const ISLAND = 'M-92 6 C-90 -10 -72 -24 -46 -31 C-20 -39 10 -41 40 -35 C60 -31 76 -25 86 -17 C93 -14 97 -6 91 0 C84 9 70 20 50 28 C26 38 -4 41 -34 37 C-60 33 -84 24 -92 6Z';

function drawWheel(el, pickId, o) {
  const S = o.size, cx = S / 2, cy = S / 2, R = o.R, r = o.r, n = JEJU.length, step = 360 / n, gap = 1.6;
  const pick = JEJU.find((x) => x.id === pickId);
  let svg = '';
  // 고리 조각
  JEJU.forEach((x, i) => {
    const mid = -90 + i * step, on = x.id === pickId, push = on ? o.pop : 0;
    const dx = push * Math.cos(mid * Math.PI / 180), dy = push * Math.sin(mid * Math.PI / 180);
    svg += `<path d="${arc(mid - step / 2 + gap, mid + step / 2 - gap, R, r, cx + dx, cy + dy)}" fill="${x.c}" ${on ? 'stroke="#1C1A17" stroke-width="3"' : ''}/>`;
    if (o.labels) {
      const lr = R + o.pop + 16, lx = cx + lr * Math.cos(mid * Math.PI / 180), ly = cy + lr * Math.sin(mid * Math.PI / 180);
      const anchor = Math.abs(lx - cx) < 20 ? 'middle' : lx > cx ? 'start' : 'end';
      svg += `<text x="${lx}" y="${ly + 4}" text-anchor="${anchor}" font-size="13" font-weight="${on ? 700 : 400}" fill="${on ? '#1C1A17' : '#6B7280'}">${x.name}</text>`;
    }
  });
  // 가운데: 고른 빛으로 물든 바다 + 제주도
  const k = o.island;
  svg += `<circle cx="${cx}" cy="${cy}" r="${r - 10}" fill="#fff"/>`;
  svg += `<circle cx="${cx}" cy="${cy}" r="${r - 10}" fill="${pick.c}" opacity=".12"/>`;
  svg += `<g transform="translate(${cx} ${cy - r * 0.12}) scale(${k})">
    <path d="${ISLAND}" fill="#EFE7D4" stroke="#A8834A" stroke-width="${1.2 / k}"/>
    <ellipse cx="99" cy="-22" rx="5" ry="3" fill="#EFE7D4" stroke="#A8834A" stroke-width="${1 / k}"/>
    <ellipse cx="-52" cy="50" rx="4" ry="2.5" fill="#EFE7D4" stroke="#A8834A" stroke-width="${1 / k}"/>
    <path d="M-34 10 C-20 -4 -10 -12 0 -13 C10 -12 20 -4 34 10" fill="#D9CDB0" opacity=".7"/>
    <path d="M-8 -9 C-4 -12 4 -12 8 -9 C4 -7 -4 -7 -8 -9Z" fill="#fff"/>
    <circle cx="-30" cy="-2" r="3" fill="#D9CDB0"/><circle cx="62" cy="-6" r="3.5" fill="#D9CDB0"/><circle cx="48" cy="-16" r="2.6" fill="#D9CDB0"/>
    <circle cx="${pick.at[0]}" cy="${pick.at[1]}" r="${9 / k * 1.4}" fill="${pick.c}" opacity=".25"/>
    <circle cx="${pick.at[0]}" cy="${pick.at[1]}" r="${4.5 / k * 1.4}" fill="${pick.c}" stroke="#fff" stroke-width="${1.5 / k}"/>
  </g>`;
  svg += `<text x="${cx}" y="${cy + r * 0.42}" text-anchor="middle" font-size="${o.fs}" font-weight="700" fill="${pick.c}" font-family="Noto Serif KR,serif">${pick.name}</text>`;
  svg += `<text x="${cx}" y="${cy + r * 0.42 + o.fs + 4}" text-anchor="middle" font-size="${o.fs * 0.62}" fill="#6B7280">📍 ${pick.place}</text>`;
  el.innerHTML = `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" font-family="Pretendard,Malgun Gothic,sans-serif" style="overflow:visible">${svg}</svg>`;
}

// 아래쪽 추천 술 카드
function drawPick(el, pickId, compact) {
  const p = JEJU.find((x) => x.id === pickId);
  const card = (d, best) => `<div class="dc"><div style="display:flex;align-items:center;gap:10px">
      <span style="width:${compact ? 34 : 42}px;height:${compact ? 34 : 42}px;border-radius:999px;background:${p.c}22;display:flex;align-items:center;justify-content:center">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${p.c}" stroke-width="2"><path d="M8 22h8M12 15v7M6 3h12l-1 6a5 5 0 0 1-10 0z"/></svg></span>
      <div><b class="serif" style="font-size:${compact ? 15 : 17}px">${d}</b><p class="muted" style="font-size:11px">${KIND[d]}</p></div>
      ${best ? '<span class="pill" style="margin-left:auto;background:var(--meok);color:var(--gold)">으뜸 추천</span>' : '<span class="pill" style="margin-left:auto;border:1px solid var(--line);color:var(--muted)">함께 추천</span>'}
    </div></div>`;
  el.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px"><span style="width:14px;height:14px;border-radius:4px;background:${p.c}"></span>
      <span class="mark" style="letter-spacing:.15em">${p.name} · 이 빛에 어울리는 술</span></div>
    <p class="serif" style="font-size:${compact ? 17 : 24}px;color:var(--meok);margin-top:8px;line-height:1.45">${p.line}</p>
    <div style="display:grid;grid-template-columns:${compact ? '1fr' : '1fr 1fr'};gap:${compact ? 0 : 14}px">${card(p.drinks[0], true)}${card(p.drinks[1], false)}</div>
    <div class="dc" style="border-style:dashed"><b class="serif" style="font-size:13px;color:var(--bam)">곁들임 · </b><span style="font-size:13px">${p.food}</span></div>`;
}
