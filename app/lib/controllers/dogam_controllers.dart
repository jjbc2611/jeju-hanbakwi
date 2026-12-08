// 제주 술 · 특산품 도감 화면들의 상태. 모두 같은 `GET /topics/local` 을 불러오는 LocalController 를 바탕으로,
// 화면마다 고른 것(특산품 · 분류 · 시 · 양조장 · 술 · 음식점 · 취향 답)만 더해 들고 있습니다.
// 화면은 이 값을 읽어 그리기만 하고, 고르는 규칙은 여기와 순수 함수(dogam.dart · dogam_match.dart)에 둡니다.

import '../dogam.dart';
import '../dogam_enjoy.dart';
import '../dogam_match.dart';
import '../dogam_mine.dart';
import '../dogam_pairing.dart';
import '../models/local_guide.dart';
import 'topics_controllers.dart';

/// 01 짝 맞추기: 술로 거르기 · 음식 분류 · 고른 음식.
class PairingController extends LocalController {
  PairingController({required super.api});

  String drink = ''; // "" 이면 모든 술
  String group = ''; // "" 이면 모든 분류
  String? _picked; // 아직 고르지 않았으면 맨 앞 짝

  List<LocalPairing> get pairings => data?.pairings ?? const [];
  List<DrinkCount> get drinkFilters => drinkCounts(pairings, data?.drinks ?? const []);
  List<FoodGroupView> get groups => groupPairings(pairings, group);

  LocalPairing? get picked {
    for (final p in pairings) {
      if (p.id == _picked) return p;
    }
    return pairings.isEmpty ? null : pairings.first;
  }

  /// 고른 술의 짝이 아닌 음식은 흐리게 보입니다.
  bool dimmed(LocalPairing p) => drink.isNotEmpty && p.drink != drink;

  void setDrink(String value) {
    drink = value;
    final now = picked;
    if (now != null) _picked = keepPicked(pairings, now.id, value);
    notifyListeners();
  }

  void setGroup(String value) {
    group = value;
    notifyListeners();
  }

  void pick(String id) {
    _picked = id;
    notifyListeners();
  }
}

/// 03 제주알기: 달 · 펼친 특산품.
class SeasonController extends LocalController {
  SeasonController({required super.api});

  bool _touched = false; // 아직 고르지 않았으면 맨 앞(이 달에 제철인) 특산품을 펼쳐 둡니다
  String? _picked; // 고른 특산품 id. _touched 인데 null 이면 닫은 것

  /// 지금 펼친 특산품. 없으면 null.
  LocalProduct? get openProduct {
    final products = data?.products ?? const <LocalProduct>[];
    final id = _touched ? _picked : (products.isEmpty ? null : products.first.id);
    for (final p in products) {
      if (p.id == id) return p;
    }
    return null;
  }

  /// 같은 것을 다시 누르면 닫습니다.
  void pickProduct(String id) {
    _picked = openProduct?.id == id ? null : id;
    _touched = true;
    notifyListeners();
  }

  void closeProduct() {
    _picked = null;
    _touched = true;
    notifyListeners();
  }

  // 달을 바꾸면 특산품 차례가 달라지므로, 다시 맨 앞 것을 펼칩니다.
  @override
  void onLoaded(LocalGuide value) {
    _touched = false;
    _picked = null;
  }
}

/// 04 찾기: 고른 분류("" 이면 전체)와 쪽. 탐라아라길 술을 맨 앞에 두고 12장씩 쪽으로 나눕니다.
class DrinksController extends LocalController {
  DrinksController({required super.api});

  String group = '';
  int page = 1;

  List<LocalDrink> get _drinks => data?.drinks ?? const [];
  // 술 카드가 하나도 없는 분류는 단추를 만들지 않습니다
  List<SoolGroup> get groups => filledGroups(data?.soolGroups ?? const [], _drinks);
  SoolGroup? get chosen => _groupOf(group);
  List<SoolCard> get cards => soolCards(_drinks, group, first: data?.company.name ?? '');
  SoolPage<SoolCard> get shown => pageOf(cards, page);
  int countOf(String id) => soolCards(_drinks, id).length;

  /// 카드 위 분류 알약에 쓸 분류(없는 id 면 null).
  SoolGroup? groupOf(String id) => _groupOf(id);

  SoolGroup? _groupOf(String id) {
    for (final g in data?.soolGroups ?? const <SoolGroup>[]) {
      if (g.id == id) return g;
    }
    return null;
  }

  /// 분류를 고르면 1쪽부터 봅니다.
  void pick(String id) {
    group = id;
    page = 1;
    notifyListeners();
  }

