// 간단한 그림 지도(웹의 JejuMap.tsx). 참고 그림(제주 읍 · 면 지도)처럼 섬을 열세 지역으로 나누고, 둘레의 작은 섬까지 그린 뒤 그 위에 표시를 올립니다.
// 색은 도감의 한지 · 금빛 · 물결 바다. 지역끼리 조금씩 띄워 그려, 그 틈으로 섬 바탕(옅은 금빛)이 보이며 읍 · 면 경계선이 됩니다.
// 층 차례: 바다 · 섬 · 지역 · 한라산 → 양조장 표시 → 지역 이름(표시보다 위, 한지빛 테두리) → 고른 양조장 이름표.
// 자리 계산은 lib/jeju_map.dart, 모양 자료는 lib/jeju_map_shapes.dart 에 있고, 여기는 그리기만 합니다.
// [highlight] 를 주면 그 지역만 금빛으로 칠해 "어디에서 나는지 · 어디에 있는지"를 보여 줍니다.

import 'package:flutter/material.dart';

import '../../dogam_enjoy.dart';
import '../../dogam_icons.dart';
import '../../jeju_map.dart';
import '../../jeju_map_shapes.dart';
import '../../theme.dart';
import 'brewery_mark.dart';

/// [icon] 을 주면(술 그림 이름: amphora · still …) 기본 표시 대신 그 술의 그림 · 색을 씁니다.
class MapPoint {
  const MapPoint({required this.id, required this.name, required this.lat, required this.lng, this.icon, this.visit = false, this.kind});
  final String id;
  final String name;
  final double lat;
  final double lng;
  final String? icon;
  final PlaceKind? kind; // 즐기기 지도 — shop 구매처(금빛 상점) · promo 프로모션 음식점(동백빛 수저)
  final bool visit; // 실제 탐방 · 체험이 되는 곳 — 표시 왼쪽 위에 발자국이 겹칩니다
}

/// 기본 표시: 양조 설비(양조장) · 술병 · 수저(음식점). 점마다 icon 이 있으면 그것이 먼저입니다.
enum MapMarker { brewery, sul, food }

class JejuMapView extends StatelessWidget {
  const JejuMapView({
    super.key,
    this.points = const [],
    this.selected,
    this.dimmed,
    this.onPick,
    this.marker = MapMarker.sul,
    this.highlight,
    this.label = '제주 그림 지도',
    this.legend,
    this.compact = false,
  });

  final List<MapPoint> points;
  final String? selected;
  final bool Function(String id)? dimmed;
  final void Function(String id)? onPick;
  final MapMarker marker;
  final List<String>? highlight;
  final String label;
  final Widget? legend; // 지도 오른쪽 아래에 얹는 범례
  final bool compact; // 세로를 줄여 위 · 아래 바다를 잘라 보여 줌(가로는 그대로)

  // compact 일 때 잘라 내는 위 · 아래 바다의 비율(웹 JejuMap 의 30 · 70 / 580 과 같음)
  static const _cropTop = 30 / 580;
  static const _cropBottom = 70 / 580;

  // 표시 사이의 가장 가까운 거리(그림 지도 단위, 가로 830 기준).
  static const _gap = 48.0;

