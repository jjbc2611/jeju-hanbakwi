// 도감의 간단한 제주 그림 지도 계산(웹의 lib/jejuMap.ts 와 같은 자료 · 규칙).
// 실제 지도 대신 참고 그림(제주 읍 · 면 지도)을 따라 그린 그림 지도라, 정확한 길 찾기에는 쓰지 않습니다.
// 모양 자료는 jeju_map_shapes.dart 에, 그리는 일은 screens/dogam/jeju_map_view.dart 에 있고, 여기는 자리 계산과 지역 이름만 다룹니다.

import 'dart:ui' show Offset;

/// 그림의 가로 · 세로. 참고 그림에서 섬과 둘레의 작은 섬들이 들어가는 만큼 잘랐습니다.
const mapWidth = 830.0;
const mapHeight = 530.0;

/// 화면에 보이는 범위(웹의 VIEW 와 같은 값). 그림 좌표(0~830, 0~530)는 그대로 두고, 보이는 창만 넓혀 섬을 가운데로 옮겼습니다.
/// 본섬이 위쪽 테두리에 붙어 보여, 둘레에 바다를 두르고 본섬의 가운데가 창의 가운데 가까이 오게 했습니다(마라도까지 보이게).
/// 가로 : 세로 비율은 830 : 530 과 같게 둬서 지도 상자 크기는 그대로입니다.
const viewLeft = -46.0;
const viewTop = -45.0;
const viewWidth = 908.0;
const viewHeight = 580.0;

/// 그림 지도의 자리 → 화면 폭 [width] 인 지도 상자 안의 자리.
Offset toView(Offset p, double width) => (p - const Offset(viewLeft, viewTop)) * (width / viewWidth);

/// 경도 · 위도 → 그림 지도 안의 자리(왼쪽 위가 0, 0).
/// 참고 그림 위 우도 · 차귀도 · 가파도 · 마라도 · 비양도의 자리와 실제 좌표를 맞춰 얻은 비율입니다(경도 1도 = 가로 967, 위도 1도 = 세로 1075).
Offset project(double lng, double lat) => Offset(22 + (lng - 126.14) * 967, 80 + (33.505 - lat) * 1075);

/// 너무 가까운 표시끼리 겹치지 않게 살짝 밀어 냅니다. 두 점이 [gap] 보다 가까우면 반대쪽으로 모자란 만큼의 절반씩 밉니다.
/// 몇 번 되풀이해 셋 이상 몰려도 풀리게 합니다. 받은 목록은 바꾸지 않고 새 자리를 돌려줍니다.
List<Offset> spreadPoints(List<Offset> points, double gap) {
  final out = [...points];
  for (var round = 0; round < 5; round++) {
    for (var i = 0; i < out.length; i++) {
      for (var j = i + 1; j < out.length; j++) {
        final d = out[j] - out[i];
        final dist = d.distance;
        if (dist >= gap) continue;
        // 딱 같은 자리면 방향이 없으니 옆(동쪽)으로 밉니다
        final unit = dist == 0 ? const Offset(1, 0) : d / dist;
        final push = unit * ((gap - dist) / 2);
        out[i] = out[i] - push;
        out[j] = out[j] + push;
      }
    }
  }
  return out;
}

/// 그림 지도의 지역 하나. [name] 은 서버 자료(특산품의 regions 등)와 맞춘 이름, [title] 은 지도에 적는 이름입니다.
/// [part] 가 있으면 그 이름의 일부입니다 — 서버가 "서귀포 시내"라고 하면 중문도 함께 칠합니다(중문도 서귀포시의 동 지역).
/// [label] 은 이름을 적을 자리(글자의 가운데, 그림 지도 단위), [size] 는 넓은 화면의 글씨 크기입니다.
class Region {
  const Region(this.name, this.title, this.city, this.label, {this.size = 15, this.part});
  final String name;
  final String title;
  final String city; // 제주시 · 서귀포시
  final Offset label;
  final double size;
  final String? part;
}