  void turn(int to) {
    page = pageOf(cards, to).page;
    notifyListeners();
  }
}

/// 05 경험하기: 시 거르기 · 고른 양조장.
class BreweriesController extends LocalController {
  BreweriesController({required super.api});

  static const cities = ['제주시', '서귀포시']; // 목록을 나누는 차례

  String drink = ''; // "" 이면 모든 술 — 고른 술을 빚는 양조장만 남깁니다
  String? picked;

  List<Brewery> get breweries => data?.breweries ?? const [];
  List<DrinkFilter> get filters => drinkFilters(breweries, data?.drinks ?? const []);
  Brewery? get pickedBrewery => _find(picked);
  bool makes(Brewery b) => makesDrink(b, drink);

  Brewery? _find(String? id) {
    for (final b in breweries) {
      if (b.id == id) return b;
    }
    return null;
  }

  /// 술을 고릅니다. 펼쳐 둔 양조장이 그 술을 빚지 않으면 목록에서 빠지므로 펼침도 함께 풉니다.
  void setDrink(String value) {
    drink = value;
    final b = pickedBrewery;
    if (b != null && !makes(b)) picked = null;
    notifyListeners();
  }

  void pick(String id) {
    picked = picked == id ? null : id;
    notifyListeners();
  }
}

/// 06 즐기기: 구매처 · 프로모션의 갈래와 술로 거르기 · 고른 곳.
class TableController extends LocalController {
  TableController({required super.api});

  // 06 즐기기 · 프로모션의 술 거르기와 고른 곳. 음식점은 나의 제주술 · 음식으로 찾기 아래(TablePlacesView)로 옮겼습니다.
  String drink = ''; // "" 이면 모든 술
  PlaceKind kind = PlaceKind.all;
  String? picked;

  EnjoyGuide get enjoy => data?.enjoy ?? const EnjoyGuide();
  List<EnjoyPromotion> get places => enjoy.promotions;
  List<String> get drinkNames => promoDrinkNames(data?.drinks ?? const [], places);
  bool fits(EnjoyPromotion p) => promoFits(p, drink) && kindFits(p, kind);

  EnjoyPromotion? get pickedPlace {
    for (final r in places) {
      if (r.id == picked) return r;
    }
    return null;
  }

  void setDrink(String value) {
    drink = value;
    notifyListeners();
  }

  void setKind(PlaceKind value) {
    kind = value;
    notifyListeners();
  }

  void pick(String id) {
    picked = picked == id ? null : id;
    notifyListeners();
  }
}

/// 07 취향 찾기: 세 물음의 답과 결과.
class MatchController extends LocalController {
  MatchController({required super.api});

  MatchAnswers answers = MatchAnswers.empty;

  bool get done => answers.isComplete;
  List<MatchResult> get results => done ? matchDrinks(data?.drinks ?? const [], answers) : const [];

  void answer(MatchKey key, Object value) {
    answers = choose(answers, key, value);
    notifyListeners();
  }

  void reset() {
    answers = MatchAnswers.empty;
    notifyListeners();
  }
}

/// 01 나의 제주술: 색으로 찾기(고른 빛 · 계절). 어느 갈래인지는 화면(MineScreen)이 들고 있습니다.
/// 취향 · 음식 갈래는 예전 화면의 컨트롤러(MatchController · PairingController)를 그대로 품고, 받은 자료를 나눠 줍니다.
class MineController extends LocalController {
  MineController({required super.api}) {
    match.addListener(notifyListeners);
    pairing.addListener(notifyListeners);
  }

  late final MatchController match = MatchController(api: api);
  late final PairingController pairing = PairingController(api: api);

  String? _pickId; // 아직 고르지 않았으면 이 달 제철인 빛(없으면 맨 앞 빛)
  String? _season; // 아직 고르지 않았으면 이 달의 계절

  List<LocalColor> get colors => data?.colors ?? const [];

  LocalColor? get pickedColor {
    for (final c in colors) {
      if (c.id == _pickId) return c;
    }
    final now = colorsInMonth(colors, data?.month ?? 0);
    if (now.isNotEmpty) return now.first;
    return colors.isEmpty ? null : colors.first;
  }

  /// 계절 탭의 id. ""(전체)도 값입니다.
  String get season => _season ?? seasonOfMonth(data?.month ?? 0);

  void pickColor(String id) {
    _pickId = id;
    notifyListeners();
  }

  void setSeason(String id) {
    _season = id;
    notifyListeners();
  }

  @override
  void onLoaded(LocalGuide value) {
    match.data = value;
    pairing.data = value;
  }

  @override
  void dispose() {
    match.dispose();
    pairing.dispose();
    super.dispose();
  }
}
