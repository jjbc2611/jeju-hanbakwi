// 01 나의 제주술 · 색으로 찾기 — 한지 카드에 색고리와 계절 탭, 먹색 카드에 고른 빛의 술 · 음식, 아래 띠에 "오늘의 나의 제주술"(웹의 ColorWay).
// 고리 · 계절 계산은 dogam_mine.dart(순수 함수), 빛과 술의 짝은 서버(guide.colors)에서 옵니다. 짝은 지금 예시입니다.

import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam_mine.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'dogam_nav.dart';
import 'dogam_parts.dart';

/// 색으로 찾기의 본문. 안내는 MineScreen 이 한 번만 보여 줍니다.
List<Widget> colorWayBody(BuildContext context, MineController c, LocalGuide g) {
  final picked = c.pickedColor;
  if (picked == null) {
    return const [Gutter(top: 16, child: Text('소개할 빛을 준비하고 있어요.', style: TextStyle(color: AppColors.muted)))];
  }
  final drinks = drinksOfColor(picked, g.drinks);
  final best = drinks.isEmpty ? null : drinks.first;
  return [
    Gutter(top: 4, child: _RingCard(c: c)),
    Gutter(top: 16, child: _ResultCard(guide: g, picked: picked, drinks: drinks)),
    if (best != null) Gutter(top: 16, child: _TodayStrip(picked: picked, best: best)),
  ];
}

// 한지 카드(좁은 화면이라 결과 카드 위에 놓습니다): 제목 · 계절 탭 · 고리.
class _RingCard extends StatelessWidget {
  const _RingCard({required this.c});
  final MineController c;

  @override
  Widget build(BuildContext context) {
    final colors = c.colors;
    final picked = c.pickedColor!;
    final nowSeason = seasonOfMonth(c.data?.month ?? 0);
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldFaint),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('제주의 빛 여덟 가지', style: serifStyle(fontSize: 18, color: DogamColors.meok)),
          const SizedBox(height: 10),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              for (final s in seasons)
                _SeasonChip(
                  label: s.id.isNotEmpty && s.id == nowSeason ? '${s.label} · 지금' : s.label,
                  now: s.id.isNotEmpty && s.id == nowSeason,
                  selected: c.season == s.id,
                  onTap: () => c.setSeason(s.id),
                ),
            ],
          ),
          const SizedBox(height: 18),
          Center(
            child: ColorRing(
              colors: colors,
              pickId: picked.id,
              onPick: c.pickColor,
              focusIds: colorIdsInSeason(colors, c.season),
              size: 264,
            ),
          ),
          const SizedBox(height: 14),
          const Text('빛 조각을 눌러 보세요 · 고른 계절의 빛이 또렷하게 보여요',
              textAlign: TextAlign.center, style: TextStyle(fontSize: 12, color: AppColors.muted)),
        ],
      ),
    );
  }
}

class _SeasonChip extends StatelessWidget {
  const _SeasonChip({required this.label, required this.now, required this.selected, required this.onTap});
  final String label;
  final bool now;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      selected: selected,
      child: Material(
        color: selected ? DogamColors.meok : AppColors.surface,
        shape: StadiumBorder(side: BorderSide(color: selected ? DogamColors.meok : DogamColors.gold.withValues(alpha: 0.5))),
        child: InkWell(
          customBorder: const StadiumBorder(),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (now) ...[
                  Container(width: 6, height: 6, decoration: const BoxDecoration(color: DogamColors.gold, shape: BoxShape.circle)),
                  const SizedBox(width: 5),
                ],
                Text(label,
                    style: TextStyle(
                        fontSize: 12,
                        fontWeight: selected ? FontWeight.w700 : FontWeight.normal,
                        color: selected ? DogamColors.goldLight : DogamColors.meok)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 동그란 사진. 사진을 못 불러와도 빛의 색으로 채워 화면이 죽지 않게 합니다.
class _ColorPhoto extends StatelessWidget {
  const _ColorPhoto({required this.color, required this.size, this.ring = false});
  final LocalColor color;
  final double size;
  final bool ring;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: hexColor(color.hex),
        shape: BoxShape.circle,
        border: ring ? Border.all(color: DogamColors.goldLight, width: 2) : null,
      ),
      child: ClipOval(
        child: Image.asset(
          colorPhoto(color.id),
          fit: BoxFit.cover,
          excludeFromSemantics: true,
          errorBuilder: (_, __, ___) => const SizedBox.shrink(),
        ),
      ),
    );
  }
}

/// 제주의 빛 여덟 가지 고리. 고른 조각만 밖으로 살짝 내밀고, 가운데에 그 빛의 사진이 들어옵니다.
/// [onPick] 이 없으면 보여 주기만 합니다(홈 무대의 미리보기).
class ColorRing extends StatelessWidget {
  const ColorRing({super.key, required this.colors, required this.pickId, this.onPick, this.focusIds, this.size = 240});
  final List<LocalColor> colors;
  final String pickId;
  final ValueChanged<String>? onPick;

