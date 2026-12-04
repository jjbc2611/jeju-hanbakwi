// 나의 제주술의 순수 계산 테스트(lib/dogam_mine.dart). 웹의 mine.test.ts 와 같은 사례를 확인합니다.

import 'dart:math' as math;

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/dogam_mine.dart';
import 'package:jeju_hanbakwi/models/local_guide.dart';

LocalColor color(String id, List<int> months, List<String> drinks) =>
    LocalColor(id: id, name: id, hex: '#000000', drinks: drinks, months: months);

LocalDrink drink(String name, {String story = ''}) =>
    LocalDrink(id: name, name: name, kind: '술', strength: '', story: story, taste: '', pairing: const []);

void main() {
  test('갈래는 네 개이고 모르는 값은 색으로 돌아간다', () {
    expect(ways.map((w) => w.mark), ['I', 'II', 'III', 'IV']);
    expect(ways.map((w) => w.key), [WayKey.color, WayKey.taste, WayKey.food, WayKey.heritage]);
    expect(wayOf('food'), WayKey.food);
    expect(wayOf('nope'), WayKey.color);
    expect(wayOf(null), WayKey.color);
  });

  test('무작위 수로 네 갈래 중 하나를 고른다(끝값도 안전)', () {
    expect(randomWay(0).key, WayKey.color);
    expect(randomWay(0.3).key, WayKey.taste);
    expect(randomWay(0.6).key, WayKey.food);
    expect(randomWay(0.99).key, WayKey.heritage);
    expect(randomWay(1).key, WayKey.heritage);
  });

  test('달로 계절을 안다(12월은 겨울, 3월은 봄)', () {
    expect(seasonOfMonth(12), '겨울');
    expect(seasonOfMonth(1), '겨울');
    expect(seasonOfMonth(3), '봄');
    expect(seasonOfMonth(99), '');
  });

  test('지금 제철인 빛과 계절 탭을 거른다', () {
    final cs = [color('a', [12, 1], []), color('b', [3, 4], []), color('c', [7], [])];
    expect(colorsInMonth(cs, 12).map((c) => c.id), ['a']);
    expect(colorIdsInSeason(cs, ''), ['a', 'b', 'c']);
    expect(colorIdsInSeason(cs, '겨울'), ['a']);
    expect(colorIdsInSeason(cs, '여름'), ['c']);
  });

  test('빛의 술은 도감에 있는 것만, 으뜸이 앞', () {
    final c = color('a', [], ['고소리술', '없는술', '오메기술']);
    expect(drinksOfColor(c, [drink('오메기술'), drink('고소리술')]).map((d) => d.name), ['고소리술', '오메기술']);
  });

  test('전통주는 적힌 차례, 도감에 없는 술은 뺀다', () {
    final out = heritageDrinks(
      [const LocalHeritage(drink: '고소리술', history: 'x'), const LocalHeritage(drink: '없음', history: 'y')],
      [drink('오메기술'), drink('고소리술')],
    );
    expect(out, hasLength(1));
    expect(out.first.history, 'x');
  });

  test('무형문화재 배지는 도감 글에 그 말이 있는 술에만', () {
    expect(isHeritageDrink(drink('a', story: '제주특별자치도 무형문화재입니다.')), isTrue);
    expect(isHeritageDrink(drink('b')), isFalse);
  });

  test('빛 색 글자를 색으로 바꾸고, 잘못된 값은 회색', () {
    expect(hexColor('#A3202C').toARGB32(), 0xFFA3202C);
    expect(hexColor('zzz').toARGB32(), 0xFF999999);
    expect(colorPhoto('camellia'), 'assets/mine/camellia.jpg');
  });

  test('고리 조각: 여덟 조각, 첫 조각은 위, 고른 조각만 밖으로 5px', () {
    final ps = ringPieces(8, 2);
    expect(ps, hasLength(8));
    expect(ps[0].startDeg, closeTo(-90 - 22.5 + 2.2, 1e-9));
    expect(ps[0].sweepDeg, closeTo(45 - 4.4, 1e-9));
    expect(ps[0].dx, 0);
    // 고른 조각(2번, 가운데 각도 0° = 오른쪽)은 오른쪽으로 5 나가고 두꺼워진다
    expect(ps[2].dx, closeTo(5, 1e-9));
    expect(ps[2].dy, closeTo(0, 1e-9));
    expect((ps[2].outer, ps[2].inner), (99, 80));
    expect((ps[1].outer, ps[1].inner), (96, 82));
    expect(math.sqrt(ps[2].dx * ps[2].dx + ps[2].dy * ps[2].dy), closeTo(5, 1e-9));
    expect(ringPieces(0, 0), isEmpty);
  });

  test('고리를 누른 곳의 조각 번호: 위쪽이 0번, 오른쪽이 2번, 띠 밖은 -1', () {
    expect(ringIndexAt(8, 0, -90), 0);
    expect(ringIndexAt(8, 90, 0), 2);
    expect(ringIndexAt(8, 0, 90), 4);
    expect(ringIndexAt(8, -90, 0), 6);
    expect(ringIndexAt(8, 0, 0), -1); // 가운데 사진
    expect(ringIndexAt(8, 150, 0), -1); // 바깥
    expect(ringIndexAt(0, 90, 0), -1);
  });
}
