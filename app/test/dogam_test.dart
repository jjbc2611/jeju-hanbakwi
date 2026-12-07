// 도감의 순수 계산 테스트(lib/dogam.dart · dogam_match.dart · jeju_map.dart · dogam_icons.dart).
// 웹의 aragil.test.ts · match.test.ts · jejuMap.test.ts · localIcons.test.ts 와 같은 규칙을 확인합니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/dogam.dart';
import 'package:jeju_hanbakwi/dogam_icons.dart';
import 'package:jeju_hanbakwi/dogam_match.dart';
import 'package:jeju_hanbakwi/dogam_pairing.dart';
import 'package:jeju_hanbakwi/jeju_map.dart';
import 'package:jeju_hanbakwi/jeju_map_shapes.dart';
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
  test('양조장 방문 링크: 주소는 네이버 지도, 전화는 숫자만, 누리집은 짧게', () {
    expect(addressMapLink('제주시 애월읍 1'), 'https://map.naver.com/p/search/${Uri.encodeComponent('제주시 애월읍 1')}');
    expect(telLink('064-799 4225'), 'tel:0647994225');
    expect(siteLabel('https://www.jejusaemju.co.kr/'), 'jejusaemju.co.kr');
    expect(siteLabel('https://sool.example/a'), 'sool.example/a');
  });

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

    test('soolCards: 분류로 거르고, 탐라아라길 술을 맨 앞으로(나머지는 받은 차례)', () {
      expect(soolCards(guide.drinks, '').map((c) => c.maker.name), ['오메기술', '동백꽃', '고소리술']);
      expect(soolCards(guide.drinks, '', first: '탐라아라길 양조장').map((c) => c.maker.name), ['동백꽃', '오메기술', '고소리술']);
      expect(soolCards(guide.drinks, 'soju').single.drink.name, '고소리술');
      expect(soolCards(guide.drinks, 'beer'), isEmpty);
    });

    test('filledGroups: 술이 없는 분류는 메뉴에서 뺌', () {
      expect(filledGroups(guide.soolGroups, guide.drinks).map((g) => g.id), ['yakju', 'soju', 'flower']);
    });

    test('pageOf: 12장씩, 넘치는 쪽 번호는 끝 쪽으로', () {
      final items = List.generate(30, (i) => i);
      final first = pageOf(items, 1);
      expect([first.items.length, first.page, first.pages], [12, 1, 3]);
      expect(pageOf(items, 3).items, items.sublist(24));
      expect(pageOf(items, 9).page, 3);
      final none = pageOf(<int>[], 1);
      expect([none.items.length, none.page, none.pages], [0, 1, 1]);
    });

    test('flowerSealTone · photoCredit', () {
      expect(flowerSealTone('동백꽃'), flowerTones[0]);
      expect(flowerSealTone('메밀꽃')!.night, isTrue);
      expect(flowerSealTone('흑돈주'), isNull);
      expect(photoCredit('https://thesool.com/common/imageView.do?targetId=PR1'), '더술닷컴');
      expect(photoCredit(''), '');
    });

    test('soolLink: 도감 안 화면 → 상세 페이지 → 양조장 누리집 → 검색', () {
      const breweries = [
        Brewery(id: 'a', name: '제주샘주', area: '', town: '', lat: 0, lng: 0, drinks: [], note: '', url: 'https://jejusaemju.co.kr'),
      ];
      const ours = DrinkMaker(name: '동백꽃', brewery: '탐라아라길 양조장', url: '/dogam/aragil');
      expect(soolLink(ours, breweries).inside, isTrue);
      expect(soolLink(ours, breweries).label, '탐라아라길 소개에서 보기');
      expect(soolLink(const DrinkMaker(name: '오메기술', brewery: '제주샘주', url: 'https://thesool.com/x'), breweries).label, '더술닷컴에서 자세히');
      expect(soolLink(const DrinkMaker(name: '애원283', brewery: '제주샘주'), breweries).href, 'https://jejusaemju.co.kr');
      final search = soolLink(const DrinkMaker(name: '섭씨5도', brewery: '멜'), breweries);
      expect(search.href, 'https://search.naver.com/search.naver?query=${Uri.encodeQueryComponent('멜 섭씨5도')}');
      expect(search.inside, isFalse);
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
    test('보이는 창: 창의 왼쪽 위는 0, 오른쪽 아래는 상자 폭 · 높이', () {
      expect(toView(const Offset(viewLeft, viewTop), 908), Offset.zero);
      final end = toView(const Offset(viewLeft + viewWidth, viewTop + viewHeight), 454);
      expect(end.dx, closeTo(454, 0.001));
      expect(end.dy, closeTo(290, 0.001));
    });

    test('project: 동쪽일수록 오른쪽, 북쪽일수록 위 · 우도와 마라도까지 그림 안', () {
      final jeju = project(126.53, 33.5);
      expect(project(126.56, 33.25).dy, greaterThan(jeju.dy));
      expect(project(126.9, 33.4).dx, greaterThan(jeju.dx));
      for (final p in [project(126.952, 33.505), project(126.267, 33.118), project(126.16, 33.3)]) {
        expect(p.dx, inInclusiveRange(0, mapWidth));
        expect(p.dy, inInclusiveRange(0, mapHeight));
      }
    });

    test('양조장 여섯 곳이 섬 안, 이름난 곳이 제 지역 칸에', () {
      const breweries = [(126.357, 33.433), (126.8, 33.387), (126.632, 33.283), (126.258, 33.405), (126.235, 33.389), (126.62, 33.49)];
      for (final (lng, lat) in breweries) {
        expect(insideShape(project(lng, lat), islandShape), isTrue, reason: '$lng, $lat');
      }
      expect(insideShape(project(126.5, 33.7), islandShape), isFalse);
      expect(insideShape(project(126.357, 33.433), regionShapes['애월']!), isTrue);
      expect(insideShape(project(126.632, 33.283), regionShapes['남원']!), isTrue);
      expect(insideShape(project(126.565, 33.255), regionShapes['서귀포 시내']!), isTrue);
      expect(insideShape(project(126.42, 33.25), regionShapes['중문']!), isTrue);
    });

    test('spreadPoints: 가까운 두 점을 gap 만큼 벌리고, 받은 목록은 그대로', () {
      final pts = [const Offset(100, 100), const Offset(100, 100)];
      final out = spreadPoints(pts, 50);
      expect((out[1] - out[0]).distance, closeTo(50, 1e-6));
      expect(pts[0], const Offset(100, 100));
      expect(spreadPoints([Offset.zero, const Offset(200, 0)], 50), [Offset.zero, const Offset(200, 0)]);
    });

    test('regionOf: 읍 · 면 이름 → 지역, 중문 쪽 동이면 중문, 그 밖의 동이면 그 시의 시내', () {
      expect(regionOf('애월읍', '제주시'), '애월');
      expect(regionOf('표선면 성읍리', '서귀포시'), '표선');
      expect(regionOf('회천동', '제주시'), '제주 시내');
      expect(regionOf('토평동', '서귀포시'), '서귀포 시내');
      expect(regionOf('중문동', '서귀포시'), '중문');
      expect(regionOf('색달동 2864', '서귀포시'), '중문');
      expect(regionOf('우도면', '제주시'), '우도');
    });

    test('참고 그림처럼 제주시 여섯 · 서귀포시 일곱, 모양 자료가 모두 있음', () {
      expect(regions.where((r) => r.city == '제주시').length, 6);
      expect(regions.where((r) => r.city == '서귀포시').length, 7);
      expect({for (final r in regions) r.name}.length, 13);
      expect(allRegionNames, containsAll(['우도', '중문']));
      for (final r in regions) {
        expect(regionShapes[r.name]!.length, greaterThan(10), reason: r.name);
      }
      for (final islet in islets) {
        expect(regions.any((r) => r.name == islet.of), isTrue, reason: islet.name);
      }
    });

    test('서버가 "서귀포 시내"라고 하면 중문도 함께 칠한다', () {
      final on = [for (final r in regions) if (isLit(r, {'서귀포 시내'})) r.name];
      expect(on, ['서귀포 시내', '중문']);
    });

    test('지역 이름은 제 칸 안, 글자 상자의 네 귀퉁이까지', () {
      for (final r in regions) {
        final w = r.title.length * r.size * 1.15 / 2, h = r.size * 1.05 / 2;
        for (final c in [Offset(-w, -h), Offset(w, -h), Offset(-w, h), Offset(w, h)]) {
          expect(insideShape(r.label + c, regionShapes[r.name]!), isTrue, reason: r.name);
        }
      }
    });

    test('한라산 그림은 섬 한가운데, 두 시의 경계를 깔고 앉음', () {
      expect(insideShape(hallasanAt, islandShape), isTrue);
      expect(insideShape(hallasanAt - const Offset(0, 18), jejuCityShape), isTrue);
      expect(insideShape(hallasanAt + const Offset(0, 22), jejuCityShape), isFalse);
    });
  });

  group('그림 고르기', () {
    test('술 종류로 보기: 짧은 이름 · 종류 한 낱말 · 빚는 곳이 있는 술만 · 고른 술을 빚는 양조장만', () {
      expect(shortDrinkName('제주 수제 맥주'), '수제 맥주');
      expect(shortDrinkName('오메기술'), '오메기술');
      expect(kindWord('증류식 소주'), '증류주');
      expect(kindWord('희석식 소주'), '소주');
      expect(kindWord('맑은 술(약주)'), '약주');
      expect(kindWord('과실주'), '과실주');

      Brewery b(List<String> drinks) =>
          Brewery(id: 'x', name: 'x', area: '제주시', town: '', lat: 0, lng: 0, drinks: drinks, note: '');
      LocalDrink d(String name, String icon) =>
          LocalDrink(id: name, name: name, kind: '술', icon: icon, strength: '', story: '', taste: '', pairing: const []);
      final breweries = [b(['오메기술', '고소리술']), b(['고소리술']), b(['제주 수제 맥주'])];
      final filters = drinkFilters(breweries, [d('오메기술', 'amphora'), d('고소리술', 'still'), d('제주 막걸리', 'bowl'), d('제주 수제 맥주', 'beer')]);
      expect([for (final f in filters) '${f.label} ${f.count}'], ['오메기술 1', '고소리술 2', '수제 맥주 1']);
      expect(breweries.where((x) => makesDrink(x, '고소리술')).length, 2);
      expect(breweries.where((x) => makesDrink(x, '')).length, 3);
    });

    test('아는 이름은 그 그림, 모르는 이름은 기본 그림', () {
      expect(drinkIcon('still').glyph, 'flame'); // 웹과 같은 lucide 그림 이름
      expect(drinkIcon('없는그림').label, '술잔');
      expect([drinkIcon('glass').glyph, drinkIcon('flower').glyph, drinkIcon('sparkle').glyph], ['glass-water', 'jeju-flower', 'sparkles']);
      expect(productIcon('수산물').label, '수산물');
      expect(productIcon('?').label, '특산품');
      expect(placeIcon('축제').label, '축제');
      expect(placeIcon('?').label, '다루는 곳');
    });
  });
  group('짝 맞추기', () {
    LocalPairing pair(String id, String food, String group, String drink) => LocalPairing(
        id: id, food: food, foodGroup: group, drink: drink, motif: 'soup', months: const [1], season: '겨울', tags: const ['구수'], reason: '이유');
    final pairs = [
      pair('a', '옥돔구이', '해산물', '오메기술'),
      pair('b', '돔베고기', '고기', '고소리술'),
      pair('c', '빙떡', '가벼운 안주', '오메기술'),
      pair('d', '방어회', '해산물', '고소리술'),
    ];

    test('분류 차례(해산물 · 고기 · 떡 · 가벼운 안주)로 묶고, 고르면 그 분류만', () {
      final groups = groupPairings(pairs);
      expect([for (final g in groups) g.label], ['해산물', '고기', '떡 · 가벼운 안주']);
      expect([for (final p in groups.first.items) p.food], ['옥돔구이', '방어회']);
      expect([for (final g in groupPairings(pairs, '고기')) g.id], ['고기']);
      expect([for (final g in groupPairings([pair('x', '몸국', '국', '고소리술')])) g.id], ['그 밖']);
    });

    test('술로 거르기 단추는 술 도감 차례 · 짝이 있는 술만 · 앞의 "제주 "를 뗀다', () {
      final counts = drinkCounts([...pairs, pair('e', '보말칼국수', '해산물', '제주 수제 맥주')], [
        drink('오메기술', 2, const [], const []),
        drink('제주 수제 맥주', 1, const [], const []),
        drink('감귤 와인', 2, const [], const []),
      ]);
      expect([for (final d in counts) '${d.label} ${d.count}'], ['오메기술 2', '수제 맥주 1']);
    });

    test('술로 거른 뒤 고른 음식이 짝이 아니면 그 술의 첫 짝으로', () {
      expect(keepPicked(pairs, 'a', ''), 'a');
      expect(keepPicked(pairs, 'a', '오메기술'), 'a');
      expect(keepPicked(pairs, 'a', '고소리술'), 'b');
      expect(sameDrinkFoods(pairs, pairs.first), ['빙떡']);
      expect([for (final p in pickVariety(pairs, 3)) p.id], ['a', 'b', 'c']); // 술마다 첫 짝 먼저
    });

    test('음식 그림은 motif 로, 색은 음식 무리로. 모르면 수저 · 금빛', () {
      expect(foodIcon('fish', '해산물').glyph, 'fish');
      expect(foodIcon('board', '고기').glyph, 'ham');
      expect(foodIcon('?', '?').glyph, 'utensils-crossed');
      expect(foodGroupLabel('가벼운 안주'), '떡 · 가벼운 안주');
    });
  });
}