  /// 이 빛들만 또렷하게(계절 탭). 비우면 모두.
  final List<String>? focusIds;
  final double size;

  @override
  Widget build(BuildContext context) {
    if (colors.isEmpty) return SizedBox(width: size, height: size);
    var pickIndex = colors.indexWhere((c) => c.id == pickId);
    if (pickIndex < 0) pickIndex = 0;
    final picked = colors[pickIndex];
    final scale = size / ringSize;
    return Semantics(
      label: '제주의 빛 여덟 가지, 고른 빛 ${picked.name}',
      child: SizedBox(
        width: size,
        height: size,
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTapUp: onPick == null
              ? null
              : (d) {
                  final i = ringIndexAt(
                      colors.length, d.localPosition.dx / scale - ringSize / 2, d.localPosition.dy / scale - ringSize / 2);
                  if (i >= 0) onPick!(colors[i].id);
                },
          child: Stack(
            alignment: Alignment.center,
            children: [
              CustomPaint(
                size: Size(size, size),
                painter: _RingPainter(colors: colors, pickIndex: pickIndex, focusIds: focusIds ?? const []),
              ),
              // 가운데 사진 원(반지름 68)
              _ColorPhoto(color: picked, size: 136 * scale),
            ],
          ),
        ),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  _RingPainter({required this.colors, required this.pickIndex, required this.focusIds});
  final List<LocalColor> colors;
  final int pickIndex;
  final List<String> focusIds;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / ringSize);
    const center = Offset(ringSize / 2, ringSize / 2);
    final pieces = ringPieces(colors.length, pickIndex);
    for (var i = 0; i < pieces.length; i++) {
      final p = pieces[i];
      final on = i == pickIndex;
      final dim = focusIds.isNotEmpty && !focusIds.contains(colors[i].id);
      final o = center + Offset(p.dx, p.dy);
      final start = p.startDeg * math.pi / 180;
      final sweep = p.sweepDeg * math.pi / 180;
      final path = Path()
        ..arcTo(Rect.fromCircle(center: o, radius: p.outer), start, sweep, true)
        ..arcTo(Rect.fromCircle(center: o, radius: p.inner), start + sweep, -sweep, false)
        ..close();
      canvas.drawPath(path, Paint()..color = hexColor(colors[i].hex).withValues(alpha: on ? 1 : (dim ? 0.25 : 0.72)));
    }
    // 사진 둘레의 가는 금빛 선
    canvas.drawCircle(
      center,
      74,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 0.8
        ..color = DogamColors.goldLight.withValues(alpha: 0.75),
    );
  }

  @override
  bool shouldRepaint(_RingPainter old) => old.pickIndex != pickIndex || old.colors != colors || old.focusIds != focusIds;
}

// 먹색 결과 카드: 고른 빛 · 으뜸의 한 잔 · 곁들임 · 사러 가기.
class _ResultCard extends StatelessWidget {
  const _ResultCard({required this.guide, required this.picked, required this.drinks});
  final LocalGuide guide;
  final LocalColor picked;
  final List<LocalDrink> drinks;

