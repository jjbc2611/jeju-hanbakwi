// 01 나의 제주술의 순수 계산. 웹의 lib/mine.ts 와 같은 규칙입니다.
// 색 짝은 서버(guide.colors), 취향 · 음식 계산은 dogam_match.dart · dogam_pairing.dart 를 그대로 씁니다.
// 화면 없이 테스트할 수 있게 따로 뺐습니다(test/dogam_mine_test.dart).

import 'dart:math' as math;
import 'dart:ui' show Color;

import 'models/local_guide.dart';

enum WayKey { color, taste, food, heritage }

/// 네 갈래. [mark] 는 로마 숫자, [ask] 는 홈 목차에 나오는 질문, [head] · [big] · [line] 은 홈 무대의 글입니다.
class Way {
  const Way(this.key, this.mark, this.label, this.ask, this.head, this.big, this.line);
  final WayKey key;
  final String mark;
  final String label;
  final String ask;
  final String head;
  final String big;
  final String line;
}

const ways = [
  Way(WayKey.color, 'I', '색으로 찾기', '어떤 빛이 끌리세요?', '제주의 빛 여덟 가지', '끌리는 빛 하나가\n오늘의 술이 돼요',
      '제주 계절과 자연의 색 중 하나를 고르면, 어울리는 술이 나와요.'),
  Way(WayKey.taste, 'II', '취향으로 찾기', '어떤 맛을 좋아하세요?', '질문 세 개 · 1분', '세 가지만 고르면\n내 취향의 술이 나와요',
      '진하기 · 맛 · 안주를 고르면 어울리는 술을 찾아 드려요.'),
  Way(WayKey.food, 'III', '음식으로 찾기', '오늘은 뭘 드세요?', '제철 향토음식 20가지', '오늘의 음식에\n어울리는 한 잔',
      '옥돔구이, 전복죽, 돔베고기… 음식을 고르면 술이 나와요.'),
  Way(WayKey.heritage, 'IV', '전통주로 찾기', '제주의 전통은요?', '이야기와 맛', '제주 향토 전통주의\n이야기와 맛',
      '오메기술과 고소리술, 한 잔에 담긴 제주의 이야기를 만나 보세요.'),
];

/// 갈래 이름(color · taste · food · heritage)을 갈래로. 모르는 값이면 첫 갈래(색).
WayKey wayOf(String? value) {
  for (final w in ways) {
    if (w.key.name == value) return w.key;
  }
  return WayKey.color;
}

Way wayInfo(WayKey key) => ways.firstWhere((w) => w.key == key);

/// 홈 대문의 "오늘은 ○○" 단추 — 0 ≤ r < 1 의 무작위 수로 네 갈래 중 하나(웹 randomWay 와 같음). 화면은 Random().nextDouble() 을 넘깁니다.
Way randomWay(double r) => ways[(r * ways.length).floor().clamp(0, ways.length - 1)];

class Season {
  const Season(this.id, this.label, this.months);
  final String id; // "" 이면 전체
  final String label;
  final List<int> months;
}

const seasons = [
  Season('', '전체', []),
  Season('봄', '봄', [3, 4, 5]),
  Season('여름', '여름', [6, 7, 8]),
  Season('가을', '가을', [9, 10, 11]),
  Season('겨울', '겨울', [12, 1, 2]),
];

/// [month] 월이 속한 계절의 id(봄 · 여름 · 가을 · 겨울). 모르는 달이면 "".
String seasonOfMonth(int month) {
  for (final s in seasons) {
    if (s.months.contains(month)) return s.id;
  }
  return '';
}

/// 지금([month]) 제철인 빛.
List<LocalColor> colorsInMonth(List<LocalColor> colors, int month) => [for (final c in colors) if (c.months.contains(month)) c];

/// 계절 탭에 맞는 빛의 id. 전체("")면 모든 빛. 겹치는 달이 하나라도 있으면 그 계절의 빛입니다.
List<String> colorIdsInSeason(List<LocalColor> colors, String season) {
  final months = seasons.where((s) => s.id == season).expand((s) => s.months).toList();
  if (months.isEmpty) return [for (final c in colors) c.id];
  return [for (final c in colors) if (c.months.any(months.contains)) c.id];
}

