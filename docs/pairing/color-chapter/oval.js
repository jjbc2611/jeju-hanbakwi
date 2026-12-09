// 예시 화면 전용 — 다섯 빛을 타원 둘레에 놓고, 고른 빛을 가운데에 섞어 보여 준다
const COLORS = {
  sea:    { name: '바다 쪽빛',   short: '바다',   c: ['#43B3B8', '#1C7C99', '#0E4C6B'], deg: -90 },
  oreum:  { name: '오름 풀빛',   short: '오름',   c: ['#A3C277', '#6E9447', '#3F6430'], deg: -162 },
  camel:  { name: '동백 붉은빛', short: '동백',   c: ['#D2464E', '#A8242C', '#7E1A21'], deg: -18 },
  gosari: { name: '고사리 순빛', short: '고사리', c: ['#A5A04F', '#7A7434', '#5A4A26'], deg: 126 },
  citrus: { name: '감귤 귤빛',   short: '감귤',   c: ['#F6A23A', '#F26B1D', '#D4560F'], deg: 54 },
};

// el: 넣을 곳, picked: 고른 빛 id 배열(1~2개), o: {w,h,r,center}
function drawOval(el, picked, o) {
  const W = o.w, H = o.h, cx = W / 2, cy = H / 2;
  const rx = W / 2 - o.r - 8, ry = H / 2 - o.r - 14;
  const pos = (d) => [cx + rx * Math.cos(d * Math.PI / 180), cy + ry * Math.sin(d * Math.PI / 180)];
  let defs = '', body = '';
  // 바깥 타원 길
  body += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#A8834A" stroke-opacity=".45" stroke-dasharray="3 6"/>`;
  // 가운데: 고른 빛을 섞은 타원
  const cs = picked.map((k) => COLORS[k].c[1]);
  const stops = cs.length === 1
    ? `<stop offset="0" stop-color="${COLORS[picked[0]].c[0]}"/><stop offset="1" stop-color="${COLORS[picked[0]].c[2]}"/>`
    : `<stop offset=".1" stop-color="${cs[0]}"/><stop offset=".9" stop-color="${cs[1]}"/>`;
  defs += `<linearGradient id="mix${el.id}" x1="0" y1="0" x2="1" y2="1">${stops}</linearGradient>`;
  // 고른 빛 → 가운데 잇는 선
  picked.forEach((k) => { const [x, y] = pos(COLORS[k].deg);
    body += `<line x1="${x}" y1="${y}" x2="${cx}" y2="${cy}" stroke="${COLORS[k].c[1]}" stroke-width="3" stroke-opacity=".55"/>`; });
  const ex = o.center[0], ey = o.center[1];
  body += `<ellipse cx="${cx}" cy="${cy}" rx="${ex}" ry="${ey}" fill="url(#mix${el.id})" stroke="#fff" stroke-width="4"/>`;
  body += `<text x="${cx}" y="${cy - ey * 0.18}" text-anchor="middle" fill="#fff" font-size="${o.fs * 0.8}" opacity=".9">${picked.map((k) => COLORS[k].short).join(' × ')}</text>`;
  body += `<text x="${cx}" y="${cy + ey * 0.28}" text-anchor="middle" fill="#fff" font-size="${o.fs * 1.35}" font-weight="700" font-family="Noto Serif KR,serif">${o.drink}</text>`;
  // 둘레의 다섯 빛
  Object.entries(COLORS).forEach(([k, v]) => {
    const [x, y] = pos(v.deg), on = picked.includes(k);
    defs += `<linearGradient id="g${el.id}${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${v.c[0]}"/><stop offset=".55" stop-color="${v.c[1]}"/><stop offset="1" stop-color="${v.c[2]}"/></linearGradient>`;
    if (on) body += `<circle cx="${x}" cy="${y}" r="${o.r + 7}" fill="none" stroke="#1C1A17" stroke-width="2.5"/>`;
    body += `<circle cx="${x}" cy="${y}" r="${o.r}" fill="url(#g${el.id}${k})" ${on ? '' : 'opacity=".9"'}/>`;
    if (on) body += `<path d="M${x - 7} ${y} l5 5 l10 -11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    const ty = v.deg > 0 ? y + o.r + o.fs + 8 : y + o.r + o.fs + 6;
    body += `<text x="${x}" y="${ty}" text-anchor="middle" font-size="${o.fs}" font-weight="${on ? 700 : 500}" fill="#1C1A17" font-family="Noto Serif KR,serif" stroke="#F4EEE2" stroke-width="5" paint-order="stroke">${v.name}</text>`;
  });
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Pretendard,Malgun Gothic,sans-serif"><defs>${defs}</defs>${body}</svg>`;
}
