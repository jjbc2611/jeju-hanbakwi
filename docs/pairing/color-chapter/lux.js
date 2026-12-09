// 예시 화면 전용(더미) — 제주 색고리 고급판. 빛을 고르면 가운데에 그 빛의 제주 사진이 들어온다
// 색은 너무 쨍하지 않게 채도를 한 단계 눌러 고급스럽게 맞췄다
const LUX = [
  { id: 'camellia',  no: '01', name: '동백 붉은빛',   en: 'Camellia Red',     c: '#A3202C', place: '위미 동백군락',
    line: '눈 속에서도 지지 않는 꽃처럼,<br>속을 천천히 데우는 한 잔', notes: ['묵직함', '구수', '긴 여운'], drinks: ['고소리술', '오메기술'], food: ['흑돼지 수육', '방어회'] },
  { id: 'citrus',    no: '02', name: '감귤 귤빛',     en: 'Mandarin',         c: '#E07A2C', place: '서귀포 귤밭',
    line: '햇볕을 머금은 귤밭처럼,<br>새콤달콤 환한 한 잔', notes: ['새콤', '달콤', '산뜻'], drinks: ['감귤 와인', '제주 수제 맥주'], food: ['한라봉 디저트', '숙성 치즈', '귤 정과'] },
  { id: 'canola',    no: '03', name: '유채 노란빛',   en: 'Canola Yellow',    c: '#D9B92C', place: '녹산로 · 산방산',
    line: '봄 들판처럼 달큰하고<br>부드러운 한 사발', notes: ['달콤', '구수', '부드러움'], drinks: ['제주 막걸리', '감귤 와인'], food: ['빙떡', '해물파전'] },
  { id: 'gosari',    no: '04', name: '고사리 순빛',   en: 'Bracken Olive',    c: '#7E6436', place: '한라산 들녘',
    line: '비 온 뒤 꺾은 고사리처럼,<br>구수하고 곧은 한 잔', notes: ['구수', '깔끔', '쌉쌀'], drinks: ['고소리술', '제주 막걸리'], food: ['고사리 육개장', '고사리 전'] },
  { id: 'oreum',     no: '05', name: '오름 풀빛',     en: 'Oreum Grass',      c: '#5E8C46', place: '새별오름 · 용눈이오름',
    line: '풀 내음 나는 오름길 끝,<br>구수한 막걸리 한 사발', notes: ['구수', '달콤', '편안함'], drinks: ['제주 막걸리', '오메기술'], food: ['메밀묵', '빙떡'] },
  { id: 'jade',      no: '06', name: '바다 옥빛',     en: 'Jade Sea',         c: '#2F8F9A', place: '협재 · 금능 바다',
    line: '얕은 바다처럼<br>시원하고 맑은 거품', notes: ['청량', '새콤', '깔끔'], drinks: ['제주 수제 맥주', '제주 지역 소주'], food: ['한치 물회', '자리돔 강회'] },
  { id: 'hydrangea', no: '07', name: '수국 보랏빛',   en: 'Hydrangea Violet', c: '#5B57A0', place: '종달리 수국길',
    line: '초여름 수국처럼<br>향긋하고 여린 한 잔', notes: ['향긋', '달콤', '여림'], drinks: ['감귤 와인', '오메기술'], food: ['문어숙회', '과일 화채'] },
  { id: 'cherry',    no: '08', name: '왕벚 분홍빛',   en: 'Cherry Pink',      c: '#C97895', place: '전농로 벚꽃길',
    line: '흩날리는 꽃잎처럼<br>달콤하고 산뜻한 한 잔', notes: ['달콤', '산뜻', '꽃향'], drinks: ['오메기술', '감귤 와인'], food: ['화전', '쑥떡'] },
];
const KIND = { '오메기술': '맑은 술 · 약주', '고소리술': '증류식 소주', '감귤 와인': '과실주', '제주 막걸리': '탁주', '제주 수제 맥주': '맥주', '제주 지역 소주': '희석식 소주' };
const ABOUT = {
  '오메기술': '차조로 빚은 제주의 맑은 술. 은은한 단맛 끝에 산미가 남아요.',
  '고소리술': '소줏고리에 불을 지펴 한 방울씩 내린 증류주. 구수하고 길게 남아요.',
  '감귤 와인': '제주 감귤을 그대로 빚은 과실주. 차게 두면 산미가 또렷해져요.',
  '제주 막걸리': '쌀과 물로 빚은 탁주. 부드러운 단맛과 구수함이 함께 와요.',
  '제주 수제 맥주': '제주의 물과 감귤 껍질로 향을 낸 맥주. 가볍고 산뜻해요.',
  '제주 지역 소주': '화산암반수로 만든 맑은 소주. 깔끔하게 떨어져요.',
};
// 사진 출처 — photos/CREDITS.md 와 같게 (없으면 색 바탕으로 대신)
const CREDIT = window.LUX_CREDIT || {};

