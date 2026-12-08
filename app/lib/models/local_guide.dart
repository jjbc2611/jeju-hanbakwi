// 제주 술 · 특산품 도감(`GET /topics/local`)의 서버 응답 모양. docs/api.md 의 "탐라아라길" 절과 1:1 로 맞춥니다.
// 2026-12 에 더해진 칸(icon · profile · shops · regions · uses · places · restaurants · shop_url · aragil · makers · sool_groups ·
// 양조장의 address · phone · url · products · visit)은
// 예전 서버에는 없을 수 있어, 비어 있으면 기본값으로 읽습니다 — 서버가 조금 늦게 바뀌어도 앱이 죽지 않게 하려는 것입니다.

List<String> _strings(Object? value) => value == null ? const [] : (value as List).cast<String>();

List<T> _list<T>(Object? value, T Function(Map<String, dynamic>) read) =>
    value == null ? const [] : [for (final e in value as List) read(e as Map<String, dynamic>)];

/// 찾기의 술 한 병(카드 하나). 모르는 칸은 빈 글입니다. [url] 이 "/" 로 시작하면 도감 안 화면(탐라아라길 소개)입니다.
/// [type] 은 찾기 메뉴의 분류(LocalGuide.soolGroups 의 id). 종류를 확인 못 하면 "etc".
class DrinkMaker {
  final String name;
  final String brewery;
  final String strength;
  final String note;
  final String image;
  final String url;
  final String type;

  const DrinkMaker({
    required this.name,
    required this.brewery,
    this.strength = '',
    this.note = '',
    this.image = '',
    this.url = '',
    this.type = '',
  });

  factory DrinkMaker.fromJson(Map<String, dynamic> json) => DrinkMaker(
        name: json['name'] as String,
        brewery: json['brewery'] as String,
        strength: json['strength'] as String? ?? '',
        note: json['note'] as String? ?? '',
        image: json['image'] as String? ?? '',
        url: json['url'] as String? ?? '',
        type: json['type'] as String? ?? '',
      );
}

/// 찾기 메뉴의 분류 하나(제주 막걸리 · 제주 소주 …). [icon] 은 그림 이름(모르면 술잔).
class SoolGroup {
  final String id;
  final String name;
  final String icon;
  final String note;

  const SoolGroup({required this.id, required this.name, this.icon = '', this.note = ''});

  factory SoolGroup.fromJson(Map<String, dynamic> json) => SoolGroup(
        id: json['id'] as String,
        name: json['name'] as String,
        icon: json['icon'] as String? ?? '',
        note: json['note'] as String? ?? '',
      );
}

/// 양조장 소개의 라인업 한 묶음(예: 꽃술 3종).
class LineupGroup {
  final String group;
  final List<String> items;

  const LineupGroup({required this.group, required this.items});

  factory LineupGroup.fromJson(Map<String, dynamic> json) =>
      LineupGroup(group: json['group'] as String, items: _strings(json['items']));
}

/// 주제를 낸 양조장의 소개. 과제 소개 영상에 나온 것만 담깁니다.
class LocalCompany {
  final String name;
  final String where;
  final String nameStory;
  final List<String> history;
  final List<LineupGroup> lineup;
  final String shopUrl; // 회사가 알려 준 공식 구매처. 확인 전이면 빈 글자
  final String source; // 출처
  final String confirm; // 회사에 확인하라는 안내

  const LocalCompany({
    required this.name,
    required this.where,
    required this.nameStory,
    required this.history,
    required this.lineup,
    this.shopUrl = '',
    required this.source,
    required this.confirm,
  });

  factory LocalCompany.fromJson(Map<String, dynamic> json) => LocalCompany(
        name: json['name'] as String,
        where: json['where'] as String,
        nameStory: json['name_story'] as String,
        history: _strings(json['history']),
        lineup: _list(json['lineup'], LineupGroup.fromJson),
        shopUrl: json['shop_url'] as String? ?? '',
        source: json['source'] as String,
        confirm: json['confirm'] as String,
      );
}

