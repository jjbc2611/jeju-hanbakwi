// 06 즐기기 · 곁들이는 곳의 순수 계산 — 웹의 lib/enjoy.test.ts · mine.test.ts(placesForFood) 와 같은 규칙.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/dogam_enjoy.dart';
import 'package:jeju_hanbakwi/models/local_guide.dart';

import 'topics_support.dart';

void main() {
  final guide = LocalGuide.fromJson(localJson());
  final promos = guide.enjoy.promotions;

  test('enjoy 를 읽는다 · 없으면 빈 묶음', () {
    expect(guide.enjoy.festivals.first.dummy, isFalse);
    expect(promos.map((p) => p.area), ['제주시', '제주시', '서귀포시']);
    expect(promos.first.hours, isNotEmpty);
    expect(promos.first.detail, isNotEmpty);
    expect(guide.enjoy.online.last.url, isEmpty);
    expect(enjoyAsset('/enjoy/festival.jpg'), 'assets/enjoy/festival.jpg');
    expect(LocalGuide.fromJson({...localJson()}..remove('enjoy')).enjoy.isEmpty, isTrue);
  });

  test('promoDrinkNames: 프로모션이 있는 술만 도감 순서대로', () {
    expect(promoDrinkNames(guide.drinks, promos), ['오메기술', '고소리술']);
    expect(promoDrinkNames(guide.drinks, [promos.last]), ['고소리술']);
  });

  test('promoFits · promosByCity', () {
    expect(promoFits(promos.last, ''), isTrue);
    expect(promoFits(promos.last, '오메기술'), isFalse);
    expect(promosByCity(promos).map((g) => g.city), ['제주시', '서귀포시']);
    expect(promosByCity([promos.last]).map((g) => g.city), ['서귀포시']);
  });

  test('isShop · kindFits · kindCounts: 구매처와 프로모션 음식점을 가른다', () {
    final shop = promos.firstWhere((p) => p.kind == '구매처');
    expect(isShop(shop), isTrue);
    expect(isShop(promos.first), isFalse);
    expect(kindCounts(promos), (all: 3, shop: 1, promo: 2));
    expect([for (final p in promos) if (kindFits(p, PlaceKind.shop)) p.id], [shop.id]);
    expect(promos.where((p) => kindFits(p, PlaceKind.promo)).length, 2);
    expect(promos.where((p) => kindFits(p, PlaceKind.all)).length, 3);
  });

  test('placesForFood: 음식이 있는 곳 → 술이 맞는 곳 → 나머지', () {
    final places = guide.restaurants; // 모슬포항(방어회 · 고소리술), 흑돼지 거리(흑돼지구이 · 오메기술 · 고소리술)
    expect(placesForFood(places, '흑돼지구이').map((r) => r.id), ['heukdwaeji', 'moseulpo']);
    expect(placesForFood(places, '없는 음식', '고소리술').map((r) => r.id), ['moseulpo', 'heukdwaeji']);
    expect(placesForFood(places, '없는 음식', '오메기술').map((r) => r.id), ['heukdwaeji', 'moseulpo']);
  });
}
