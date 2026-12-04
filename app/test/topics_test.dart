import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/topic.dart';
import 'package:jeju_hanbakwi/topics.dart';

import 'support.dart';

void main() {
  final tour = CoastTour.fromJson(coastJson());

  group('filterCoast', () {
    test('조건이 없으면 거르지 않는다', () {
      expect(filterCoast(tour.items).length, 3);
    });

    test('구간 · 종류로 거르고, 둘을 함께 쓰면 둘 다 맞는 것만 남는다', () {
      expect(filterCoast(tour.items, section: 'north').map((e) => e.spot.title), ['함덕 해변', '김녕 포구']);
      expect(filterCoast(tour.items, kind: '해변').single.spot.title, '함덕 해변');
      expect(filterCoast(tour.items, section: 'east', kind: '해변'), isEmpty);
    });
  });

  group('stepIndex', () {
    test('앞뒤로 넘기고 끝에서 처음으로 돌아온다', () {
      expect(stepIndex(0, 1, 3), 1);
      expect(stepIndex(2, 1, 3), 0);
      expect(stepIndex(0, -1, 3), 2);
    });

    test('길이가 0 이면 0', () {
      expect(stepIndex(0, 1, 0), 0);
      expect(stepIndex(5, -1, 0), 0);
    });
  });

  group('quizResult', () {
    test('가장 많이 고른 테마', () {
      expect(quizResult(['바다', '오름', '오름']), '오름');
    });

    test('같으면 먼저 고른 것', () {
      expect(quizResult(['오름', '바다']), '오름');
      expect(quizResult(['바다', '오름', '오름', '바다']), '바다');
    });

    test('비어 있으면 null', () {
      expect(quizResult([]), isNull);
    });
  });

  group('모델 fromJson', () {
    test('CoastTour: Spot 값과 kind · section 을 함께 읽는다', () {
      expect(tour.sections.first.label, '북쪽 해안');
      expect(tour.kinds, contains('해변'));
      final first = tour.items.first;
      expect(first.spot.title, '함덕 해변');
      expect(first.spot.hasLocation, isTrue);
      expect(first.kind, '해변');
      expect(first.section, 'north');
    });

    test('GlobalGuide: picks 의 spot 은 null 일 수 있다', () {
      final g = GlobalGuide.fromJson(globalJson(lang: 'ja'));
      expect(g.lang, 'ja');
      expect(g.label('retry'), 'Start over');
      expect(g.label('없는키'), '');
      expect(g.themes['바다'], 'Sea');
      expect(g.picks[0].spot?.title, '우도');
      expect(g.picks[1].spot, isNull);
      expect(g.quiz.first.options.first.theme, '바다');
    });

    test('LocalGuide: 제철 여부 · 위경도(정수 허용)를 읽는다', () {
      final g = LocalGuide.fromJson(localJson());
      expect(g.month, 11);
      expect(g.products.first.inSeason, isTrue);
      expect(g.products.last.inSeason, isFalse);
      expect(g.drinks.first.pairing, ['옥돔구이', '빙떡']);
      expect(g.breweries.first.lng, 126.0);
    });

    test('LocalGuide: 나의 제주술 자료(색 · 전통주 · 안내)를 읽고, 없으면 빈 값', () {
      final g = LocalGuide.fromJson(localJson());
      expect(g.mineNotice, contains('예시'));
      expect(g.colors.map((c) => c.id), ['camellia', 'canola', 'jade']);
      final c = g.colors.first;
      expect((c.no, c.name, c.hex, c.place), ('01', '동백 붉은빛', '#A3202C', '위미 동백군락'));
      expect(c.notes, ['묵직함', '구수']);
      expect(c.drinks, ['고소리술', '오메기술']);
      expect(c.months, [11, 12, 1, 2, 3]);
      expect((c.credit.author, c.credit.license), ('국립생태원', '공공누리 제1유형'));
      expect(g.heritage.map((h) => h.drink), ['오메기술', '고소리술']);
      expect(g.heritage.first.history, contains('차조'));

      final bare = LocalGuide.fromJson(localJson()..remove('mine_notice')..remove('colors')..remove('heritage'));
      expect(bare.mineNotice, '');
      expect(bare.colors, isEmpty);
      expect(bare.heritage, isEmpty);
    });

    test('Topic', () {
      final t = Topic.fromJson(topicsJson().first);
      expect((t.id, t.company, t.field), ('coast', '트윈쉽스', '관광'));
      expect(t.brief.rules.length, 2);
      expect(t.brief.notice, contains('학습용'));
    });

    test('CoastTour: story · manners · official 을 읽는다', () {
      expect(tour.story.words.first.word, '바당');
      expect(tour.manners.single, contains('해녀'));
      expect(tour.official.links.single.url, 'https://www.visitjeju.net');
    });

    test('GlobalGuide: wrong · maps_url 은 null 일 수 있다', () {
      final g = GlobalGuide.fromJson(globalJson());
      expect(g.picks[0].mapsUrl, isNotNull);
      expect(g.picks[1].mapsUrl, isNull);
      expect(g.picks[1].seogwipo, isTrue);
      expect(g.menu[0].wrong, 'Body Soup');
      expect(g.menu[1].wrong, isNull);
      expect(g.links.single.label, contains('Visit Jeju'));
    });

    test('LocalGuide: company · flowers 를 읽는다', () {
      final g = LocalGuide.fromJson(localJson());
      expect(g.company.lineup.first.items, ['동백꽃', '유채꽃', '메밀꽃']);
      expect(g.company.shopUrl, '');
      expect(g.flowers.where((f) => f.inBloom).map((f) => f.id), ['buckwheat']);
      expect(g.flowers.first.aragil, '동백꽃');
    });

    test('LocalGuide: 도감 넓히기의 새 칸(icon · profile · regions · uses · places · shops · restaurants)을 읽는다', () {
      final g = LocalGuide.fromJson(localJson());
      expect(g.drinks.first.icon, 'amphora');
      expect(g.drinks.last.profile.strength, 3);
      expect(g.drinks.last.profile.foods, ['고기']);
      final bangeo = g.products.first;
      expect(bangeo.regions, ['대정']);
      expect(bangeo.uses.single.name, '방어회');
      expect(bangeo.places.single.kind, '음식점 거리');
      expect(g.products.last.regions, isEmpty); // 칸이 없으면 빈 목록(= 제주 전역)
      expect(g.shops.single.days, '매일');
      expect(g.breweries.last.icon, 'still');
      expect(g.restaurants.map((r) => r.region), ['대정', '제주 시내']);
    });

    test('LocalGuide: 예전 서버(새 칸이 없음)의 응답도 기본값으로 읽는다', () {
      final old = localJson()
        ..remove('shops')
        ..remove('restaurants');
      (old['company'] as Map).remove('shop_url');
      for (final d in old['drinks'] as List) {
        (d as Map)..remove('icon')..remove('profile');
      }
      final g = LocalGuide.fromJson(old);
      expect(g.shops, isEmpty);
      expect(g.restaurants, isEmpty);
      expect(g.company.shopUrl, '');
      expect(g.drinks.first.icon, '');
      expect(g.drinks.first.profile.strength, 2);
    });

    test('monthsText', () {
      expect(monthsText([12, 1, 2, 3]), '12 · 1 · 2 · 3월');
      expect(monthsText([]), '');
    });
  });
}