/// 달마다 피는 꽃 하나. [inBloom] 은 서버가 고른 달 기준으로 계산해 줍니다.
class LocalFlower {
  final String id;
  final String name;
  final List<int> months;
  final String story;
  final String? aragil; // 이 꽃으로 빚은 탐라아라길 꽃술의 이름(없으면 null)
  final bool inBloom;

  const LocalFlower({
    required this.id,
    required this.name,
    required this.months,
    required this.story,
    this.aragil,
    required this.inBloom,
  });

  factory LocalFlower.fromJson(Map<String, dynamic> json) => LocalFlower(
        id: json['id'] as String,
        name: json['name'] as String,
        months: (json['months'] as List).cast<int>(),
        story: json['story'] as String,
        aragil: json['aragil'] as String?,
        inBloom: json['in_bloom'] as bool,
      );
}

/// 취향 찾기에 쓰는 술의 성격. [strength] 1 가볍게 · 2 적당히 · 3 진하게.
class DrinkProfile {
  final int strength;
  final List<String> flavors; // 달콤 · 새콤 · 깔끔 · 구수
  final List<String> foods; // 고기 · 해산물 · 가벼운 안주

  const DrinkProfile({this.strength = 2, this.flavors = const [], this.foods = const []});

  factory DrinkProfile.fromJson(Map<String, dynamic>? json) => json == null
      ? const DrinkProfile()
      : DrinkProfile(
          strength: json['strength'] as int? ?? 2,
          flavors: _strings(json['flavors']),
          foods: _strings(json['foods']),
        );
}

/// 술 도감의 술 하나. [icon] 은 화면이 고를 그림 이름이고, 모르는 이름이면 기본 그림을 씁니다.
class LocalDrink {
  final String id;
  final String name;
  final String kind;
  final String icon;
  final String strength;
  final String story;
  final String taste;
  final List<String> pairing;
  final DrinkProfile profile;
  final List<DrinkMaker> makers; // 이 갈래에 드는 실제 술들(찾기의 카드)

  const LocalDrink({
    required this.id,
    required this.name,
    required this.kind,
    this.icon = '',
    required this.strength,
    required this.story,
    required this.taste,
    required this.pairing,
    this.profile = const DrinkProfile(),
    this.makers = const [],
  });

  factory LocalDrink.fromJson(Map<String, dynamic> json) => LocalDrink(
        id: json['id'] as String,
        name: json['name'] as String,
        kind: json['kind'] as String,
        icon: json['icon'] as String? ?? '',
        strength: json['strength'] as String,
        story: json['story'] as String,
        taste: json['taste'] as String,
        pairing: _strings(json['pairing']),
        profile: DrinkProfile.fromJson(json['profile'] as Map<String, dynamic>?),
        makers: _list(json['makers'], DrinkMaker.fromJson),
      );
}

/// 특산품으로 만드는 음식 · 제품.
class ProductUse {
  final String name;
  final String note;

  const ProductUse({required this.name, required this.note});

  factory ProductUse.fromJson(Map<String, dynamic> json) =>
      ProductUse(name: json['name'] as String, note: json['note'] as String);
}

/// 특산품을 다루는 곳(시장 · 음식점 거리 · 가게 · 축제 · 체험 · 구경). 가게 하나가 아니라 거리 · 시장 단위입니다.
class ProductPlace {
  final String name;
  final String kind;
  final String town;
  final String note;

  const ProductPlace({required this.name, required this.kind, required this.town, required this.note});

  factory ProductPlace.fromJson(Map<String, dynamic> json) => ProductPlace(
        name: json['name'] as String,
        kind: json['kind'] as String,
        town: json['town'] as String,
        note: json['note'] as String,
      );
}

/// 특산품 하나. [inSeason] 은 서버가 고른 달 기준으로 계산해 줍니다.
/// [regions] 는 나는 지역(그림 지도의 지역 이름)이고, 빈 목록이면 제주 전역입니다.
class LocalProduct {
  final String id;
  final String name;
  final String kind;
  final String area;
  final List<int> months;
  final String note;
  final bool inSeason;
  final List<String> shops; // 파는 시장(LocalShop 의 id)
  final List<String> regions;
  final List<ProductUse> uses;
  final List<ProductPlace> places;

