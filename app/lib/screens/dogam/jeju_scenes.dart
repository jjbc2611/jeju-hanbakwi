// 도감의 장식 그림. 사진이 아니라 직접 그린 그림이라 저작권 걱정이 없습니다(웹의 JejuScenes.tsx 를 줄여 옮김).
// - LatticePainter: 먹색 바탕 위에 아주 옅게 까는 금빛 창살 무늬(한옥 문살)
// - JejuLandscape: 첫 화면 아래의 섬 풍경 — 달 · 한라산(백록담) · 오름 · 성산일출봉 · 바다

import 'package:flutter/material.dart';

import '../../theme.dart';

/// 28 간격의 가는 금빛 격자. [opacity] 로 옅기를 정합니다.
class LatticePainter extends CustomPainter {
  const LatticePainter({this.opacity = 0.07});
  final double opacity;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = DogamColors.gold.withValues(alpha: opacity)
      ..strokeWidth = 1;
    for (double x = 0; x < size.width; x += 28) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), paint);
    }
    for (double y = 0; y < size.height; y += 28) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), paint);
    }
  }

  @override
  bool shouldRepaint(LatticePainter old) => old.opacity != opacity;
}

/// 첫 화면 아래에 낮게 까는 섬 풍경(가로 3 : 세로 1). 먼 것일수록 옅게 그려 수묵화처럼 보이게 합니다.
class JejuLandscape extends StatelessWidget {
  const JejuLandscape({super.key});

  @override
  Widget build(BuildContext context) {
    return const ExcludeSemantics(
      child: AspectRatio(aspectRatio: 3, child: CustomPaint(painter: _LandscapePainter())),
    );
  }
}

class _LandscapePainter extends CustomPainter {
  const _LandscapePainter();

  @override
  void paint(Canvas canvas, Size size) {
    // 1200 × 400 그림 단위로 그린 뒤 화면 폭에 맞게 줄입니다.
    final s = size.width / 1200;
    canvas.scale(s, size.height / 400);
    final gold = DogamColors.gold;
    final hanji = DogamColors.hanji;

    // 달과 달무리
    canvas.drawCircle(const Offset(900, 110), 110, Paint()..color = gold.withValues(alpha: 0.08));
    canvas.drawCircle(const Offset(900, 110), 30, Paint()..color = gold.withValues(alpha: 0.55));

    // 한라산 — 완만하게 퍼진 방패 모양. 꼭대기(백록담)는 평평하고 눈이 남아 있습니다
    final halla = Path()
      ..moveTo(-20, 400)
      ..lineTo(-20, 330)
      ..cubicTo(120, 318, 260, 284, 400, 238)
      ..cubicTo(470, 215, 520, 190, 560, 178)
      ..quadraticBezierTo(580, 170, 600, 170)
      ..lineTo(640, 170)
      ..quadraticBezierTo(660, 170, 680, 178)
      ..cubicTo(720, 190, 780, 215, 850, 238)
      ..cubicTo(980, 280, 1100, 310, 1220, 324)
      ..lineTo(1220, 400)
      ..close();
    canvas.drawPath(halla, Paint()..color = hanji.withValues(alpha: 0.10));
    canvas.drawPath(
      halla,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = gold.withValues(alpha: 0.55),
    );
    final snow = Path()
      ..moveTo(556, 180)
      ..quadraticBezierTo(600, 170, 690, 182)
      ..quadraticBezierTo(640, 194, 556, 180)
      ..close();
    canvas.drawPath(snow, Paint()..color = hanji.withValues(alpha: 0.4));

    // 오름 — 섬 곳곳에 솟은 작은 화산
    final oreum = Paint()..color = Color.alphaBlend(gold.withValues(alpha: 0.18), DogamColors.meok);
    final oreumLine = Paint()
      ..style = PaintingStyle.stroke
      ..color = gold.withValues(alpha: 0.35);
    for (final (x0, peak, x1) in [(40.0, 296.0, 300.0), (250.0, 324.0, 430.0), (700.0, 308.0, 950.0), (880.0, 336.0, 1016.0)]) {
      final p = Path()
        ..moveTo(x0, 380)
        ..quadraticBezierTo((x0 + x1) / 2, peak - 70, x1, 380)
        ..close();
      canvas.drawPath(p, oreum);
      canvas.drawPath(p, oreumLine);
    }

    // 성산일출봉 — 바다에서 솟은 왕관 모양 봉우리
    final seongsan = Path()..moveTo(1018, 380);
    const crown = [
      (1034.0, 342.0), (1044.0, 328.0), (1052.0, 332.0), (1060.0, 318.0), (1070.0, 324.0), (1080.0, 312.0),
      (1092.0, 320.0), (1102.0, 310.0), (1112.0, 320.0), (1122.0, 314.0), (1130.0, 326.0), (1140.0, 324.0),
      (1150.0, 340.0), (1170.0, 380.0),
    ];
    for (final (x, y) in crown) {
      seongsan.lineTo(x, y);
    }
    seongsan.close();
    canvas.drawPath(seongsan, oreum);
    canvas.drawPath(seongsan, oreumLine..color = gold.withValues(alpha: 0.6));

    // 바다와 물결
    canvas.drawRect(const Rect.fromLTWH(0, 372, 1200, 28), Paint()..color = DogamColors.bada.withValues(alpha: 0.8));
    final wave = Paint()
      ..style = PaintingStyle.stroke
      ..color = gold.withValues(alpha: 0.5);
    for (final y in [378.0, 390.0]) {
      final w = Path()..moveTo(0, y);
      for (double x = 0; x < 1200; x += 30) {
        w.quadraticBezierTo(x + 7.5, y - 4, x + 15, y);
        w.quadraticBezierTo(x + 22.5, y + 4, x + 30, y);
      }
      canvas.drawPath(w, wave);
    }
  }

  @override
  bool shouldRepaint(_LandscapePainter old) => false;
}
