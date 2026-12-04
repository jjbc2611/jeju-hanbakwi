// 제주 술 · 특산품 도감 화면들의 순수 계산. 웹의 lib/aragil.ts 와 같은 규칙입니다.
// 화면 없이 테스트할 수 있게 따로 뺐습니다(test/dogam_test.dart).

import 'dart:ui' show Color;

import 'models/local_guide.dart';
import 'theme.dart';

/// 술 한 가지의 색. [bg] 는 도장 · 띠 바탕, [text] 는 그 위 글자, [accent] 는 카드 위에 쓰는 글자 · 무늬 색.
/// [night] 면 카드를 먹색 바탕으로 칠합니다 — 흰 꽃(메밀꽃)은 한지 위에서 보이지 않아, 달밤의 메밀밭처럼 어둠 위에 띄웁니다.
class Tone {
  const Tone({required this.bg, required this.text, required this.accent, this.night = false});
  final Color bg;
  final Color text;
  final Color accent;
  final bool night;
}

const _white = Color(0xFFFFFFFF);

/// 꽃술의 색. 서버가 주는 차례(동백 → 유채 → 메밀꽃)대로 입힙니다.
const flowerTones = [
  Tone(bg: DogamColors.dongbaek, text: _white, accent: DogamColors.dongbaek),
  Tone(bg: DogamColors.yuchae, text: DogamColors.meok, accent: DogamColors.yuchae),
  Tone(bg: _white, text: DogamColors.meok, accent: _white, night: true),
];

/// 푸드페어링의 색(먹 · 금 · 동백 · 바다 차례).
const pairingTones = [
  Tone(bg: DogamColors.meok, text: DogamColors.hanji, accent: DogamColors.meok),
  Tone(bg: DogamColors.gold, text: _white, accent: DogamColors.gold),
  Tone(bg: DogamColors.dongbaek, text: _white, accent: DogamColors.dongbaek),
  Tone(bg: DogamColors.bada, text: _white, accent: DogamColors.bada),
];

/// n 번째 색. 술이 색보다 많아지면 처음 색부터 다시 씁니다(화면이 깨지지 않게).
Tone toneAt(List<Tone> tones, int index) => tones[index % tones.length];

/// 소개의 lineup 에서 이름에 [keyword] 가 든 묶음의 술 이름들. ("꽃술" → [동백꽃, 유채꽃, 메밀꽃]) 없으면 빈 목록.
List<String> lineupItems(LocalCompany company, String keyword) {
  for (final group in company.lineup) {
    if (group.group.contains(keyword)) return group.items;
  }
  return const [];
}

/// 양조장 내력 한 줄의 앞머리 표시. ("2017년부터 …" → "2017", "2026년 4월, …" → "2026.4", 연도가 없으면 "지금")
String historyMark(String line) {
  final found = RegExp(r'^(\d{4})년(?:\s*(\d{1,2})월)?').firstMatch(line.trim());
  if (found == null) return '지금';
  return found.group(2) != null ? '${found.group(1)}.${found.group(2)}' : found.group(1)!;
}

/// 도장에 새길 첫 글자. ("동백꽃" → "동") 앞뒤 빈칸은 무시합니다.
/// 한글 한 글자는 UTF-16 한 칸이라 첫 칸만 떼면 됩니다. (그림 문자처럼 두 칸짜리는 도감 자료에 없습니다)
String sealChar(String name) {
  final t = name.trim();
  return t.isEmpty ? '' : t.substring(0, 1);
}

/// 지금 피는 꽃을 앞으로. 같은 무리 안은 받은 차례 그대로입니다(안정 정렬).
List<LocalFlower> bloomFirst(List<LocalFlower> flowers) =>
    [...flowers.where((f) => f.inBloom), ...flowers.where((f) => !f.inBloom)];

/// 달 목록을 짧게. 열두 달이면 "연중", 한 달씩 이어지면 "11 ~ 2월", 아니면 "3 · 5월".
String seasonText(List<int> months) {
  if (months.isEmpty) return '';
  if (months.length >= 12) return '연중';
  var continuous = true;
  for (var i = 1; i < months.length; i++) {
    if (months[i] != (months[i - 1] % 12) + 1) continuous = false;
  }
  if (months.length > 1 && continuous) return '${months.first} ~ ${months.last}월';
  return '${months.join(' · ')}월';
}

// ---------- 구매 · 판매처 링크 ----------

/// 쇼핑 검색 주소. 공식 구매처를 아직 모를 때 "어디서 파는지 찾아보기"로 씁니다.
String shoppingSearch(String query) =>
    'https://search.shopping.naver.com/search/all?query=${Uri.encodeQueryComponent(query.trim())}';