function luxArc(a0, a1, R, r, cx, cy) {
  const p = (a, rr) => [cx + rr * Math.cos(a * Math.PI / 180), cy + rr * Math.sin(a * Math.PI / 180)];
  const [x1, y1] = p(a0, R), [x2, y2] = p(a1, R), [x3, y3] = p(a1, r), [x4, y4] = p(a0, r);
  return `M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${r} ${r} 0 0 0 ${x4} ${y4}Z`;
}

function luxWheel(el, pickId, o) {
  const S = o.size, cx = S / 2, cy = S / 2, R = o.R, r = o.r, n = LUX.length, step = 360 / n, gap = 1.1;
  const p = LUX.find((x) => x.id === pickId), uid = el.id;
  let s = `<defs><clipPath id="cp${uid}"><circle cx="${cx}" cy="${cy}" r="${r - o.inset}"/></clipPath>
    <radialGradient id="vg${uid}" cx=".5" cy=".5" r=".5"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
    <linearGradient id="sh${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>`;
  // 바깥 눈금 고리
  s += `<circle cx="${cx}" cy="${cy}" r="${R + o.pop + 10}" fill="none" stroke="${o.hair}" stroke-width=".6"/>`;
  LUX.forEach((x, i) => {
    const mid = -90 + i * step, on = x.id === pickId, push = on ? o.pop : 0;
    const dx = push * Math.cos(mid * Math.PI / 180), dy = push * Math.sin(mid * Math.PI / 180);
    const d = luxArc(mid - step / 2 + gap, mid + step / 2 - gap, R, r, cx + dx, cy + dy);
    // focus 가 있으면 그 계절의 빛만 또렷하게, 나머지는 흐리게
    const op = on ? 1 : (o.focus && !o.focus.includes(x.id) ? .2 : o.dim);
    s += `<path d="${d}" fill="${x.c}" opacity="${op}"/><path d="${d}" fill="url(#sh${uid})" opacity="${op}"/>`;
    // 번호
    const lr = R + o.pop + 24, lx = cx + lr * Math.cos(mid * Math.PI / 180), ly = cy + lr * Math.sin(mid * Math.PI / 180);
    s += `<text x="${lx}" y="${ly + 3.5}" text-anchor="middle" font-size="${o.num}" letter-spacing=".08em" fill="${on ? x.c : o.numc}" font-family="Cormorant Garamond,Noto Serif KR,serif" font-weight="${on ? 700 : 400}">${x.no}</text>`;
    if (o.mark && o.mark.includes(x.id)) { // 지금 제철인 빛 — 번호 바깥에 작은 금빛 점
      const mr = R + o.pop + 24 + o.num + 4;
      s += `<circle cx="${cx + mr * Math.cos(mid * Math.PI / 180)}" cy="${cy + mr * Math.sin(mid * Math.PI / 180)}" r="${o.num / 4}" fill="#D9B46A"/>`;
    }
    if (on) { // 고른 조각 바깥의 짧은 선
      const a = mid * Math.PI / 180;
      s += `<line x1="${cx + (R + o.pop + 4) * Math.cos(a)}" y1="${cy + (R + o.pop + 4) * Math.sin(a)}" x2="${cx + (R + o.pop + 14) * Math.cos(a)}" y2="${cy + (R + o.pop + 14) * Math.sin(a)}" stroke="${x.c}" stroke-width="1.4"/>`;
    }
  });
  // 가운데: 사진(없으면 색 바탕)
  s += `<circle cx="${cx}" cy="${cy}" r="${r - o.inset + 6}" fill="none" stroke="${p.c}" stroke-width="1" opacity=".9"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r - o.inset}" fill="${p.c}"/>`;
  s += `<image href="photos/${p.id === 'sunset' ? 'sunset.png' : p.id + '.jpg'}" x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp${uid})"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r - o.inset}" fill="url(#vg${uid})"/>`;
  el.innerHTML = `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" style="overflow:visible;display:block">${s}</svg>`;
}

function luxCredit(id) {
  const c = CREDIT[id];
  return c ? `사진 · ${c.author} · ${c.license}` : '사진 준비 중';
}
