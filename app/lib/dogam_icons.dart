// 술 · 양조장 · 특산품 · 다루는 곳의 그림과 색. 서버가 준 이름(icon, kind)으로 고릅니다(웹의 lib/localIcons.ts 와 같은 짝).
// 모르는 이름이 와도 기본 그림을 돌려주므로, 서버 자료에 술을 더해도 앱은 고치지 않아도 됩니다.
// 웹은 lucide 그림을, 앱은 Material 그림을 씁니다. 새 그림이 필요하면 아래 표에 한 줄 더하세요.

import 'package:flutter/material.dart';

import 'theme.dart';

/// [soft] 는 동그란 그림 바탕(옅은 색), [ink] 는 그림 · 글자 색.
class IconTone {
  const IconTone(this.soft, this.ink);
  final Color soft;
  final Color ink;
}

class IconEntry {
  const IconEntry(this.icon, this.label, this.tone);
  final IconData icon;
  final String label; // 그림을 설명하는 짧은 말(화면 읽기용)
  final IconTone tone;
}

final _gold = IconTone(DogamColors.gold.withValues(alpha: 0.15), DogamColors.gold);
final _dongbaek = IconTone(DogamColors.dongbaek.withValues(alpha: 0.10), DogamColors.dongbaek);
final _yuchae = IconTone(DogamColors.yuchae.withValues(alpha: 0.20), DogamColors.meok);
final _memil = IconTone(DogamColors.memil.withValues(alpha: 0.15), DogamColors.memil);
final _bada = IconTone(DogamColors.bada.withValues(alpha: 0.10), DogamColors.bada);
final _meok = IconTone(DogamColors.meok.withValues(alpha: 0.10), DogamColors.meok);

// 술 · 양조장 그림(서버의 icon 값)
final _drinkIcons = <String, IconEntry>{
  'amphora': IconEntry(Icons.liquor, '술 항아리', _gold),
  'still': IconEntry(Icons.local_fire_department, '고소리(소줏고리)의 불', _dongbaek),
  'citrus': IconEntry(Icons.brightness_5, '감귤', _yuchae),
  'bowl': IconEntry(Icons.soup_kitchen, '막걸리 사발', _memil),
  'beer': IconEntry(Icons.sports_bar, '맥주잔', _yuchae),
  'bottle': IconEntry(Icons.local_drink, '술병', _bada),
  'wheat': IconEntry(Icons.grass, '밀 이삭', _yuchae),
  'mountain': IconEntry(Icons.terrain, '한라산', _bada),
  'bird': IconEntry(Icons.flutter_dash, '까치', _meok),
};
final _drinkDefault = IconEntry(Icons.wine_bar, '술잔', _gold);

// 특산품 종류(서버의 kind 값)
final _productIcons = <String, IconEntry>{
  '과일': IconEntry(Icons.brightness_5, '과일', _yuchae),
  '채소': IconEntry(Icons.eco, '채소', _dongbaek),
  '나물': IconEntry(Icons.spa, '나물', _memil),
  '차': IconEntry(Icons.emoji_food_beverage, '차', _gold),
  '수산물': IconEntry(Icons.set_meal, '수산물', _bada),
  '견과': IconEntry(Icons.grain, '견과', _gold),
  '곡물': IconEntry(Icons.grass, '곡물', _yuchae),
  '축산물': IconEntry(Icons.kebab_dining, '축산물', _meok),
  '떡': IconEntry(Icons.cookie, '떡', _memil),
};
final _productDefault = IconEntry(Icons.shopping_basket, '특산품', _gold);

// 특산품을 다루는 곳 · 음식점의 종류(서버의 kind 값)
final _placeIcons = <String, IconEntry>{
  '시장': IconEntry(Icons.storefront, '시장', _gold),
  '음식점 거리': IconEntry(Icons.restaurant, '음식점 거리', _dongbaek),
  '마을 식당': IconEntry(Icons.restaurant, '마을 식당', _dongbaek),
  '가게': IconEntry(Icons.shopping_basket, '가게', _bada),
  '축제': IconEntry(Icons.celebration, '축제', _yuchae),
  '체험': IconEntry(Icons.agriculture, '체험', _memil),
  '구경': IconEntry(Icons.photo_camera, '구경', _meok),
};
final _placeDefault = IconEntry(Icons.storefront, '다루는 곳', _gold);

/// 술 · 양조장의 그림. 모르는 이름이면 술잔.
IconEntry drinkIcon(String name) => _drinkIcons[name] ?? _drinkDefault;

/// 특산품 종류의 그림. 모르는 종류면 장바구니.
IconEntry productIcon(String kind) => _productIcons[kind] ?? _productDefault;

/// 다루는 곳 · 음식점 종류의 그림. 모르는 종류면 가게.
IconEntry placeIcon(String kind) => _placeIcons[kind] ?? _placeDefault;