class BuyLink {
  const BuyLink({required this.href, required this.label, required this.official});
  final String href;
  final String label;
  final bool official;
}

/// 탐라아라길 술의 구매 링크. 공식 구매처(shopUrl)가 있으면 그곳으로, 아직 없으면 쇼핑 검색으로 잇습니다.
/// 지어낸 가게 주소를 넣지 않으려고 이렇게 나눴습니다. [name] 이 비어 있으면 양조장 전체를 찾습니다.
BuyLink buyLink(LocalCompany company, [String name = '']) {
  final brand = company.name.replaceFirst(RegExp(r'\s*양조장$'), ''); // "탐라아라길 양조장" → "탐라아라길"
  final what = name.isEmpty ? brand : '$brand $name';
  if (company.shopUrl.isNotEmpty) return BuyLink(href: company.shopUrl, label: '$what 구매하기', official: true);
  return BuyLink(href: shoppingSearch(what), label: '$what 구매처 찾아보기', official: false);
}

/// 특산품을 파는 시장들. 서버가 준 id 차례대로, 목록에 없는 id 는 건너뜁니다.
List<LocalShop> shopsOf(LocalProduct product, List<LocalShop> shops) => [
      for (final id in product.shops) ...shops.where((s) => s.id == id),
    ];

/// 장날 글. "매일" 은 그대로, 오일장은 "2 · 7일 장" 처럼.
String marketDays(String days) => days == '매일' ? '매일 열림' : '$days 장';

/// 대략의 위치를 여는 지도 주소(OpenStreetMap).
String osmLink(double lat, double lng) => 'https://www.openstreetmap.org/?mlat=$lat&mlon=$lng#map=14/$lat/$lng';

// ---------- 술 도감 ----------

/// 술의 분류(kind) — 처음 나온 차례대로, 겹치지 않게. 술을 더하면 분류 단추도 저절로 늘어납니다.
List<String> drinkKinds(List<LocalDrink> drinks) => [
      for (final kind in {for (final d in drinks) d.kind}) kind,
    ];

/// 분류로 거르기. 빈 글자("")면 전부.
List<LocalDrink> filterDrinks(List<LocalDrink> drinks, String kind) =>
    kind.isEmpty ? drinks : [for (final d in drinks) if (d.kind == kind) d];

/// 어울리는 곳이 하나라도 있는 술 이름만(즐기기 화면의 술 단추). 눌러서 빈 화면이 나오지 않게 합니다.
List<String> drinksWithTables(List<LocalDrink> drinks, List<LocalRestaurant> places) => [
      for (final d in drinks)
        if (places.any((r) => r.drinks.contains(d.name))) d.name,
    ];

// ── 양조장 찾아가기의 "술 종류로 보기"(웹의 lib/breweryDrinks.ts 와 같은 규칙) ──

/// 꼬리표 · 단추에 쓰는 짧은 술 이름. "제주 수제 맥주" → "수제 맥주" 처럼 앞의 "제주 "를 뗍니다.
String shortDrinkName(String name) => name.startsWith('제주 ') ? name.substring(3) : name;

// 술 종류를 한 낱말로 — 표에 없으면 괄호 속 말("맑은 술(약주)" → "약주"), 그것도 없으면 그대로
const _kindWords = {'증류식 소주': '증류주', '희석식 소주': '소주'};

/// 술 종류(서버의 kind)를 꼬리표에 넣을 한 낱말로.
String kindWord(String kind) {
  final word = _kindWords[kind];
  if (word != null) return word;
  final inner = RegExp(r'\(([^)]+)\)').firstMatch(kind);
  return inner?.group(1) ?? kind;
}

/// 이 양조장이 그 술을 빚는지. 술을 고르지 않았으면(빈 이름) 모두 보입니다.
bool makesDrink(Brewery brewery, String drink) => drink.isEmpty || brewery.drinks.contains(drink);

/// "술 종류로 보기" 단추 하나: 술 이름 · 짧은 이름 · 그림 이름 · 빚는 양조장 수.
class DrinkFilter {
  const DrinkFilter(this.name, this.label, this.icon, this.count);
  final String name;
  final String label;
  final String icon;
  final int count;
}

/// 단추 목록 — 술 도감 차례대로, 한 곳이라도 빚는 술만. 눌러서 빈 화면이 나오지 않게 합니다.
List<DrinkFilter> drinkFilters(List<Brewery> breweries, List<LocalDrink> drinks) => [
      for (final d in drinks)
        if (breweries.any((b) => b.drinks.contains(d.name)))
          DrinkFilter(d.name, shortDrinkName(d.name), d.icon, breweries.where((b) => b.drinks.contains(d.name)).length),
    ];
