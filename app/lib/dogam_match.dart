// 취향 찾기 — 세 가지 물음에 답하면 도감의 술 가운데 잘 맞는 차례로 골라 줍니다. 웹의 lib/match.ts 와 같은 점수표입니다.
// 술의 성격(profile)은 서버가 주고, 견주는 계산만 여기서 합니다. 화면 없이 테스트합니다(test/dogam_test.dart).

import 'models/local_guide.dart';

/// 세 물음의 답. null 은 아직 고르지 않음. [food] 의 "" 는 "술만 즐겨요"입니다.
class MatchAnswers {
  const MatchAnswers({this.strength, this.flavor, this.food});
  final int? strength;
  final String? flavor;
  final String? food;

  static const empty = MatchAnswers();

  bool get isComplete => strength != null && flavor != null && food != null;

  /// 고른 물음 수(0 ~ 3).
  int get answered => [strength, flavor, food].where((v) => v != null).length;

  MatchAnswers withStrength(int value) => MatchAnswers(strength: value, flavor: flavor, food: food);
  MatchAnswers withFlavor(String value) => MatchAnswers(strength: strength, flavor: value, food: food);
  MatchAnswers withFood(String value) => MatchAnswers(strength: strength, flavor: flavor, food: value);
}

/// 물음의 고를 거리 하나. [value] 는 서버의 profile 값과 같은 말입니다.
class MatchOption {
  const MatchOption(this.value, this.label, this.hint);
  final Object value; // strength 는 int, 나머지는 String
  final String label;
  final String hint;
}

enum MatchKey { strength, flavor, food }

class MatchQuestion {
  const MatchQuestion(this.key, this.title, this.options);
  final MatchKey key;
  final String title;
  final List<MatchOption> options;
}

const matchQuestions = [
  MatchQuestion(MatchKey.strength, '얼마나 진하게 마시고 싶나요?', [
    MatchOption(1, '가볍게', '맥주 · 막걸리처럼 순하게'),
    MatchOption(2, '적당히', '와인 · 약주 정도로'),
    MatchOption(3, '진하게', '증류주처럼 한 모금 깊게'),
  ]),
  MatchQuestion(MatchKey.flavor, '어떤 맛이 끌리나요?', [
    MatchOption('달콤', '달콤하게', '은은한 단맛'),
    MatchOption('새콤', '새콤 · 과일 향', '감귤처럼 산뜻하게'),
    MatchOption('깔끔', '깔끔하게', '뒤가 짧고 개운하게'),
    MatchOption('구수', '구수하게', '곡물 향이 진하게'),
  ]),
  MatchQuestion(MatchKey.food, '무엇과 함께하나요?', [
    MatchOption('고기', '고기', '흑돼지 · 돔베고기'),
    MatchOption('해산물', '해산물', '회 · 물회 · 생선구이'),
    MatchOption('가벼운 안주', '가벼운 안주', '떡 · 전 · 과일'),
    MatchOption('', '술만 즐겨요', '한 잔 그대로'),
  ]),
];

/// 물음 하나에 지금 고른 값.
Object? answerOf(MatchAnswers a, MatchKey key) => switch (key) {
      MatchKey.strength => a.strength,
      MatchKey.flavor => a.flavor,
      MatchKey.food => a.food,
    };

/// 물음 하나에 값을 고른 새 답.
MatchAnswers choose(MatchAnswers a, MatchKey key, Object value) => switch (key) {
      MatchKey.strength => a.withStrength(value as int),
      MatchKey.flavor => a.withFlavor(value as String),
      MatchKey.food => a.withFood(value as String),
    };

class MatchResult {
  const MatchResult({required this.drink, required this.score, required this.percent, required this.reasons});
  final LocalDrink drink;
  final double score;
  final int percent;
  final List<String> reasons;
}

const _strengthWords = ['', '가볍게', '적당히', '진하게'];

/// 술 하나와 답을 견준 점수 · 맞춤 정도(%) · 맞는 까닭.
/// 점수표: 도수가 꼭 맞으면 4점(한 칸 어긋나면 1.5점), 맛이 맞으면 3점, 음식이 맞으면 3점. 가장 높은 점수는 10점.
MatchResult scoreDrink(LocalDrink drink, MatchAnswers answers) {
  final p = drink.profile;
  final reasons = <String>[];
  var score = 0.0;
  var max = 0;
  final strength = answers.strength;
  if (strength != null) {
    max += 4;
    final gap = (p.strength - strength).abs();
    if (gap == 0) {
      score += 4;
      reasons.add('${_strengthWords[strength.clamp(0, 3)]} 마시기 좋은 도수');
    } else if (gap == 1) {
      score += 1.5;
    }
  }
  final flavor = answers.flavor;
  if (flavor != null) {
    max += 3;
    if (p.flavors.contains(flavor)) {
      score += 3;
      reasons.add('$flavor한 맛');
    }
  }
  // "술만 즐겨요"("")는 음식을 따지지 않으므로 점수에도 셈에도 넣지 않습니다
  final food = answers.food;
  if (food != null && food.isNotEmpty) {
    max += 3;
    if (p.foods.contains(food)) {
      score += 3;
      reasons.add('$food와 잘 어울림');
    }
  }
  final percent = max == 0 ? 0 : (score / max * 100).round();
  return MatchResult(drink: drink, score: score, percent: percent, reasons: reasons);
}

/// 잘 맞는 차례로. 점수가 같으면 도감에 적힌 차례 그대로입니다.
List<MatchResult> matchDrinks(List<LocalDrink> drinks, MatchAnswers answers) {
  final scored = [for (var i = 0; i < drinks.length; i++) (i, scoreDrink(drinks[i], answers))];
  scored.sort((a, b) {
    final byScore = b.$2.score.compareTo(a.$2.score);
    return byScore != 0 ? byScore : a.$1.compareTo(b.$1);
  });
  return [for (final s in scored) s.$2];
}