  const LocalProduct({
    required this.id,
    required this.name,
    required this.kind,
    required this.area,
    required this.months,
    required this.note,
    required this.inSeason,
    this.shops = const [],
    this.regions = const [],
    this.uses = const [],
    this.places = const [],
  });

  factory LocalProduct.fromJson(Map<String, dynamic> json) => LocalProduct(
        id: json['id'] as String,
        name: json['name'] as String,
        kind: json['kind'] as String,
        area: json['area'] as String,
        months: (json['months'] as List).cast<int>(),
        note: json['note'] as String,
        inSeason: json['in_season'] as bool,
        shops: _strings(json['shops']),
        regions: _strings(json['regions']),
        uses: _list(json['uses'], ProductUse.fromJson),
        places: _list(json['places'], ProductPlace.fromJson),
      );
}

/// 특산품을 살 수 있는 시장. [days] 는 "매일" 또는 오일장의 날짜 끝자리("2 · 7일").
class LocalShop {
  final String id;
  final String name;
  final String area;
  final String town;
  final double lat;
  final double lng;
  final String days;
  final List<String> kinds;
  final String note;

  const LocalShop({
    required this.id,
    required this.name,
    required this.area,
    required this.town,
    required this.lat,
    required this.lng,
    required this.days,
    required this.kinds,
    required this.note,
  });

  factory LocalShop.fromJson(Map<String, dynamic> json) => LocalShop(
        id: json['id'] as String,
        name: json['name'] as String,
        area: json['area'] as String,
        town: json['town'] as String,
        lat: (json['lat'] as num).toDouble(),
        lng: (json['lng'] as num).toDouble(),
        days: json['days'] as String,
        kinds: _strings(json['kinds']),
        note: json['note'] as String,
      );
}

class Brewery {
  final String id;
  final String name;
  final String area;
  final String town;
  final double lat;
  final double lng;
  final List<String> drinks;
  final String icon;
  final String note;
  // 찾아가기 정보(확인한 것만, 모르면 빈 글 · 빈 목록)
  final String address;
  final String phone;
  final String url;
  final List<String> products; // 대표 술 이름
  final String visit; // 방문 · 체험 안내 한 줄

  const Brewery({
    required this.id,
    required this.name,
    required this.area,
    required this.town,
    required this.lat,
    required this.lng,
    required this.drinks,
    this.icon = '',
    required this.note,
    this.address = '',
    this.phone = '',
    this.url = '',
    this.products = const [],
    this.visit = '',
  });

  factory Brewery.fromJson(Map<String, dynamic> json) => Brewery(
        id: json['id'] as String,
        name: json['name'] as String,
        area: json['area'] as String,
        town: json['town'] as String,
        // 서버가 정수로 줄 수도 있어서 num 으로 받습니다.
        lat: (json['lat'] as num).toDouble(),
        lng: (json['lng'] as num).toDouble(),
        drinks: _strings(json['drinks']),
        icon: json['icon'] as String? ?? '',
        note: json['note'] as String,
        address: json['address'] as String? ?? '',
        phone: json['phone'] as String? ?? '',
        url: json['url'] as String? ?? '',
        products: _strings(json['products']),
        visit: json['visit'] as String? ?? '',
      );
}

/// 술을 곁들이는 음식점 거리 · 시장. [drinks] 는 어울리는 술(LocalDrink 의 name), [region] 은 그림 지도의 지역 이름.
class LocalRestaurant {
  final String id;
  final String name;
  final String kind;
  final String area;
  final String region;
  final String town;
  final double lat;
  final double lng;
  final List<String> dishes;
  final List<String> drinks;
  final String note;

  const LocalRestaurant({
    required this.id,
    required this.name,
    required this.kind,
    required this.area,
    required this.region,
    required this.town,
    required this.lat,
    required this.lng,
    required this.dishes,
    required this.drinks,
    required this.note,
  });