  @override
  Widget build(BuildContext context) {
    final spots = spreadPoints([for (final p in points) project(p.lng, p.lat)], _gap);
    final pickedIndex = points.indexWhere((p) => p.id == selected);
    return Semantics(
      label: label,
      child: Container(
        decoration: BoxDecoration(
          color: Color.alphaBlend(DogamColors.bada.withValues(alpha: 0.10), AppColors.sand),
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.goldLine),
        ),
        clipBehavior: Clip.antiAlias,
        child: AspectRatio(
          aspectRatio: mapWidth / (mapHeight * (compact ? 1 - _cropTop - _cropBottom : 1)),
          child: LayoutBuilder(
            builder: (context, box) {
              final w = box.maxWidth;
              // 폰 폭에서는 지도가 작게 줄어드니 이름 글씨를 지도 단위로 1.3 배 크게(웹과 같은 기준 640)
              final narrow = box.maxWidth < 640;
              // 표시 크기: 폰 28 · 넓은 화면 36, 고른 표시는 44(이름과 겹치는 면적을 줄이려고 조금 작게)
              final small = narrow ? 28.0 : 36.0;
              final fullH = w * mapHeight / mapWidth;
              final inner = Stack(
                clipBehavior: Clip.none,
                children: [
                  Positioned.fill(child: CustomPaint(painter: _IslandPainter(highlight: highlight))),
                  for (var i = 0; i < points.length; i++)
                    if (i != pickedIndex) _marker(points[i], toView(spots[i], w), small, false),
                  // 고른 표시도 이름 층 아래 — 지역 이름이 늘 보이게
                  if (pickedIndex >= 0) _marker(points[pickedIndex], toView(spots[pickedIndex], w), 44, true),
                  Positioned.fill(
                    child: IgnorePointer(child: CustomPaint(painter: _NamesPainter(highlight: highlight, narrow: narrow))),
                  ),
                  if (pickedIndex >= 0) _nameTag(points[pickedIndex].name, toView(spots[pickedIndex], w), 44),
                ],
              );
              return Stack(
                clipBehavior: compact ? Clip.hardEdge : Clip.none,
                children: [
                  Positioned(left: 0, width: w, height: fullH, top: compact ? -fullH * _cropTop : 0, child: inner),
                  if (legend != null) Positioned(right: 10, bottom: 10, child: legend!),
                ],
              );
            },
          ),
        ),
      ),
    );
  }

  /// 표시 하나 — 술 도감 카드의 그림과 같은 색(흰 동그라미 위에 옅은 바탕 + 진한 그림).
  /// 술 그림 이름이 있으면 그 술의 그림 · 색, 없으면 기본 표시(양조장은 옅은 노란 바탕에 먹색 양조 설비, 술병은 금빛, 수저는 동백빛).
  Widget _marker(MapPoint p, Offset at, double size, bool here) {
    final faded = dimmed?.call(p.id) ?? false;
    final String? glyph; // 그림 파일 이름. null 이면 양조 설비 그림
    final IconTone tone;
    if (p.icon == null && marker == MapMarker.brewery) {
      glyph = null;
      tone = IconTone(DogamColors.yuchae.withValues(alpha: 0.20), DogamColors.meok);
    } else if (p.icon != null) {
      final entry = drinkIcon(p.icon!);
      glyph = entry.glyph;
      tone = entry.tone;
    } else if (marker == MapMarker.sul) {
      glyph = 'sul';
      tone = IconTone(DogamColors.gold.withValues(alpha: 0.15), DogamColors.gold);
    } else {
      glyph = 'utensils-crossed';
      tone = IconTone(DogamColors.dongbaek.withValues(alpha: 0.10), DogamColors.dongbaek);
    }
    // 구매처 · 프로모션은 꽉 찬 색 동그라미에 흰 그림 — 지도 위에서 한눈에 구분됩니다
    final solid = switch (p.kind) { PlaceKind.shop => DogamColors.gold, PlaceKind.promo => DogamColors.dongbaek, _ => null };
    return Positioned(
      left: at.dx - size / 2,
      top: at.dy - size / 2,
      child: Opacity(
        opacity: faded ? 0.3 : 1,
        child: Tooltip(
          message: p.name,
          child: Semantics(
            button: true,
            selected: here,
            label: p.name,
            child: GestureDetector(
              onTap: onPick == null ? null : () => onPick!(p.id),
              child: Stack(clipBehavior: Clip.none, children: [
                Container(
                width: size,
                height: size,
                decoration: BoxDecoration(
                  // 옅은 바탕이 지도 위에서 비쳐 보이지 않게 흰 동그라미 위에 겹칩니다
                  color: solid ?? Color.alphaBlend(tone.soft, Colors.white),
                  shape: BoxShape.circle,
                  border: Border.all(color: Colors.white, width: 2),
                  boxShadow: [
                    if (here) BoxShadow(color: DogamColors.gold.withValues(alpha: 0.5), spreadRadius: 4),
                    const BoxShadow(color: Color(0x33000000), blurRadius: 4, offset: Offset(0, 2)),
                  ],
                ),
                alignment: Alignment.center,
                child: solid != null
                    ? Icon(p.kind == PlaceKind.shop ? Icons.storefront_outlined : Icons.restaurant, size: size * 0.52, color: Colors.white)
                    : glyph == null
                    ? BreweryGlyph(size: size * 0.55, color: tone.ink)
                    : DogamGlyph(glyph, size: size * 0.5, color: tone.ink),
                ),
                if (p.visit) Positioned(left: -size * 0.15, top: -size * 0.15, child: const FootprintBadge(size: 16)),
              ]),
            ),
          ),
        ),
      ),
    );
  }

  /// 고른 양조장의 이름표 — 표시 위쪽, 모든 층의 맨 위.
  Widget _nameTag(String name, Offset at, double size) {
    return Positioned(
      left: at.dx,
      top: at.dy - size / 2 - 6,
      child: IgnorePointer(
        child: FractionalTranslation(
          translation: const Offset(-0.5, -1),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
            decoration: BoxDecoration(
              color: DogamColors.meok,
              borderRadius: BorderRadius.circular(AppRadius.pill),
              boxShadow: const [BoxShadow(color: Color(0x22000000), blurRadius: 3, offset: Offset(0, 1))],
            ),
            child: Text(name, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: DogamColors.hanji)),
          ),
        ),
      ),
    );
  }
}

