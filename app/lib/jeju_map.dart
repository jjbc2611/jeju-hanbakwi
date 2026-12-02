// 도감의 간단한 제주 그림 지도 계산. 실제 지도 대신 섬 모양만 그린 그림 지도입니다(웹의 lib/jejuMap.ts 와 같은 자료).
// 해안선은 해안 마을 서른두 곳의 대략 좌표를 이은 것이라, 정확한 길 찾기에는 쓰지 않습니다.
// 그리는 일은 widgets 쪽(screens/dogam/jeju_map_view.dart)이 하고, 여기는 자리 계산만 합니다.

import 'dart:math' as math;
import 'dart:ui' show Offset;

/// 그림 지도가 담는 네모(본섬만).
const mapWest = 126.12, mapEast = 127.0, mapSouth = 33.17, mapNorth = 33.6;

/// 그림의 가로 · 세로. 위도 33.4도에서 경도 1도는 위도 1도의 약 0.83 배 길이라, 그 비율로 세로를 정했습니다.
const mapWidth = 1000.0;
const mapHeight = 590.0;

/// 경도 · 위도 → 그림 지도 안의 자리(왼쪽 위가 0, 0).
Offset project(double lng, double lat) => Offset(
      (lng - mapWest) / (mapEast - mapWest) * mapWidth,
      (mapNorth - lat) / (mapNorth - mapSouth) * mapHeight,
    );

Offset projectPair((double, double) p) => project(p.$1, p.$2);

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

/// 해안선: 서쪽 끝(고산)에서 북쪽 해안을 따라 동쪽(성산)으로, 다시 남쪽 해안을 따라 서쪽으로 돕니다. (경도, 위도)
const coast = <(double, double)>[
  (126.15, 33.29), (126.17, 33.35), (126.225, 33.405), (126.26, 33.425), (126.31, 33.452), (126.36, 33.472),
  (126.43, 33.493), (126.49, 33.517), (126.53, 33.522), (126.6, 33.533), (126.66, 33.547), (126.75, 33.566),
  (126.81, 33.561), (126.86, 33.538), (126.9, 33.523), (126.925, 33.492), (126.948, 33.461), (126.92, 33.43),
  (126.87, 33.37), (126.84, 33.328), (126.77, 33.298), (126.7, 33.272), (126.62, 33.258), (126.56, 33.238),
  (126.48, 33.233), (126.41, 33.243), (126.35, 33.228), (126.31, 33.222), (126.27, 33.2), (126.235, 33.21),
  (126.2, 33.245), (126.17, 33.268),
];

const hallasan = (126.533, 33.362);

/// 그림 지도의 지역 하나. [edge] 는 이 지역과 다음 지역 사이 경계선 — 한라산에서 출발해 (필요하면 안쪽 한 점을 거쳐) 해안에 닿습니다.
class Region {
  const Region(this.name, this.city, this.label, this.edge);
  final String name;
  final String city; // 제주시 · 서귀포시
  final (double, double) label;
  final List<(double, double)> edge;
}

/// 제주시 · 서귀포시를 읍 · 면과 두 시내로 나눈 열두 곳. 해안을 따라 도는 차례입니다.
/// 경계는 한라산 꼭대기에서 해안의 경계 마을까지 그은 선이라 실제 행정 경계와는 다릅니다(대략의 그림).
const regions = [
  Region('한경', '제주시', (126.205, 33.32), [(126.215, 33.39)]),
  Region('한림', '제주시', (126.27, 33.395), [(126.3, 33.447)]),
  Region('애월', '제주시', (126.385, 33.43), [(126.43, 33.493)]),
  Region('제주 시내', '제주시', (126.52, 33.47), [(126.635, 33.54)]),
  Region('조천', '제주시', (126.67, 33.49), [(126.72, 33.56)]),
  Region('구좌', '제주시', (126.8, 33.5), [(126.895, 33.52)]),
  Region('성산', '서귀포시', (126.885, 33.44), [(126.79, 33.425), (126.86, 33.36)]),
  Region('표선', '서귀포시', (126.78, 33.345), [(126.76, 33.295)]),
  Region('남원', '서귀포시', (126.67, 33.3), [(126.615, 33.257)]),
  Region('서귀포 시내', '서귀포시', (126.5, 33.265), [(126.385, 33.238)]),
  Region('안덕', '서귀포시', (126.34, 33.262), [(126.3, 33.222)]),
  Region('대정', '서귀포시', (126.245, 33.25), [(126.195, 33.262)]),
];

