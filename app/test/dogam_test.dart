// 도감의 순수 계산 테스트(lib/dogam.dart · dogam_match.dart · jeju_map.dart · dogam_icons.dart).
// 웹의 aragil.test.ts · match.test.ts · jejuMap.test.ts · localIcons.test.ts 와 같은 규칙을 확인합니다.

import 'package:flutter/material.dart' show Icons;
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/dogam.dart';
import 'package:jeju_hanbakwi/dogam_icons.dart';
import 'package:jeju_hanbakwi/dogam_match.dart';
import 'package:jeju_hanbakwi/jeju_map.dart';
import 'package:jeju_hanbakwi/models/local_guide.dart';

import 'topics_support.dart';

LocalDrink drink(String name, int strength, List<String> flavors, List<String> foods) => LocalDrink(
      id: name,
      name: name,
      kind: '술',
      strength: '',
      story: '',
      taste: '',
      pairing: const [],
      profile: DrinkProfile(strength: strength, flavors: flavors, foods: foods),
    );

void main() {
  final guide = LocalGuide.fromJson(localJson());

  group('탐라아라길 계산', () {
    test('historyMark: 줄 앞의 연 · 월, 없으면 "지금"', () {
      expect(historyMark('2017년부터 술을 빚었습니다.'), '2017');
      expect(historyMark(' 2026년 4월, 꽃술을 내놓았습니다.'), '2026.4');
      expect(historyMark('지금은 준비 중입니다.'), '지금');
    });

    test('sealChar: 첫 글자, 빈칸은 무시', () {
      expect(sealChar(' 동백꽃'), '동');
      expect(sealChar(''), '');
    });

    test('lineupItems: 묶음 이름에 낱말이 들어 있으면 그 술들, 없으면 빈 목록', () {
      expect(lineupItems(guide.company, '꽃술'), ['동백꽃', '유채꽃', '메밀꽃']);
      expect(lineupItems(guide.company, '푸드페어링').length, 4);
      expect(lineupItems(guide.company, '없는 묶음'), isEmpty);
    });

    test('toneAt: 색보다 술이 많으면 처음부터 다시', () {
      expect(toneAt(flowerTones, 3), same(flowerTones[0]));
      expect(flowerTones[2].night, isTrue); // 메밀꽃은 먹색 카드에 흰빛
    });

    test('bloomFirst: 지금 피는 꽃을 앞으로, 나머지 차례는 그대로', () {
      expect(bloomFirst(guide.flowers).map((f) => f.id), ['buckwheat', 'camellia', 'canola']);
    });

    test('seasonText: 이어지는 달 · 띄엄띄엄 · 연중', () {
      expect(seasonText([11, 12, 1, 2]), '11 ~ 2월');
      expect(seasonText([3, 5]), '3 · 5월');
      expect(seasonText([7]), '7월');
      expect(seasonText(List.generate(12, (i) => i + 1)), '연중');
      expect(seasonText([]), '');
    });

    test('buyLink: 공식 구매처가 없으면 쇼핑 검색, 있으면 그 주소', () {
      final search = buyLink(guide.company, '동백꽃');
      expect(search.official, isFalse);
      expect(search.label, '탐라아라길 동백꽃 구매처 찾아보기');
      expect(search.href, startsWith('https://search.shopping.naver.com/'));
      expect(Uri.parse(search.href).queryParameters['query'], '탐라아라길 동백꽃');

      final official = buyLink(
        LocalCompany.fromJson({...localJson()['company'] as Map<String, dynamic>, 'shop_url': 'https://example.com/shop'}),
      );
      expect(official.official, isTrue);
      expect(official.href, 'https://example.com/shop');
      expect(official.label, '탐라아라길 구매하기');
    });

    test('shopsOf · marketDays', () {
      expect(shopsOf(guide.products.first, guide.shops).single.name, '동문재래시장');
      expect(shopsOf(guide.products.last, guide.shops), isEmpty);
      expect(marketDays('매일'), '매일 열림');
      expect(marketDays('2 · 7일'), '2 · 7일 장');
    });

    test('drinkKinds · filterDrinks · drinksWithTables', () {
      expect(drinkKinds(guide.drinks), ['맑은 술(약주)', '증류주']);
      expect(filterDrinks(guide.drinks, '').length, 2);
      expect(filterDrinks(guide.drinks, '증류주').single.name, '고소리술');
      expect(drinksWithTables(guide.drinks, [guide.restaurants.first]), ['고소리술']);
    });
  });

  group('취향 찾기', () {
    final drinks = [
      drink('맥주', 1, ['깔끔'], ['고기']),
      drink('약주', 2, ['달콤'], ['해산물']),
      drink('증류주', 3, ['구수'], ['고기']),
    ];

    test('세 가지를 모두 골라야 끝', () {
      var a = MatchAnswers.empty;
      expect(a.isComplete, isFalse);
      a = choose(a, MatchKey.strength, 3);
      a = choose(a, MatchKey.flavor, '구수');
      expect(a.answered, 2);
      a = choose(a, MatchKey.food, '');
      expect(a.isComplete, isTrue);
      expect(answerOf(a, MatchKey.food), '');
    });

    test('scoreDrink: 꼭 맞으면 100%, 까닭 세 줄', () {
      final r = scoreDrink(drinks[2], const MatchAnswers(strength: 3, flavor: '구수', food: '고기'));
      expect(r.score, 10);
      expect(r.percent, 100);
      expect(r.reasons, ['진하게 마시기 좋은 도수', '구수한 맛', '고기와 잘 어울림']);
    });

    test('scoreDrink: 도수가 한 칸 어긋나면 1.5점, "술만 즐겨요"는 셈에서 뺌', () {
      final r = scoreDrink(drinks[1], const MatchAnswers(strength: 3, flavor: '달콤', food: ''));
      expect(r.score, 4.5);
      expect(r.percent, 64); // 4.5 / 7
    });

    test('matchDrinks: 점수 차례, 같으면 도감 차례', () {
      final order = matchDrinks(drinks, const MatchAnswers(strength: 2, flavor: '없는 맛', food: '고기'));
      // 약주 4점, 맥주 1.5+3=4.5, 증류주 1.5+3=4.5 → 맥주 · 증류주(같은 점수는 도감 차례) · 약주
      expect(order.map((r) => r.drink.name), ['맥주', '증류주', '약주']);
    });
  });

  group('그림 지도', () {
    test('project: 네모의 모서리가 그림의 모서리', () {
      expect(project(mapWest, mapNorth), Offset.zero);
      final se = project(mapEast, mapSouth);
      expect(se.dx, closeTo(mapWidth, 1e-9));
      expect(se.dy, closeTo(mapHeight, 1e-9));
    });

    test('spreadPoints: 가까운 두 점을 gap 만큼 벌리고, 받은 목록은 그대로', () {
      final pts = [const Offset(100, 100), const Offset(100, 100)];
      final out = spreadPoints(pts, 50);
      expect((out[1] - out[0]).distance, closeTo(50, 1e-6));
      expect(pts[0], const Offset(100, 100));
      expect(spreadPoints([Offset.zero, const Offset(200, 0)], 50), [Offset.zero, const Offset(200, 0)]);
    });

    test('regionOf: 읍 · 면 이름 → 지역, 동이면 그 시의 시내', () {
      expect(regionOf('애월읍', '제주시'), '애월');
      expect(regionOf('표선면 성읍리', '서귀포시'), '표선');
      expect(regionOf('회천동', '제주시'), '제주 시내');
      expect(regionOf('토평동', '서귀포시'), '서귀포 시내');
      expect(regionOf('우도면', '제주시'), '우도');
    });

    test('지역 열두 곳 · 시 경계 두 곳 · 모양은 닫힌 다각형', () {
      expect(regions.length, 12);
      expect(allRegionNames, contains('우도'));
      expect([for (var i = 0; i < regions.length; i++) if (isCityEdge(i)) regions[i].name], ['구좌', '대정']);
      for (var i = 0; i < regions.length; i++) {
        expect(regionPolygon(i).length, greaterThan(10));
      }
    });
  });

  group('그림 고르기', () {
    test('아는 이름은 그 그림, 모르는 이름은 기본 그림', () {
      expect(drinkIcon('still').icon, Icons.local_fire_department);
      expect(drinkIcon('없는그림').label, '술잔');
      expect(productIcon('수산물').label, '수산물');
      expect(productIcon('?').label, '특산품');
      expect(placeIcon('축제').label, '축제');
      expect(placeIcon('?').label, '다루는 곳');
    });
  });
}