/// 점들을 부드러운 닫힌 곡선으로. 이웃한 두 점의 가운데를 지나고, 점 자체는 휘는 기준(조절점)으로 씁니다(웹의 smoothPath).
Path _smoothClosed(List<Offset> pts) {
  Offset mid(Offset a, Offset b) => (a + b) / 2;
  final start = mid(pts.last, pts.first);
  final path = Path()..moveTo(start.dx, start.dy);
  for (var i = 0; i < pts.length; i++) {
    final m = mid(pts[i], pts[(i + 1) % pts.length]);
    path.quadraticBezierTo(pts[i].dx, pts[i].dy, m.dx, m.dy);
  }
  return path..close();
}

/// 바다 · 섬 · 지역 · 두 시 경계 · 해안선 · 우도 · 작은 섬 · 한라산을 그립니다. 그림 단위(가로 830)로 그린 뒤 화면 폭에 맞게 줄입니다.
class _IslandPainter extends CustomPainter {
  _IslandPainter({required this.highlight});
  final List<String>? highlight;

  static final Path _island = _smoothClosed(islandShape);
  static final Path _udo = _smoothClosed(udoShape);
  static final Path _jejuCity = _smoothClosed(jejuCityShape);
  static final List<Path> _regions = [for (final r in regions) _smoothClosed(regionShapes[r.name]!)];

  // 지역의 덧칠(한지 위에 겹친 빛). 이웃 지역끼리 구별되게 두 빛을 번갈아 씁니다.
  static Color _over(Color c, double a) => Color.alphaBlend(c.withValues(alpha: a), DogamColors.hanji);
  static final Map<String, List<Color>> _cityFills = {
    '제주시': [DogamColors.hanji, _over(DogamColors.gold, 0.15)],
    '서귀포시': [_over(DogamColors.yuchae, 0.20), _over(DogamColors.yuchae, 0.30)],
  };
  static final _litFill = _over(DogamColors.gold, 0.35);
  static final _borderFill = _over(DogamColors.gold, 0.35); // 섬 바탕 = 읍 · 면 경계선의 색