  factory LocalRestaurant.fromJson(Map<String, dynamic> json) => LocalRestaurant(
        id: json['id'] as String,
        name: json['name'] as String,
        kind: json['kind'] as String,
        area: json['area'] as String,
        region: json['region'] as String,
        town: json['town'] as String,
        lat: (json['lat'] as num).toDouble(),
        lng: (json['lng'] as num).toDouble(),
        dishes: _strings(json['dishes']),
        drinks: _strings(json['drinks']),
        note: json['note'] as String,
      );
}

/// 짝 맞추기 — 제주 향토 음식과 어울리는 제주 술 한 쌍. [drink] 는 LocalDrink 의 name, [motif] 는 음식 그림 이름.
/// 조합을 담은 공공데이터가 없어 지금은 예시([dummy])입니다.
class LocalPairing {
  final String id;
  final String food;
  final String foodGroup; // 해산물 · 고기 · 가벼운 안주
  final String drink;
  final String motif;
  final List<int> months;
  final String season;
  final List<String> tags;
  final String reason;
  final bool dummy;

  const LocalPairing({
    required this.id,
    required this.food,
    required this.foodGroup,
    required this.drink,
    required this.motif,
    required this.months,
    required this.season,
    required this.tags,
    required this.reason,
    this.dummy = false,
  });

  factory LocalPairing.fromJson(Map<String, dynamic> json) => LocalPairing(
        id: json['id'] as String,
        food: json['food'] as String,
        foodGroup: json['food_group'] as String,
        drink: json['drink'] as String,
        motif: json['motif'] as String? ?? '',
        months: json['months'] == null ? const [] : (json['months'] as List).cast<int>(),
        season: json['season'] as String? ?? '',
        tags: _strings(json['tags']),
        reason: json['reason'] as String,
        dummy: json['dummy'] as bool? ?? false,
      );
}

/// 나의 제주술 · 색으로 찾기 — 사진 출처. 사진은 분위기용이라 화면에 작게 늘 적습니다.
class PhotoCredit {
  final String author;
  final String license;

  const PhotoCredit({this.author = '', this.license = ''});

  factory PhotoCredit.fromJson(Map<String, dynamic>? json) => PhotoCredit(
        author: json?['author'] as String? ?? '',
        license: json?['license'] as String? ?? '',
      );
}

/// 나의 제주술 · 색으로 찾기 — 제주의 빛 하나. [drinks] 는 LocalDrink 의 name(앞이 으뜸), 사진은 assets/mine/[id].jpg.
/// 짝은 지금 예시입니다.
class LocalColor {
  final String id;
  final String no;
  final String name;
  final String en;
  final String hex; // "#A3202C"
  final String place;
  final String line;
  final List<String> notes;
  final List<String> drinks;
  final List<String> food;
  final List<int> months;
  final PhotoCredit credit;

  const LocalColor({
    required this.id,
    this.no = '',
    required this.name,
    this.en = '',
    required this.hex,
    this.place = '',
    this.line = '',
    this.notes = const [],
    this.drinks = const [],
    this.food = const [],
    this.months = const [],
    this.credit = const PhotoCredit(),
  });

  factory LocalColor.fromJson(Map<String, dynamic> json) => LocalColor(
        id: json['id'] as String,
        no: json['no'] as String? ?? '',
        name: json['name'] as String,
        en: json['en'] as String? ?? '',
        hex: json['hex'] as String,
        place: json['place'] as String? ?? '',
        line: json['line'] as String? ?? '',
        notes: _strings(json['notes']),
        drinks: _strings(json['drinks']),
        food: _strings(json['food']),
        months: json['months'] == null ? const [] : (json['months'] as List).cast<int>(),
        credit: PhotoCredit.fromJson(json['credit'] as Map<String, dynamic>?),
      );
}

/// 나의 제주술 · 전통주로 찾기 — 술 이름([drink], LocalDrink 의 name)마다 역사 한 줄.
class LocalHeritage {
  final String drink;
  final String history;

  const LocalHeritage({required this.drink, required this.history});

  factory LocalHeritage.fromJson(Map<String, dynamic> json) =>
      LocalHeritage(drink: json['drink'] as String, history: json['history'] as String? ?? '');
}