  @override
  Widget build(BuildContext context) {
    final best = drinks.isEmpty ? null : drinks.first;
    final hanji = DogamColors.hanji;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(color: DogamColors.meok, borderRadius: BorderRadius.circular(AppRadius.card)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('No. ${picked.no} · ${picked.place}',
              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 3, color: DogamColors.goldLight)),
          const SizedBox(height: 14),
          Row(
            children: [
              _ColorPhoto(color: picked, size: 56, ring: true),
              const SizedBox(width: 14),
              Expanded(child: Text(picked.name, style: serifStyle(fontSize: 26, color: hanji))),
            ],
          ),
          const SizedBox(height: 14),
          Text(picked.line, style: serifStyle(fontSize: 16, fontWeight: FontWeight.w600, height: 1.6, color: hanji.withValues(alpha: 0.85))),
          const SizedBox(height: 12),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [for (final n in picked.notes) Tag('#$n', bg: DogamColors.gold.withValues(alpha: 0.2), fg: DogamColors.goldLight)],
          ),
          if (best != null) ...[
            const SizedBox(height: 16),
            Divider(height: 1, color: hanji.withValues(alpha: 0.15)),
            const SizedBox(height: 14),
            const Text('으뜸의 한 잔',
                style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 3, color: DogamColors.goldLight)),
            const SizedBox(height: 8),
            Text.rich(TextSpan(children: [
              TextSpan(text: best.name, style: serifStyle(fontSize: 22, color: hanji)),
              TextSpan(text: '  ${best.kind}', style: TextStyle(fontSize: 13, color: hanji.withValues(alpha: 0.6))),
            ])),
            const SizedBox(height: 6),
            Text(best.taste, style: TextStyle(fontSize: 14, height: 1.6, color: hanji.withValues(alpha: 0.7))),
            if (drinks.length > 1) ...[
              const SizedBox(height: 6),
              Text('함께 · ${drinks.skip(1).map((d) => d.name).join(' · ')}',
                  style: TextStyle(fontSize: 12, color: hanji.withValues(alpha: 0.6))),
            ],
          ],
          if (picked.food.isNotEmpty) ...[
            const SizedBox(height: 10),
            Text('곁들임 · ${picked.food.join(' · ')}', style: TextStyle(fontSize: 12, color: hanji.withValues(alpha: 0.6))),
          ],
          const SizedBox(height: 14),
          Wrap(
            spacing: 12,
            runSpacing: 4,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              BuyButton(company: guide.company, name: best?.name ?? '', dark: true),
              TextButton.icon(
                style: TextButton.styleFrom(foregroundColor: DogamColors.goldLight),
                onPressed: () => openDogamPage(context, DogamPageId.table, replace: true),
                icon: const Icon(Icons.arrow_forward, size: 14),
                label: const Text('곁들일 곳 찾기'),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text('사진 · ${picked.credit.author} (${picked.credit.license})',
              style: TextStyle(fontSize: 10, color: hanji.withValues(alpha: 0.45))),
        ],
      ),
    );
  }
}

// 아래 띠 — 오늘의 나의 제주술.
class _TodayStrip extends StatelessWidget {
  const _TodayStrip({required this.picked, required this.best});
  final LocalColor picked;
  final LocalDrink best;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: '오늘의 나의 제주술',
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
        decoration: BoxDecoration(
          color: DogamColors.hanji,
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.goldFaint),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [
                Icon(Icons.auto_awesome, size: 14, color: DogamColors.gold),
                SizedBox(width: 6),
                Text('오늘의 나의 제주술',
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 3, color: DogamColors.gold)),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Container(width: 12, height: 12, decoration: BoxDecoration(color: hexColor(picked.hex), shape: BoxShape.circle)),
                const SizedBox(width: 8),
                Expanded(child: Text('${picked.name} → ${best.name}', style: serifStyle(fontSize: 17, color: DogamColors.meok))),
              ],
            ),
            if (picked.food.isNotEmpty) ...[
              const SizedBox(height: 4),
              Text('곁들임 ${picked.food.first}', style: const TextStyle(fontSize: 13, color: AppColors.muted)),
            ],
          ],
        ),
      ),
    );
  }
}