  // 지역 사이 틈을 조금 좁히는 테두리 굵기(지역과 같은 색으로 긋습니다)
  static const _gapFill = 2.2;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / viewWidth;
    canvas.save();
    canvas.scale(s);
    canvas.translate(-viewLeft, -viewTop); // 보이는 창의 왼쪽 위가 화면의 0, 0
    final lit = (highlight ?? const []).toSet();

    // 물결 무늬 — 바다
    final wave = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = DogamColors.bada.withValues(alpha: 0.2);
    for (var y = viewTop + 12; y < viewTop + viewHeight + 24; y += 24) {
      final path = Path()..moveTo(viewLeft, y);
      for (var x = viewLeft; x < viewLeft + viewWidth; x += 60) {
        path.quadraticBezierTo(x + 15, y - 8, x + 30, y);
        path.quadraticBezierTo(x + 45, y + 8, x + 60, y);
      }
      canvas.drawPath(path, wave);
    }

    canvas.drawPath(_island, Paint()..color = _borderFill);
    canvas.save();
    canvas.clipPath(_island);
    for (var i = 0; i < regions.length; i++) {
      final r = regions[i];
      final color = highlight != null ? (isLit(r, lit) ? _litFill : DogamColors.hanji) : _cityFills[r.city]![i % 2];
      canvas.drawPath(_regions[i], Paint()..color = color);
      canvas.drawPath(
        _regions[i],
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = _gapFill
          ..strokeJoin = StrokeJoin.round
          ..color = color,
      );
    }
    // 두 시의 경계: 금빛 실선(제주시 윤곽을 긋되 섬 모양으로 잘라, 해안 쪽은 해안선에 겹칩니다)
    canvas.drawPath(
      _jejuCity,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.5
        ..color = DogamColors.gold,
    );
    canvas.restore();
    final goldLine = Paint()
      ..style = PaintingStyle.stroke
      ..color = DogamColors.gold;
    canvas.drawPath(_island, goldLine..strokeWidth = 3);

    // 우도와 둘레의 작은 섬 — 작은 섬은 속한 지역이 칠해질 때 함께 칠합니다
    canvas.drawPath(_udo, Paint()..color = highlight != null && lit.contains(udoName) ? _litFill : DogamColors.hanji);
    canvas.drawPath(_udo, goldLine..strokeWidth = 2);
    for (final islet in islets) {
      final region = regions.firstWhere((r) => r.name == islet.of);
      final rect = Rect.fromCenter(center: islet.at, width: islet.rx * 2, height: islet.ry * 2);
      canvas.drawOval(rect, Paint()..color = highlight != null && isLit(region, lit) ? _litFill : DogamColors.hanji);
      canvas.drawOval(rect, goldLine..strokeWidth = 1.5);
    }

    _hallasan(canvas);
    canvas.restore();
  }

  /// 섬 한가운데의 한라산. 완만하게 퍼진 화산(순상 화산) 모양에 꼭대기 백록담, 비탈의 능선 두 줄.
  void _hallasan(Canvas canvas) {
    final x = hallasanAt.dx, y = hallasanAt.dy;
    final ridge = Path()
      ..moveTo(x - 72, y + 22)
      ..cubicTo(x - 44, y + 14, x - 30, y - 16, x - 14, y - 19)
      ..quadraticBezierTo(x - 9, y - 21, x - 6, y - 18)
      ..lineTo(x + 6, y - 18)
      ..quadraticBezierTo(x + 9, y - 21, x + 14, y - 19)
      ..cubicTo(x + 30, y - 16, x + 44, y + 14, x + 72, y + 22);
    canvas.drawPath(Path.from(ridge)..close(), Paint()..color = _over(DogamColors.gold, 0.30));
    final slopes = Path()
      ..moveTo(x - 13, y - 20)
      ..quadraticBezierTo(x - 22, y - 4, x - 34, y + 4)
      ..moveTo(x + 13, y - 20)
      ..quadraticBezierTo(x + 18, y - 2, x + 26, y + 8);
    canvas.drawPath(
      slopes,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.3
        ..strokeCap = StrokeCap.round
        ..color = DogamColors.gold.withValues(alpha: 0.6),
    );
    canvas.drawPath(
      ridge,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.4
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round
        ..color = DogamColors.gold,
    );
    // 백록담
    final crater = Rect.fromCenter(center: Offset(x, y - 18), width: 14, height: 4.8);
    canvas.drawOval(crater, Paint()..color = DogamColors.hanji);
    canvas.drawOval(
      crater,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.2
        ..color = DogamColors.gold,
    );
  }

  @override
  bool shouldRepaint(_IslandPainter old) =>
      (old.highlight?.join('|') ?? '\u0000') != (highlight?.join('|') ?? '\u0000');
}

