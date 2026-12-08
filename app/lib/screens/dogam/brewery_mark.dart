// 양조장 그림 — 둥근 뚜껑의 발효 탱크 · 위 밸브 · 왼쪽의 굽은 관과 계기판 상자 · 앞의 술 받는 꼭지.
// 웹의 BreweryIcon.tsx 와 같은 선(24 칸, 굵기 1.8)을 그대로 그립니다. Material 그림에는 이런 모양이 없어 직접 그립니다.

import 'package:flutter/material.dart';

import '../../dogam_icons.dart';
import '../../theme.dart';

/// 양조장 그림만(바탕 없이). [color] 로 선 색을 정합니다.
class BreweryGlyph extends StatelessWidget {
  const BreweryGlyph({super.key, this.size = 20, this.color = DogamColors.meok});
  final double size;
  final Color color;

  @override
  Widget build(BuildContext context) =>
      SizedBox.square(dimension: size, child: CustomPaint(painter: _BreweryPainter(color)));
}

/// 양조장 동그라미 — 옅은 노란 바탕(흰색 위) · 먹색 양조 설비. 지도 표시 · 목록이 모두 이 색입니다.
class BreweryMark extends StatelessWidget {
  const BreweryMark({super.key, this.size = 44});
  final double size;

  /// 동그라미의 바탕색(웹의 bg-yuchae/20 을 흰색 위에 겹친 값).
  static final soft = Color.alphaBlend(DogamColors.yuchae.withValues(alpha: 0.20), Colors.white);

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: '양조장',
      child: Container(
        width: size,
        height: size,
        alignment: Alignment.center,
        decoration: BoxDecoration(color: soft, shape: BoxShape.circle),
        child: BreweryGlyph(size: size * 0.5),
      ),
    );
  }
}

class _BreweryPainter extends CustomPainter {
  _BreweryPainter(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 24);
    final pen = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.8
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..color = color;
    final p = Path()
      // 탱크와 뚜껑 이음매
      ..moveTo(10.5, 21)
      ..lineTo(10.5, 12)
      ..cubicTo(10.5, 9.8, 12.9, 8.6, 15.75, 8.6)
      ..cubicTo(18.6, 8.6, 21, 9.8, 21, 12)
      ..lineTo(21, 21)
      ..moveTo(10.5, 12.4)
      ..lineTo(21, 12.4)
      // 위 밸브
      ..moveTo(15.75, 8.6)
      ..lineTo(15.75, 6.4)
      ..moveTo(14, 6.4)
      ..lineTo(17.5, 6.4)
      // 굽은 관과 손잡이
      ..moveTo(6, 15)
      ..lineTo(6, 6.2)
      ..cubicTo(6, 5.2, 6.8, 4.4, 7.8, 4.4)
      ..lineTo(10.2, 4.4)
      ..cubicTo(11.2, 4.4, 12, 5.2, 12, 6.2)
      ..lineTo(12, 9.6)
      ..moveTo(3.5, 10.5)
      ..lineTo(6, 10.5)
      // 계기판 상자
      ..addRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(3, 15, 6, 6), const Radius.circular(0.8)))
      ..addOval(Rect.fromCircle(center: const Offset(6, 18), radius: 1))
      // 술 받는 꼭지
      ..moveTo(15.75, 15)
      ..lineTo(15.75, 16.6)
      ..moveTo(14.9, 16.6)
      ..lineTo(16.6, 16.6)
      ..lineTo(16.9, 18.6)
      ..lineTo(14.6, 18.6)
      ..close()
      // 바닥
      ..moveTo(2.5, 21)
      ..lineTo(22, 21);
    canvas.drawPath(p, pen);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_BreweryPainter old) => old.color != color;
}

/// 탐방 · 체험이 되는 양조장 표시 — 먹색 동그라미 안의 금빛 발자국. 양조장 그림 왼쪽 위에 살짝 겹쳐 둡니다(웹의 발자국 배지와 같음).
class FootprintBadge extends StatelessWidget {
  const FootprintBadge({super.key, this.size = 18});
  final double size;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: '탐방 · 체험 가능',
      child: Container(
        width: size,
        height: size,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: DogamColors.meok,
          shape: BoxShape.circle,
          border: Border.all(color: Colors.white, width: 2),
          boxShadow: const [BoxShadow(color: Color(0x33000000), blurRadius: 2, offset: Offset(0, 1))],
        ),
        child: DogamGlyph('footprints', size: size * 0.6, color: DogamColors.goldLight),
      ),
    );
  }
}