/// 06 즐기기 · 축제 · 행사. [dummy] 면 예시, 아니면 [sourceUrl] 에서 확인한 실제 행사.
/// [image] 는 웹의 사진 주소(/enjoy/x.jpg) — 앱은 [enjoyAsset] 으로 assets/enjoy/ 의 같은 파일을 씁니다.
class EnjoyFestival {
  final String id;
  final String name;
  final String when;
  final String place;
  final String region;
  final String summary;
  final List<String> programs;
  final String source;
  final String sourceUrl;
  final String status;
  final String image;
  final PhotoCredit? credit;
  final bool dummy;

  const EnjoyFestival({
    required this.id,
    required this.name,
    this.when = '',
    this.place = '',
    this.region = '',
    this.summary = '',
    this.programs = const [],
    this.source = '',
    this.sourceUrl = '',
    this.status = '',
    this.image = '',
    this.credit,
    this.dummy = true,
  });

  factory EnjoyFestival.fromJson(Map<String, dynamic> json) => EnjoyFestival(
        id: json['id'] as String,
        name: json['name'] as String,
        when: json['when'] as String? ?? '',
        place: json['place'] as String? ?? '',
        region: json['region'] as String? ?? '',
        summary: json['summary'] as String? ?? '',
        programs: _strings(json['programs']),
        source: json['source'] as String? ?? '',
        sourceUrl: json['source_url'] as String? ?? '',
        status: json['status'] as String? ?? '',
        image: json['image'] as String? ?? '',
        credit: json['credit'] == null ? null : PhotoCredit.fromJson(json['credit'] as Map<String, dynamic>),
        dummy: json['dummy'] as bool? ?? true,
      );
}

/// 06 즐기기 · 제주 전통주 프로모션을 하는 곳(지금은 예시). [area] 는 제주시 · 서귀포시, [region] 은 지도의 지역 이름.
class EnjoyPromotion {
  final String id;
  final String name;
  final String kind;
  final String region;
  final String area;
  final String town;
  final double lat;
  final double lng;
  final String offer;
  final String period;
  final String hours; // 영업 시간 — 자세히 칸에서만
  final String closed; // 쉬는 날
  final String detail; // 자세히 칸의 설명 문단
  final List<String> drinks;
  final String image; // 비면 화면이 "이미지 준비중"
  final PhotoCredit? credit;
  final bool dummy;

  const EnjoyPromotion({
    required this.id,
    required this.name,
    this.kind = '',
    this.region = '',
    this.area = '',
    this.town = '',
    required this.lat,
    required this.lng,
    this.offer = '',
    this.period = '',
    this.hours = '',
    this.closed = '',
    this.detail = '',
    this.drinks = const [],
    this.image = '',
    this.credit,
    this.dummy = true,
  });

  factory EnjoyPromotion.fromJson(Map<String, dynamic> json) => EnjoyPromotion(
        id: json['id'] as String,
        name: json['name'] as String,
        kind: json['kind'] as String? ?? '',
        region: json['region'] as String? ?? '',
        area: json['area'] as String? ?? '',
        town: json['town'] as String? ?? '',
        lat: (json['lat'] as num).toDouble(),
        lng: (json['lng'] as num).toDouble(),
        offer: json['offer'] as String? ?? '',
        period: json['period'] as String? ?? '',
        hours: json['hours'] as String? ?? '',
        closed: json['closed'] as String? ?? '',
        detail: json['detail'] as String? ?? '',
        drinks: _strings(json['drinks']),
        image: json['image'] as String? ?? '',
        credit: json['credit'] == null ? null : PhotoCredit.fromJson(json['credit'] as Map<String, dynamic>),
        dummy: json['dummy'] as bool? ?? true,
      );
}

/// 06 즐기기 · 온라인 — 제주 술을 사거나 찾아보는 곳. [url] 이 비면 아직 잇지 않은 예시.
class EnjoyOnline {
  final String id;
  final String name;
  final String kind;
  final String url;
  final String note;
  final List<String> drinks;
  final bool dummy;

  const EnjoyOnline({required this.id, required this.name, this.kind = '', this.url = '', this.note = '', this.drinks = const [], this.dummy = true});

