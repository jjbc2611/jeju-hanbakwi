import json, html
d = json.load(open('api/data/topic_local.json', encoding='utf-8'))
short = {'etc':'이색주','flower':'꽃술','makgeolli':'막걸리','yakju':'약주 · 청주','beer':'맥주','soju':'소주','fruit':'과실주 / 와인'}
tp = {}
for dr in d['drinks']:
    for m in dr.get('makers', []):
        tp.setdefault(m['brewery'], [])
        if m['type'] not in tp[m['brewery']]: tp[m['brewery']].append(m['type'])
pos = {'제주샘주':(467,592),'제주술익는집':(993,638),'술도가제주바당':(1098,508),'낙화곡주':(1188,491),'제주곶밭':(509,830)}
FOOT = '<svg viewBox="0 0 24 24" width="{s}" height="{s}" fill="currentColor"><ellipse cx="8.3" cy="14.6" rx="3.1" ry="4.6" transform="rotate(-8 8.3 14.6)"/><circle cx="5.4" cy="8.6" r="1.35"/><circle cx="8.4" cy="6.4" r="1.45"/><circle cx="11.5" cy="6.2" r="1.4"/><circle cx="14" cy="7.7" r="1.25"/><ellipse cx="16.4" cy="17.8" rx="2.4" ry="3.6" transform="rotate(12 16.4 17.8)" opacity=".55"/></svg>'
def foot(s): return FOOT.replace('{s}', str(s))
BR = '<svg viewBox="0 0 24 24" width="{s}" height="{s}" fill="none" stroke="#2b2118" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V10l5 3V9l5 3V6h3v6h5v9z"/></svg>'
def br(s): return BR.replace('{s}', str(s))
marks = ''.join(f'<div class="pin" style="left:{x-133}px;top:{y-340}px"><span class="b">{br(20)}</span><span class="f">{foot(13)}</span></div>' for x, y in pos.values())
def rows(city):
    out = ''
    for b in d['breweries']:
        if b['area'] != city: continue
        v = bool(b['visit'])
        tags = ''.join(f'<i>{short[t]}</i>' for t in tp.get(b['name'], []))
        out += f'<li class="{"v" if v else ""}"><span class="ic"><span class="b">{br(20)}</span>{("<span class=f>"+foot(13)+"</span>") if v else ""}</span><div class="nm"><b>{html.escape(b["name"])}</b><small>{html.escape(b["town"])}</small></div><div class="tg">{"<em>탐방 가능</em>" if v else ""}{tags}</div></li>'
    return out