/// 참고 그림처럼 읍 · 면 열 곳과 시내 세 곳(제주시 · 서귀포 · 중문), 모두 열세 곳.
/// 이름 자리는 지역 칸의 한가운데(무게중심)에 가까우면서 경계선 · 한라산 그림에 붙지 않는 곳입니다.
/// 양조장 표시와는 상관없이 정했습니다 — 겹치면 지도에서 이름을 표시보다 위 층에 그려 둘 다 보이게 합니다.
const regions = [
  Region('한경', '한경면', '제주시', Offset(93, 271)),
  Region('한림', '한림읍', '제주시', Offset(142, 221)),
  Region('애월', '애월읍', '제주시', Offset(238, 164)),
  Region('제주 시내', '제주시', '제주시', Offset(393, 123)),
  Region('조천', '조천읍', '제주시', Offset(530, 86)),
  Region('구좌', '구좌읍', '제주시', Offset(646, 82)),
  Region('성산', '성산읍', '서귀포시', Offset(714, 167)),
  Region('표선', '표선면', '서귀포시', Offset(613, 190)),
  Region('남원', '남원읍', '서귀포시', Offset(543, 282)),
  Region('서귀포 시내', '서귀포', '서귀포시', Offset(429, 329)),
  Region('중문', '중문', '서귀포시', Offset(324, 319), part: '서귀포 시내'),
  Region('안덕', '안덕면', '서귀포시', Offset(192, 296)),
  Region('대정', '대정읍', '서귀포시', Offset(110, 340)),
];

/// 본섬 밖의 우도. 지역 이름도 "우도"입니다. [udoLabel] 은 이름을 적을 자리.
const udoName = '우도';
const udoLabel = Offset(801, 50);

/// 둘레의 작은 섬(우도 말고). 그림으로만 두고, 속한 지역([of])이 칠해지면 함께 칠합니다.
class Islet {
  const Islet(this.name, this.of, this.at, this.rx, this.ry, this.label, {this.centered = false});
  final String name;
  final String of;
  final Offset at;
  final double rx;
  final double ry;
  final Offset label; // 이름을 적을 자리(왼쪽 맞춤, centered 면 가운데 맞춤)
  final bool centered;
}

const islets = [
  Islet('비양도', '한림', Offset(67, 194), 5, 4, Offset(52, 176), centered: true),
  Islet('차귀도', '한경', Offset(22, 286), 9, 4, Offset(4, 309)),
  Islet('가파도', '대정', Offset(147, 451), 7, 5, Offset(162, 462)),
  Islet('마라도', '대정', Offset(140, 496), 3, 6, Offset(152, 506)),
];

/// 지도에 그리는 한라산 그림의 자리(산기슭 가운데). 섬 한가운데, 두 시의 경계선 바로 위에 크게 그립니다.
const hallasanAt = Offset(410, 206);

/// 모든 지역 이름(우도 포함). 특산품이 "제주 전역"에서 날 때 지도 전체를 칠하는 데 씁니다.
final allRegionNames = [for (final r in regions) r.name, udoName];

/// 칠할 이름 목록([lit])에 이 지역이 드는지. [Region.part] 로 묶인 이름도 봅니다.
bool isLit(Region region, Set<String> lit) =>
    lit.contains(region.name) || (region.part != null && lit.contains(region.part));

// 중문으로 보는 동 — 참고 그림의 중문 칸에 드는 마을들입니다
const _jungmunDong = ['중문', '대포', '색달', '하원', '회수', '예래', '상예', '하예'];

/// 마을 이름(town) → 지도의 지역 이름. "애월읍" · "표선면 성읍리" 처럼 읍 · 면 이름이 앞에 오면 그 지역,
/// "중문동" · "색달동" 이면 중문, 그 밖의 동이면 시내입니다(시는 area 로 가립니다). 모르는 이름이면 그 시의 시내로 봅니다.
String regionOf(String town, String area) {
  final parts = town.trim().split(RegExp(r'\s+'));
  final head = parts.isEmpty ? '' : parts.first;
  for (final r in regions) {
    if (r.part == null && !r.name.contains('시내') && head.startsWith(r.name)) return r.name;
  }
  if (head.startsWith(udoName)) return udoName;
  final seogwipo = area.startsWith('서귀포');
  if (seogwipo && _jungmunDong.any(head.startsWith)) return '중문';
  return seogwipo ? '서귀포 시내' : '제주 시내';
}

/// 점이 모양 안에 있는지(광선 쏘기). 그림 지도 단위의 점과 모양을 받습니다.
bool insideShape(Offset p, List<Offset> shape) {
  var hit = false;
  for (var i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    final a = shape[i], b = shape[j];
    if ((a.dy > p.dy) != (b.dy > p.dy) && p.dx < (b.dx - a.dx) * (p.dy - a.dy) / (b.dy - a.dy) + a.dx) hit = !hit;
  }
  return hit;
}
