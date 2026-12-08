// 06 즐기기 · 나의 제주술 음식으로 찾기 아래 "곁들이는 곳"의 계산 — 웹의 lib/enjoy.ts · mine.ts(placesForFood) 와 같은 규칙.
// 화면 없이 테스트하려고 순수 함수로 둡니다.

import 'models/local_guide.dart';

const enjoyCities = ['제주시', '서귀포시'];

/// 갈래 단추: "" 전체 · shop 구매처 · promo 프로모션을 하는 음식점.
enum PlaceKind { all, shop, promo }

/// 구매처("구매처"로 적힌 곳)인지. 아니면 프로모션을 하는 음식점(술집 · 식당).
bool isShop(EnjoyPromotion promo) => promo.kind == '구매처';

/// 고른 갈래와 맞는지.
bool kindFits(EnjoyPromotion promo, PlaceKind kind) => kind == PlaceKind.all || (kind == PlaceKind.shop) == isShop(promo);

/// 갈래별 수(전체 · 구매처 · 프로모션).
({int all, int shop, int promo}) kindCounts(List<EnjoyPromotion> promos) {
  final shop = promos.where(isShop).length;
  return (all: promos.length, shop: shop, promo: promos.length - shop);
}

/// 프로모션 술 단추에 둘 술 이름. 도감의 술 순서를 따르고, 프로모션이 하나라도 있는 술만(눌러서 빈 화면이 나오지 않게).
List<String> promoDrinkNames(List<LocalDrink> drinks, List<EnjoyPromotion> promos) => [
      for (final d in drinks)
        if (promos.any((p) => p.drinks.contains(d.name))) d.name,
    ];

/// 고른 술("" 이면 모든 술)과 맞는 프로모션인지.
bool promoFits(EnjoyPromotion promo, String drink) => drink.isEmpty || promo.drinks.contains(drink);

/// 시 별로 묶기(제주시 → 서귀포시). 빈 시는 뺍니다.
List<({String city, List<EnjoyPromotion> list})> promosByCity(List<EnjoyPromotion> promos) => [
      for (final city in enjoyCities)
        if (promos.any((p) => p.area == city)) (city: city, list: [for (final p in promos) if (p.area == city) p]),
    ];

/// 음식으로 찾기 아래의 곁들이는 곳 — 고른 음식을 내는 곳 → 고른 술과 어울리는 곳 → 나머지 차례(같으면 적힌 차례 그대로).
List<LocalRestaurant> placesForFood(List<LocalRestaurant> places, String food, [String drink = '']) {
  int rank(LocalRestaurant r) => r.dishes.contains(food) ? 0 : (drink.isNotEmpty && r.drinks.contains(drink) ? 1 : 2);
  final indexed = [for (var i = 0; i < places.length; i++) (i: i, r: places[i])];
  indexed.sort((a, b) {
    final d = rank(a.r) - rank(b.r);
    return d != 0 ? d : a.i - b.i;
  });
  return [for (final x in indexed) x.r];
}
