// 간단한 그림 지도: 섬 모양을 열두 지역으로 나누고(우도는 작은 섬으로), 그 위에 표시를 올립니다(웹의 JejuMap.tsx).
// 자리 계산은 lib/jeju_map.dart 가 하고, 여기는 그리기만 합니다. 표시는 그림 위에 올린 단추라 누를 수 있습니다.
// [highlight] 를 주면 그 지역만 금빛으로 칠해 "어디에서 나는지 · 어디에 있는지"를 보여 줍니다.

import 'package:flutter/material.dart';

import '../../jeju_map.dart';
import '../../theme.dart';

class MapPoint {
  const MapPoint({required this.id, required this.name, required this.lat, required this.lng});
  final String id;
  final String name;
  final double lat;
  final double lng;
}

enum MapMarker { sul, food }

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
  });

  final List<MapPoint> points;
  final String? selected;
  final bool Function(String id)? dimmed;
  final void Function(String id)? onPick;
  final MapMarker marker;
  final List<String>? highlight;
  final String label;

  // 표시 사이의 가장 가까운 거리(그림 지도 단위, 가로 1000 기준).
  static const _gap = 56.0;

  @override
  Widget build(BuildContext context) {
    final spots = spreadPoints([for (final p in points) project(p.lng, p.lat)], _gap);
    return Semantics(
      label: label,
      child: Container(
        decoration: BoxDecoration(
          color: DogamColors.bada.withValues(alpha: 0.10),
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.goldLine),
        ),
        clipBehavior: Clip.antiAlias,
        child: AspectRatio(
          aspectRatio: mapWidth / mapHeight,
          child: LayoutBuilder(
            builder: (context, box) {
              final scale = box.maxWidth / mapWidth;
              final peak = projectPair(hallasan) * scale;
              return Stack(
                clipBehavior: Clip.none,
                children: [
                  Positioned.fill(
                    child: CustomPaint(painter: _IslandPainter(highlight: highlight, showNames: box.maxWidth >= 360)),
                  ),
                  Positioned(
                    left: peak.dx - 12,
                    top: peak.dy - 12,
                    child: const Icon(Icons.terrain, size: 24, color: DogamColors.gold),
                  ),
                  for (var i = 0; i < points.length; i++) _marker(points[i], spots[i] * scale),
                ],
              );
            },
          ),
        ),
      ),
    );
  }

  Widget _marker(MapPoint p, Offset at) {
    final here = p.id == selected;
    final size = here ? 44.0 : 34.0;
    final faded = dimmed?.call(p.id) ?? false;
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
              child: Container(
                width: size,
                height: size,
                decoration: BoxDecoration(
                  color: marker == MapMarker.sul ? DogamColors.meok : DogamColors.dongbaek,
                  shape: BoxShape.circle,
                  border: Border.all(color: Colors.white, width: 2),
                  boxShadow: [
                    if (here) BoxShadow(color: DogamColors.gold.withValues(alpha: 0.5), spreadRadius: 4),
                    const BoxShadow(color: Color(0x33000000), blurRadius: 4, offset: Offset(0, 2)),
                  ],
                ),
                child: Icon(
                  marker == MapMarker.sul ? Icons.liquor : Icons.restaurant,
                  size: size * 0.5,
                  color: marker == MapMarker.sul ? DogamColors.gold : Colors.white,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// 섬 · 지역 · 경계 · 우도 · 지역 이름을 그립니다. 그림 단위(가로 1000)로 그린 뒤 화면 폭에 맞게 줄입니다.
class _IslandPainter extends CustomPainter {
  _IslandPainter({required this.highlight, required this.showNames});
  final List<String>? highlight;
  final bool showNames;

  static final Path _island = _smoothClosed([for (final p in coast) projectPair(p)]);
  static final List<Path> _regions = [for (var i = 0; i < regions.length; i++) _polygon(regionPolygon(i))];
  static final List<Path> _edges = [for (var i = 0; i < regions.length; i++) _polyline(edgePoints(i))];

  // 두 시를 옅게 나눠 칠하는 빛. 이웃한 지역끼리 구별되게 번갈아 씁니다.
  static final Map<String, List<Color>> _cityFills = {
    '제주시': [DogamColors.hanji, Color.alphaBlend(DogamColors.gold.withValues(alpha: 0.15), DogamColors.hanji)],
    '서귀포시': [
      Color.alphaBlend(DogamColors.yuchae.withValues(alpha: 0.20), DogamColors.hanji),
      Color.alphaBlend(DogamColors.yuchae.withValues(alpha: 0.30), DogamColors.hanji),
    ],
  };

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / mapWidth;
    canvas.save();
    canvas.scale(s);
    final lit = (highlight ?? const []).toSet();
    final litFill = Color.alphaBlend(DogamColors.gold.withValues(alpha: 0.45), DogamColors.hanji);

    canvas.drawPath(_island, Paint()..color = DogamColors.hanji);
    canvas.save();
    canvas.clipPath(_island);
    for (var i = 0; i < regions.length; i++) {
      final r = regions[i];
      final color = highlight != null
          ? (lit.contains(r.name) ? litFill : DogamColors.hanji)
          : _cityFills[r.city]![i % 2];
      canvas.drawPath(_regions[i], Paint()..color = color);
    }
    // 지역 경계: 두 시 사이는 금빛 진한 선, 읍 · 면 사이는 옅은 선
    for (var i = 0; i < regions.length; i++) {
      final city = isCityEdge(i);
      canvas.drawPath(
        _edges[i],
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = city ? 2.5 : 1.2
          ..color = city ? DogamColors.gold : DogamColors.gold.withValues(alpha: 0.5),
      );
    }
    canvas.restore();
    canvas.drawPath(
      _island,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..color = DogamColors.gold,
    );

    // 우도
    final udo = projectPair(udoAt);
    canvas.drawCircle(udo, udoRadius, Paint()..color = lit.contains(udoName) ? litFill : DogamColors.hanji);
    canvas.drawCircle(
      udo,
      udoRadius,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = DogamColors.gold,
    );

    // 지역 이름 — 좁은 화면에서는 글자가 너무 작아져 숨깁니다(색으로만 나눠 보입니다)
    if (showNames) {
      for (final r in regions) {
        final on = highlight == null || lit.contains(r.name);
        _text(canvas, r.name, projectPair(r.label), 20,
            DogamColors.meok.withValues(alpha: on ? 0.7 : 0.3), highlight != null && on);
      }
      _text(canvas, udoName, udo - const Offset(0, udoRadius + 16), 18, DogamColors.meok.withValues(alpha: 0.6), false);
      _text(canvas, '한라산', projectPair(hallasan) + const Offset(0, 40), 19, DogamColors.gold, false);
    }
    canvas.restore();
  }

  void _text(Canvas canvas, String text, Offset center, double size, Color color, bool bold) {
    final tp = TextPainter(
      text: TextSpan(
        text: text,
        style: TextStyle(fontSize: size, color: color, fontWeight: bold ? FontWeight.w700 : FontWeight.normal),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, center - Offset(tp.width / 2, tp.height / 2));
  }

  @override
  bool shouldRepaint(_IslandPainter old) =>
      old.showNames != showNames || (old.highlight?.join('|') ?? '') != (highlight?.join('|') ?? '') ||
      (old.highlight == null) != (highlight == null);

  /// 점들을 부드러운 닫힌 곡선(섬)으로. 이웃한 두 점의 가운데를 지나고, 점 자체는 휘는 기준(조절점)으로 씁니다.
  static Path _smoothClosed(List<Offset> pts) {
    Offset mid(Offset a, Offset b) => (a + b) / 2;
    final start = mid(pts.last, pts.first);
    final path = Path()..moveTo(start.dx, start.dy);
    for (var i = 0; i < pts.length; i++) {
      final m = mid(pts[i], pts[(i + 1) % pts.length]);
      path.quadraticBezierTo(pts[i].dx, pts[i].dy, m.dx, m.dy);
    }
    return path..close();
  }

  static Path _polygon(List<Offset> pts) => Path()..addPolygon(pts, true);
  static Path _polyline(List<Offset> pts) => Path()..addPolygon(pts, false);
}
