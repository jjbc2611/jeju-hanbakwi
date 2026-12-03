// 짝 맞추기(음식 × 술)의 계산. 화면 없이 테스트할 수 있게 순수 함수로 둡니다(웹의 lib/pairing.ts 와 같은 규칙).

import 'models/local_guide.dart';

/// 음식 분류 — 서버의 food_group 값과 화면에 보일 이름. 취향 찾기의 "함께할 음식"과 같은 말입니다.
const foodGroups = <(String, String)>[('해산물', '해산물'), ('고기', '고기'), ('가벼운 안주', '떡 · 가벼운 안주')];

/// 분류 이름. 표에 없으면 그대로.
String foodGroupLabel(String id) {
  for (final (gid, label) in foodGroups) {
    if (gid == id) return label;
  }
  return id;
}

class FoodGroupView {
  const FoodGroupView(this.id, this.label, this.items);
  final String id;
  final String label;
  final List<LocalPairing> items;
}

/// 분류별로 묶은 음식. [group] 이 빈 글자면 모든 분류, 음식이 없는 분류는 뺍니다. 표에 없는 분류는 맨 뒤 "그 밖"으로.
List<FoodGroupView> groupPairings(List<LocalPairing> pairings, [String group = '']) {
  final known = [for (final (id, _) in foodGroups) id];
  final views = [
    for (final (id, label) in foodGroups) FoodGroupView(id, label, [for (final p in pairings) if (p.foodGroup == id) p]),
    FoodGroupView('그 밖', '그 밖', [for (final p in pairings) if (!known.contains(p.foodGroup)) p]),
  ];
  return [for (final v in views) if (v.items.isNotEmpty && (group.isEmpty || v.id == group)) v];
}

class DrinkCount {
  const DrinkCount(this.name, this.label, this.icon, this.count);
  final String name;
  final String label;
  final String icon;
  final int count;
}

/// "술로 거르기" 단추 — 술 도감 차례대로, 짝이 하나라도 있는 술만, 짝 수와 함께. 이름은 앞의 "제주 "를 뗍니다.
List<DrinkCount> drinkCounts(List<LocalPairing> pairings, List<LocalDrink> drinks) => [
      for (final d in drinks)
        if (pairings.any((p) => p.drink == d.name))
          DrinkCount(d.name, d.name.startsWith('제주 ') ? d.name.substring(3) : d.name, d.icon,
              pairings.where((p) => p.drink == d.name).length),
    ];

/// 술로 거른 뒤 고른 음식이 그 술의 짝이 아니면, 그 술의 첫 짝으로 옮깁니다. 술을 안 골랐으면(빈 이름) 그대로.
String keepPicked(List<LocalPairing> pairings, String pickedId, String drink) {
  if (drink.isEmpty) return pickedId;
  for (final p in pairings) {
    if (p.id == pickedId && p.drink == drink) return pickedId;
  }
  for (final p in pairings) {
    if (p.drink == drink) return p.id;
  }
  return pickedId;
}

/// 홈에 보일 짝 [n] 개 — 술마다 첫 짝을 먼저 고르고(한 술로만 채워지지 않게), 모자라면 적어 둔 차례대로 채웁니다.
List<LocalPairing> pickVariety(List<LocalPairing> pairings, int n) {
  final seen = <String>{};
  final firsts = [for (final p in pairings) if (seen.add(p.drink)) p];
  final rest = [for (final p in pairings) if (!firsts.contains(p)) p];
  return [...firsts, ...rest].take(n).toList();
}

/// 같은 술과 어울리는 다른 음식 이름.
List<String> sameDrinkFoods(List<LocalPairing> pairings, LocalPairing picked) =>
    [for (final p in pairings) if (p.drink == picked.drink && p.id != picked.id) p.food];