def cnt(c): return sum(1 for b in d['breweries'] if b['area']==c)
page = f'''<!doctype html><meta charset="utf-8"><style>
*{{box-sizing:border-box}}body{{margin:0;background:#f6f0e4;font-family:'Malgun Gothic',sans-serif;color:#2b2118;width:1160px;padding:28px 20px}}
h1{{font-size:20px;margin:0 0 6px}}p.n{{margin:0 0 14px;color:#8a7a62;font-size:13px}}
.map{{position:relative;width:1120px;height:716px;background:url(map-now.png) -133px -340px;border-radius:18px;overflow:hidden;border:1px solid #d9cfba}}
.pin{{position:absolute;width:0;height:0}}
.b{{position:absolute;left:-16px;top:-16px;width:32px;height:32px;border-radius:50%;background:#fbf4e6;border:1.5px solid #c8a96a;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px #0003}}
.pin .f{{position:absolute;left:5px;top:5px;width:22px;height:22px;border-radius:50%;background:#a8472a;color:#fff;display:flex;align-items:center;justify-content:center;border:2px solid #fbf4e6;box-shadow:0 1px 3px #0004}}
.pin .b{{left:-16px;top:-16px}}.pin .f{{left:2px;top:2px}}
.legend{{position:absolute;left:16px;bottom:16px;background:#fffdf7ee;border:1px solid #d9cfba;border-radius:12px;padding:10px 14px;font-size:13px;display:flex;gap:16px;align-items:center}}
.legend .m{{position:relative;width:34px;height:30px;display:inline-block;vertical-align:middle}}
.legend .m .b{{position:absolute;left:0;top:0;transform:none;width:26px;height:26px}}.legend .m .f{{position:absolute;left:12px;top:12px;width:19px;height:19px;border-radius:50%;background:#a8472a;color:#fff;display:flex;align-items:center;justify-content:center;border:2px solid #fbf4e6}}
.zoom{{margin:14px 0;display:flex;align-items:center;gap:22px;font-size:13px;color:#6b5c46}}
.zoom .big{{position:relative;width:96px;height:84px}}.zoom .big .b{{width:76px;height:76px;left:0;top:0;border-width:3px}}.zoom .big .f{{position:absolute;left:46px;top:44px;width:46px;height:46px;border-radius:50%;background:#a8472a;color:#fff;display:flex;align-items:center;justify-content:center;border:4px solid #fbf4e6;box-shadow:0 2px 6px #0004}}
.cols{{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:6px}}
h2{{font-size:18px;margin:0 0 8px;padding-bottom:8px;border-bottom:1px solid #d9cfba}}h2 small{{font-size:12px;color:#8a7a62;margin-left:8px;font-weight:400}}
ul{{list-style:none;margin:0;padding:0;display:grid;gap:8px}}
li{{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #e6dcc6;border-radius:16px;padding:10px 14px}}
li.v{{border-color:#d7b98a}}
.ic{{position:relative;width:42px;height:42px;flex:none}}.ic .b{{left:0;top:0;width:40px;height:40px}}.ic .f{{position:absolute;right:-5px;bottom:-5px;width:20px;height:20px;border-radius:50%;background:#a8472a;color:#fff;display:flex;align-items:center;justify-content:center;border:2px solid #fff}}
.nm{{flex:1;min-width:0}}.nm b{{display:block;font-size:15px}}.nm small{{color:#8a7a62;font-size:11.5px}}
.tg{{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end;max-width:150px}}.tg i{{font-style:normal;font-size:11px;border:1px solid #e0d3b8;border-radius:99px;padding:2px 8px;color:#6b5c46;background:#faf5ea}}
.tg em{{font-style:normal;font-size:11px;font-weight:700;border-radius:99px;padding:2px 8px;color:#a8472a;background:#f6e1d8}}
.tag{{display:inline-block;background:#a8472a;color:#fff;font-size:12px;padding:3px 10px;border-radius:99px;margin-bottom:10px}}
</style>
<span class="tag">예시본 · 경험하기</span>
<h1>① 지도 — 탐방까지 가능한 양조장은 발자국 표시가 겹쳐 보여요</h1>
<p class="n">탐방 · 체험(예약)이 가능한 5곳: 제주샘주 · 제주술익는집 · 술도가제주바당 · 낙화곡주 · 제주곶밭</p>
<div class="map">{marks}<div class="legend"><span class="m"><span class="b">{br(15)}</span></span>양조장 <span class="m"><span class="b">{br(15)}</span><span class="f">{foot(11)}</span></span>탐방 · 체험 가능</div></div>
<div class="zoom"><div class="big"><span class="b">{br(40)}</span><span class="f">{foot(26)}</span></div><div>양조장 아이콘의 오른쪽 아래에 <b>발자국 배지</b>가 살짝 겹쳐요.<br>목록에서도 같은 배지와 「탐방 가능」 표시가 붙어요.</div></div>
<h1>② 목록 — 제주시 | 서귀포시 를 왼쪽 · 오른쪽으로</h1>
<div class="cols"><section><h2>제주시<small>{cnt("제주시")}곳</small></h2><ul>{rows("제주시")}</ul></section><section><h2>서귀포시<small>{cnt("서귀포시")}곳</small></h2><ul>{rows("서귀포시")}</ul></section></div>
'''
open('docs/pairing/experience-split/mock.html', 'w', encoding='utf-8').write(page)