/// 빛이 말하는 술 이름을 도감의 술로. 도감에 없는 이름(자료가 어긋난 때)은 뺍니다. 앞이 으뜸.
List<LocalDrink> drinksOfColor(LocalColor color, List<LocalDrink> drinks) {
  final out = <LocalDrink>[];
  for (final name in color.drinks) {
    for (final d in drinks) {
      if (d.name == name) {
        out.add(d);
        break;
      }
    }
  }
  return out;
}

/// 전통주로 찾기에 보일 술 — heritage 에 적힌 차례대로, 도감에 있는 술만, 역사 한 줄과 함께.
List<({LocalDrink drink, String history})> heritageDrinks(List<LocalHeritage> heritage, List<LocalDrink> drinks) {
  final out = <({LocalDrink drink, String history})>[];
  for (final h in heritage) {
    for (final d in drinks) {
      if (d.name == h.drink) {
        out.add((drink: d, history: h.history));
        break;
      }
    }
  }
  return out;
}

/// 무형문화재 술인지(도감 글에 그 말이 적힌 술만).
bool isHeritageDrink(LocalDrink d) => d.story.contains('무형문화재');

/// 사진 파일(앱 안). 파일 이름은 빛의 id 와 같습니다.
String colorPhoto(String id) => 'assets/mine/$id.jpg';

/// "#A3202C" → 색. 잘못된 값이면 회색.
Color hexColor(String hex) {
  final v = int.tryParse(hex.replaceFirst('#', ''), radix: 16);
  if (v == null || hex.replaceFirst('#', '').length != 6) return const Color(0xFF999999);
  return Color(0xFF000000 | v);
}

/// 고리의 한 조각. 각도는 도(°)이고 0° 는 오른쪽, 시계 방향입니다. 웹 ColorRing 의 arcPath 와 같은 모양입니다.
class RingPiece {
  const RingPiece({required this.startDeg, required this.sweepDeg, required this.outer, required this.inner, required this.dx, required this.dy});
  final double startDeg;
  final double sweepDeg;
  final double outer; // 바깥 반지름
  final double inner; // 안쪽 반지름
  final double dx; // 고른 조각이 밖으로 나가는 만큼
  final double dy;
}

const ringSize = 216.0; // 웹 viewBox 와 같은 기준 크기

/// 고리 조각 [count] 개. 첫 조각은 위(-90°)에서 시작하고, 고른 조각([pickIndex])만 5 만큼 밖으로 나가며 두꺼워집니다.
List<RingPiece> ringPieces(int count, int pickIndex) {
  if (count <= 0) return const [];
  final step = 360.0 / count;
  return [
    for (var i = 0; i < count; i++)
      () {
        final mid = -90 + i * step;
        final on = i == pickIndex;
        final rad = mid * math.pi / 180;
        final push = on ? 5.0 : 0.0;
        return RingPiece(
          startDeg: mid - step / 2 + 2.2,
          sweepDeg: step - 4.4,
          outer: on ? 99 : 96,
          inner: on ? 80 : 82,
          dx: push * math.cos(rad),
          dy: push * math.sin(rad),
        );
      }(),
  ];
}

/// 고리 가운데 기준(0, 0)에서 [dx], [dy] 만큼 떨어진 곳(고리 기준 크기 216 안의 값)을 눌렀을 때의 조각 번호.
/// 조각 띠(반지름 70 ~ 106) 밖이면 -1 입니다.
int ringIndexAt(int count, double dx, double dy) {
  if (count <= 0) return -1;
  final r = math.sqrt(dx * dx + dy * dy);
  if (r < 70 || r > 106) return -1;
  final step = 360.0 / count;
  final deg = math.atan2(dy, dx) * 180 / math.pi; // -180 ~ 180, 0° 는 오른쪽
  return ((deg + 90 + step / 2) / step).floor() % count;
}