/// 본섬 밖의 작은 섬. 지역 이름은 "우도"입니다.
const udoName = '우도';
const udoAt = (126.952, 33.505);
const udoRadius = 11.0;

/// 모든 지역 이름(우도 포함). 특산품이 "제주 전역"에서 날 때 지도 전체를 칠하는 데 씁니다.
final allRegionNames = [for (final r in regions) r.name, udoName];

/// 경계선이 해안을 넘어 이만큼 더 뻗게 합니다(그릴 때 섬 모양으로 잘라 냅니다).
const _far = 2400.0;

Offset _farOut(Offset from, Offset to) {
  final d = to - from;
  final len = d.distance == 0 ? 1.0 : d.distance;
  return to + d / len * _far;
}

/// 경계선 하나의 점들: 한라산 → (안쪽 점) → 해안 → 바다 멀리.
List<Offset> edgePoints(int index) {
  final pts = [projectPair(hallasan), for (final p in regions[index].edge) projectPair(p)];
  return [...pts, _farOut(pts[pts.length - 2], pts.last)];
}

/// 지역 하나의 모양(닫힌 다각형). 앞 지역의 경계선을 따라 나가, 바다 멀리를 크게 돌아, 이 지역의 경계선으로 한라산에 돌아옵니다.
/// 바다까지 넉넉히 덮으므로 그릴 때 섬 모양으로 잘라 해안선과 꼭 맞춥니다.
List<Offset> regionPolygon(int index) {
  final prev = edgePoints((index + regions.length - 1) % regions.length);
  final own = edgePoints(index);
  final peak = prev.first;
  final a0 = math.atan2(prev.last.dy - peak.dy, prev.last.dx - peak.dx);
  final a1 = math.atan2(own.last.dy - peak.dy, own.last.dx - peak.dx);
  // 두 경계선 사이를 짧은 쪽으로 돕니다(지역 하나는 반 바퀴보다 좁습니다)
  var sweep = a1 - a0;
  while (sweep > math.pi) {
    sweep -= 2 * math.pi;
  }
  while (sweep <= -math.pi) {
    sweep += 2 * math.pi;
  }
  final arc = [
    for (var i = 1; i < 8; i++)
      peak + Offset(math.cos(a0 + sweep * i / 8), math.sin(a0 + sweep * i / 8)) * (_far + 600),
  ];
  return [...prev, ...arc, ...own.reversed];
}

/// 이 경계선이 두 시(제주시 · 서귀포시) 사이의 경계인지. 지도에서 조금 더 진하게 긋습니다.
bool isCityEdge(int index) => regions[index].city != regions[(index + 1) % regions.length].city;

/// 마을 이름(town) → 지도의 지역 이름. "애월읍" · "표선면 성읍리" 처럼 읍 · 면 이름이 앞에 오면 그 지역,
/// "회천동" 처럼 동이면 시내입니다(시는 area 로 가립니다). 모르는 이름이면 그 시의 시내로 봅니다.
String regionOf(String town, String area) {
  final parts = town.trim().split(RegExp(r'\s+'));
  final head = parts.isEmpty ? '' : parts.first;
  for (final r in regions) {
    if (!r.name.contains('시내') && head.startsWith(r.name)) return r.name;
  }
  if (head.startsWith(udoName)) return udoName;
  return area.startsWith('서귀포') ? '서귀포 시내' : '제주 시내';
}
