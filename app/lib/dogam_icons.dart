// 술 · 양조장 · 특산품 · 다루는 곳의 그림과 색. 서버가 준 이름(icon, kind)으로 고릅니다(웹의 lib/localIcons.ts 와 같은 짝).
// 모르는 이름이 와도 기본 그림을 돌려주므로, 서버 자료에 술을 더해도 앱은 고치지 않아도 됩니다.
// 그림은 웹과 같은 lucide 선을 그림 파일(assets/icons, 1x · 2x · 3x)로 넣어 두고 색만 입혀 씁니다 — 웹과 모양이 같게.
// 새 그림이 필요하면 웹의 lucide 이름으로 그림 파일을 만들어 넣고 아래 표에 한 줄 더하세요.

import 'package:flutter/material.dart';

import 'theme.dart';

/// [soft] 는 동그란 그림 바탕(옅은 색), [ink] 는 그림 · 글자 색.
class IconTone {
  const IconTone(this.soft, this.ink);
  final Color soft;
  final Color ink;
}

/// 그림 파일 하나(assets/icons/[name].png)를 [color] 로 칠해 그립니다. 선만 있는 검은 그림이라 어떤 색이든 입힐 수 있습니다.
class DogamGlyph extends StatelessWidget {
  const DogamGlyph(this.name, {super.key, this.size = 20, this.color});
  final String name; // lucide 그림 이름(amphora · flame …) 또는 sul(호리병)
  final double size;
  final Color? color;

  @override
  Widget build(BuildContext context) => ImageIcon(AssetImage('assets/icons/$name.png'), size: size, color: color);
}

class IconEntry {
  const IconEntry(this.glyph, this.label, this.tone);
  final String glyph; // 그림 파일 이름(웹의 lucide 이름과 같음)
  final String label; // 그림을 설명하는 짧은 말(화면 읽기용)
  final IconTone tone;

  /// 이 그림을 [size] 로, 색은 tone 의 진한 색으로.
  Widget draw(double size) => DogamGlyph(glyph, size: size, color: tone.ink);
}

final _gold = IconTone(DogamColors.gold.withValues(alpha: 0.15), DogamColors.gold);
final _dongbaek = IconTone(DogamColors.dongbaek.withValues(alpha: 0.10), DogamColors.dongbaek);
final _yuchae = IconTone(DogamColors.yuchae.withValues(alpha: 0.20), DogamColors.meok);
final _memil = IconTone(DogamColors.memil.withValues(alpha: 0.15), DogamColors.memil);
final _bada = IconTone(DogamColors.bada.withValues(alpha: 0.10), DogamColors.bada);
final _meok = IconTone(DogamColors.meok.withValues(alpha: 0.10), DogamColors.meok);

// 술 · 양조장 그림(서버의 icon 값)
final _drinkIcons = <String, IconEntry>{
  'amphora': IconEntry('amphora', '술 항아리', _gold),
  'still': IconEntry('flame', '고소리(소줏고리)의 불', _dongbaek),
  'citrus': IconEntry('citrus', '감귤', _yuchae),
  'bowl': IconEntry('soup', '막걸리 사발', _memil),
  'beer': IconEntry('beer', '맥주잔', _yuchae),
  'bottle': IconEntry('milk', '술병', _bada),
  'wheat': IconEntry('wheat', '밀 이삭', _yuchae),
  'mountain': IconEntry('mountain', '한라산', _bada),
  'bird': IconEntry('bird', '까치', _meok),
  'glass': IconEntry('glass-water', '맑은 술잔', _bada),
  'flower': IconEntry('jeju-flower', '제주 꽃', _dongbaek),
  'sparkle': IconEntry('sparkles', '그 밖의 술', _bada),
};
final _drinkDefault = IconEntry('wine', '술잔', _gold);

// 특산품 종류(서버의 kind 값)
final _productIcons = <String, IconEntry>{
  '과일': IconEntry('citrus', '과일', _yuchae),
  '채소': IconEntry('carrot', '채소', _dongbaek),
  '나물': IconEntry('sprout', '나물', _memil),
  '차': IconEntry('leaf', '차', _gold),
  '수산물': IconEntry('fish', '수산물', _bada),
  '견과': IconEntry('nut', '견과', _gold),
  '곡물': IconEntry('wheat', '곡물', _yuchae),
  '축산물': IconEntry('beef', '축산물', _meok),
  '떡': IconEntry('cookie', '떡', _memil),
};
final _productDefault = IconEntry('shopping-basket', '특산품', _gold);

// 특산품을 다루는 곳 · 음식점의 종류(서버의 kind 값)
final _placeIcons = <String, IconEntry>{
  '시장': IconEntry('store', '시장', _gold),
  '음식점 거리': IconEntry('utensils-crossed', '음식점 거리', _dongbaek),
  '마을 식당': IconEntry('utensils-crossed', '마을 식당', _dongbaek),
  '가게': IconEntry('shopping-basket', '가게', _bada),
  '축제': IconEntry('party-popper', '축제', _yuchae),
  '체험': IconEntry('tractor', '체험', _memil),
  '구경': IconEntry('camera', '구경', _meok),
};
final _placeDefault = IconEntry('store', '다루는 곳', _gold);

/// 술 · 양조장의 그림. 모르는 이름이면 술잔.
IconEntry drinkIcon(String name) => _drinkIcons[name] ?? _drinkDefault;

/// 특산품 종류의 그림. 모르는 종류면 장바구니.
IconEntry productIcon(String kind) => _productIcons[kind] ?? _productDefault;

// 짝 맞추기의 음식 그림(서버의 motif 값). 색은 음식 무리로 — 해산물은 바다, 고기는 먹, 떡 · 가벼운 안주는 메밀.
const _foodMotifs = <String, (String, String)>{
  'fish': ('fish', '생선구이'),
  'sashimi': ('fish-symbol', '회'),
  'squid': ('shrimp', '물회'),
  'soup': ('soup', '국'),
  'porridge': ('soup', '죽'),
  'cold-bowl': ('ice-cream-bowl', '물회'),
  'noodle': ('wheat', '국수'),
  'pot': ('cooking-pot', '조림'),
  'board': ('ham', '삶은 고기'),
  'grill': ('beef', '고기구이'),
  'pancake': ('egg-fried', '전'),
  'roll': ('cylinder', '말이떡'),
  'rice-cake': ('cookie', '떡'),
};
final _foodTones = <String, IconTone>{'해산물': _bada, '고기': _meok, '가벼운 안주': _memil};

/// 짝 맞추기 음식의 그림. 모르는 motif 면 수저, 모르는 무리면 금빛.
IconEntry foodIcon(String motif, String group) {
  final found = _foodMotifs[motif] ?? ('utensils-crossed', '음식');
  return IconEntry(found.$1, found.$2, _foodTones[group] ?? _gold);
}

/// 짝 맞추기의 "사러 가기" 그림(도감 안 화면으로 가는 길).
final buyGlyphs = <String, IconEntry>{
  'table': IconEntry('utensils-crossed', '곁들이는 음식점', _dongbaek),
  'market': IconEntry('store', '시장', _gold),
  'brewery': IconEntry('warehouse', '양조장', _gold),
  'drinks': IconEntry('book-open', '술 도감', _bada),
};

/// 다루는 곳 · 음식점 종류의 그림. 모르는 종류면 가게.
IconEntry placeIcon(String kind) => _placeIcons[kind] ?? _placeDefault;