  factory EnjoyOnline.fromJson(Map<String, dynamic> json) => EnjoyOnline(
        id: json['id'] as String,
        name: json['name'] as String,
        kind: json['kind'] as String? ?? '',
        url: json['url'] as String? ?? '',
        note: json['note'] as String? ?? '',
        drinks: _strings(json['drinks']),
        dummy: json['dummy'] as bool? ?? true,
      );
}

/// 06 즐기기 한 벌. 실제 행사 하나 말고는 예시라 화면은 [notice] 를 늘 보여 줍니다.
class EnjoyGuide {
  final String notice;
  final List<EnjoyFestival> festivals;
  final List<EnjoyPromotion> promotions;
  final List<EnjoyOnline> online;

  const EnjoyGuide({this.notice = '', this.festivals = const [], this.promotions = const [], this.online = const []});

  bool get isEmpty => festivals.isEmpty && promotions.isEmpty && online.isEmpty;

  factory EnjoyGuide.fromJson(Map<String, dynamic>? json) => json == null
      ? const EnjoyGuide()
      : EnjoyGuide(
          notice: json['notice'] as String? ?? '',
          festivals: _list(json['festivals'], EnjoyFestival.fromJson),
          promotions: _list(json['promotions'], EnjoyPromotion.fromJson),
          online: _list(json['online'], EnjoyOnline.fromJson),
        );
}

/// 웹 사진 주소(/enjoy/x.jpg)를 앱 자산 경로(assets/enjoy/x.jpg)로.
String enjoyAsset(String image) => 'assets${image.startsWith('/') ? image : '/$image'}';

/// 제주 술 · 특산품 도감 한 벌. products 는 [month] 에 제철인 것이 앞에 옵니다.
class LocalGuide {
  final int month;
  final String notice; // 화면에 반드시 보여 줍니다.
  final LocalCompany company;
  final List<LocalFlower> flowers;
  final List<LocalDrink> drinks;
  final List<SoolGroup> soolGroups; // 찾기 메뉴(제주 막걸리 … 제주 기타)
  final List<LocalProduct> products;
  final List<LocalShop> shops;
  final List<Brewery> breweries;
  final List<LocalRestaurant> restaurants;
  final String pairingNotice; // 짝이 예시라는 안내. 짝 맞추기 화면에 늘 보여 줍니다
  final List<LocalPairing> pairings;
  final String mineNotice; // 나의 제주술의 색 · 술 짝이 예시라는 안내
  final List<LocalColor> colors;
  final List<LocalHeritage> heritage;
  final EnjoyGuide enjoy;

  const LocalGuide({
    required this.month,
    required this.notice,
    required this.company,
    required this.flowers,
    required this.drinks,
    this.soolGroups = const [],
    required this.products,
    this.shops = const [],
    required this.breweries,
    this.restaurants = const [],
    this.pairingNotice = '',
    this.pairings = const [],
    this.mineNotice = '',
    this.colors = const [],
    this.heritage = const [],
    this.enjoy = const EnjoyGuide(),
  });

  factory LocalGuide.fromJson(Map<String, dynamic> json) => LocalGuide(
        month: json['month'] as int,
        notice: json['notice'] as String,
        company: LocalCompany.fromJson(json['company'] as Map<String, dynamic>),
        flowers: _list(json['flowers'], LocalFlower.fromJson),
        drinks: _list(json['drinks'], LocalDrink.fromJson),
        soolGroups: _list(json['sool_groups'], SoolGroup.fromJson),
        products: _list(json['products'], LocalProduct.fromJson),
        shops: _list(json['shops'], LocalShop.fromJson),
        breweries: _list(json['breweries'], Brewery.fromJson),
        restaurants: _list(json['restaurants'], LocalRestaurant.fromJson),
        pairingNotice: json['pairing_notice'] as String? ?? '',
        pairings: _list(json['pairings'], LocalPairing.fromJson),
        mineNotice: json['mine_notice'] as String? ?? '',
        colors: _list(json['colors'], LocalColor.fromJson),
        heritage: _list(json['heritage'], LocalHeritage.fromJson),
        enjoy: EnjoyGuide.fromJson(json['enjoy'] as Map<String, dynamic>?),
      );
}
