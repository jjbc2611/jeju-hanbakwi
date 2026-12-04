import 'package:flutter/material.dart';

/// 디자인 토큰(docs/design.md). 이 값 몇 개만 바꾸면 브랜드 색이 통째로 바뀝니다.
class AppColors {
  static const primary = Color(0xFFF26B1D); // 감귤 오렌지: 주요 버튼, 선택된 칩
  static const primaryDark = Color(0xFFD4560F); // 눌림
  static const secondary = Color(0xFF0F766E); // 바다 틸: 태그, 링크
  static const ink = Color(0xFF1F2430); // 본문 글자
  static const muted = Color(0xFF6B7280); // 보조 글자
  static const line = Color(0xFFE7E2DA); // 테두리
  static const sand = Color(0xFFFAF7F2); // 페이지 바탕
  static const surface = Color(0xFFFFFFFF); // 카드 바탕
}

/// 제주 술 · 특산품 도감 화면들만 쓰는 색(docs/design.md 의 도감 토큰, 웹 globals.css 와 같은 값).
/// 한지 바탕 · 먹색 · 금빛 선으로 전통과 세련을 함께 담습니다.
class DogamColors {
  static const hanji = Color(0xFFF4EEE2); // 한지 바탕
  static const meok = Color(0xFF1C1A17); // 먹색: 첫 화면 바탕, 제목
  static const gold = Color(0xFFA8834A); // 금빛 선 · 작은 머리글 · 차례 숫자
  static const goldLight = Color(0xFFC9A468); // 먹색 바탕 위의 밝은 금빛(웹 --color-gold-light)
  static const dongbaek = Color(0xFFA8242C); // 동백 붉은빛
  static const yuchae = Color(0xFFD9A521); // 유채 노란빛
  static const memil = Color(0xFF7D7299); // 막걸리 · 나물 그림의 색(메밀꽃 꽃술은 흰빛으로 따로 칠합니다)
  static const bada = Color(0xFF1F4E6B); // 깊은 바다빛
  static const bam = Color(0xFF6B5130); // 밤빛(짙은 갈색): 그림 지도의 지역 · 섬 이름 — 금빛 선 · 술 그림과 같은 계열
  static const goldLine = Color(0x66A8834A); // 금빛 선(40%): 장 머리 밑줄 · 단추 테
  static const goldFaint = Color(0x4DA8834A); // 옅은 금빛 선(30%): 카드 테 · 구분선
}

/// 명조체(웹의 font-serif). 도감의 장 제목 · 이름 · 지도 지역 이름에 씁니다.
/// 글꼴에 없는 글자는 Pretendard 로 대신 그립니다(자주 쓰는 한글 2,350자만 넣은 글꼴이라).
const serifFamily = 'NotoSerifKR';
const serifFallback = ['Pretendard'];

/// 명조체 글자 모양. 굵기는 600 · 700 만 들어 있어, 그보다 가는 굵기를 주면 600 으로 그려집니다.
TextStyle serifStyle({double? fontSize, FontWeight fontWeight = FontWeight.w700, Color? color, double? letterSpacing, double? height}) =>
    TextStyle(
      fontFamily: serifFamily,
      fontFamilyFallback: serifFallback,
      fontSize: fontSize,
      fontWeight: fontWeight,
      color: color,
      letterSpacing: letterSpacing,
      height: height,
    );

class AppRadius {
  static const double card = 16;
  static const double pill = 999;
}

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(
    seedColor: AppColors.primary,
    brightness: Brightness.light,
  ).copyWith(
    primary: AppColors.primary,
    secondary: AppColors.secondary,
    surface: AppColors.surface,
    onSurface: AppColors.ink,
    outline: AppColors.line,
  );
  const pill = StadiumBorder();
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: AppColors.sand,
    // 글꼴은 앱에 함께 넣은 Pretendard 를 씁니다. (pubspec.yaml 의 fonts)
    fontFamily: 'Pretendard',
    // textTheme 은 따로 주지 않습니다. (기본 글자색은 위 colorScheme 의 onSurface 에서 옵니다)
    // Typography.xxx 를 넣으면 그 안의 Roboto 글꼴이 fontFamily 를 덮어써 한글 너비가 틀어집니다.
    appBarTheme: const AppBarTheme(
      backgroundColor: AppColors.sand,
      foregroundColor: AppColors.ink,
      elevation: 0,
      scrolledUnderElevation: 0,
    ),
    cardTheme: CardThemeData(
      color: AppColors.surface,
      elevation: 0,
      margin: EdgeInsets.zero,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadius.card),
        side: const BorderSide(color: AppColors.line),
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(pill),
        backgroundColor: WidgetStateProperty.resolveWith(
          // 꺼진 단추도 켜진 것처럼 보이면 누를 수 있는 줄 압니다. 웹(disabled:opacity-50)처럼 흐리게.
          (s) => s.contains(WidgetState.disabled)
              ? AppColors.primary.withValues(alpha: 0.5)
              : s.contains(WidgetState.pressed)
                  ? AppColors.primaryDark
                  : AppColors.primary,
        ),
        foregroundColor: const WidgetStatePropertyAll(Colors.white),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 20, vertical: 14)),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(pill),
        side: const WidgetStatePropertyAll(BorderSide(color: AppColors.line)),
        foregroundColor: const WidgetStatePropertyAll(AppColors.ink),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 20, vertical: 14)),
      ),
    ),
    chipTheme: ChipThemeData(
      shape: const StadiumBorder(side: BorderSide(color: AppColors.line)),
      backgroundColor: AppColors.surface,
      selectedColor: AppColors.primary,
      // 칩 글자 스타일에는 글꼴과 크기를 꼭 함께 적습니다.
      // 색만 적으면 칩이 기본 글꼴로 너비를 재서, 웹 실행에서 한글이 잘려 보입니다.
      labelStyle: const TextStyle(fontFamily: 'Pretendard', fontSize: 14, color: AppColors.ink),
      secondaryLabelStyle: const TextStyle(fontFamily: 'Pretendard', fontSize: 14, color: Colors.white),
      checkmarkColor: Colors.white,
      showCheckmark: false,
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: AppColors.surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.line),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.primary, width: 2),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: AppColors.surface,
      indicatorColor: AppColors.primary.withValues(alpha: 0.15),
    ),
  );
}