/// 지역 · 섬 · 한라산 이름(명조체). 양조장 표시보다 위 층이라, 한지빛 테두리를 먼저 긋고 그 위에 글자를 칠해 표시 위에서도 읽히게 합니다.
class _NamesPainter extends CustomPainter {
  _NamesPainter({required this.highlight, required this.narrow});
  final List<String>? highlight;
  final bool narrow;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / viewWidth;
    canvas.save();
    canvas.scale(s);
    canvas.translate(-viewLeft, -viewTop); // 보이는 창의 왼쪽 위가 화면의 0, 0
    final lit = (highlight ?? const []).toSet();
    final k = narrow ? 1.3 : 1.0;
    for (final r in regions) {
      final on = highlight == null || isLit(r, lit);
      final color = highlight == null
          ? DogamColors.bam.withValues(alpha: 0.9)
          : on
              ? DogamColors.meok
              : DogamColors.bam.withValues(alpha: 0.45);
      _text(canvas, r.title, r.label, r.size * k, color, highlight != null && on ? FontWeight.w700 : FontWeight.w600,
          r.size * 0.15);
    }
    _text(canvas, udoName, udoLabel - const Offset(0, 4), (narrow ? 17 : 13), DogamColors.bam.withValues(alpha: 0.8),
        FontWeight.w600, 2);
    for (final islet in islets) {
      _text(canvas, islet.name, islet.label - const Offset(0, 4), narrow ? 15 : 11.5, DogamColors.bam.withValues(alpha: 0.7),
          FontWeight.w600, 1.5,
          alignLeft: !islet.centered);
    }
    _text(canvas, '한라산', hallasanAt + const Offset(0, 37), 16, DogamColors.gold, FontWeight.w700, 5);
    canvas.restore();
  }

  void _text(Canvas canvas, String text, Offset at, double size, Color color, FontWeight weight, double spacing,
      {bool alignLeft = false}) {
    TextPainter painter(Paint? stroke) => TextPainter(
          text: TextSpan(
            text: text,
            // 웹과 같은 명조체(글꼴에 없는 글자는 Pretendard 로)
            style: TextStyle(
              fontFamily: serifFamily,
              fontFamilyFallback: serifFallback,
              fontSize: size,
              fontWeight: weight,
              letterSpacing: spacing,
              color: stroke == null ? color : null,
              foreground: stroke,
            ),
          ),
          textDirection: TextDirection.ltr,
        )..layout();
    final halo = painter(Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3
      ..strokeJoin = StrokeJoin.round
      ..color = DogamColors.hanji);
    final fill = painter(null);
    // 글자 사이 간격이 마지막 글자 뒤에도 붙어, 가운데 맞춤일 때는 그만큼 빼고 잽니다
    final width = fill.width - spacing;
    final origin = alignLeft ? Offset(at.dx, at.dy - fill.height / 2) : at - Offset(width / 2, fill.height / 2);
    halo.paint(canvas, origin);
    fill.paint(canvas, origin);
  }

  @override
  bool shouldRepaint(_NamesPainter old) =>
      old.narrow != narrow || (old.highlight?.join('|') ?? '\u0000') != (highlight?.join('|') ?? '\u0000');
}
