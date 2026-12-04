// 홈의 "나의 제주술" — 위의 목차(네 갈래)를 누르면 아래 먹색 무대가 그 갈래의 모습으로 바뀝니다(웹의 MineStage).
// 앱은 폭이 좁아 목차 → 무대 순으로 쌓고, 들어가는 길은 무대 전체입니다(어디를 눌러도 그 갈래로).
// 무대의 그림은 서버 자료(색 · 짝 · 전통주)를 그대로 보여 주고, 자료가 비면 그 갈래의 그림 자리는 비웁니다.

import 'package:flutter/material.dart';

import '../../dogam_icons.dart';
import '../../dogam_match.dart';
import '../../dogam_mine.dart';
import '../../dogam_pairing.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'dogam_nav.dart';
import 'dogam_parts.dart';
import 'mine_color_way.dart';

/// 네 갈래의 그림 — 홈 목차와 대문의 "오늘은 ○○" 단추가 함께 씁니다(웹 wayIcons.ts 와 같은 뜻).
const wayIcons = <WayKey, IconData>{
  WayKey.color: Icons.palette_outlined,
  WayKey.taste: Icons.auto_awesome_outlined,
  WayKey.food: Icons.restaurant,
  WayKey.heritage: Icons.history_edu_outlined,
};

class MineStage extends StatefulWidget {
  const MineStage({super.key, required this.guide});
  final LocalGuide guide;

  @override
  State<MineStage> createState() => _MineStageState();
}

class _MineStageState extends State<MineStage> {
  WayKey _way = WayKey.color;

  @override
  Widget build(BuildContext context) {
    final w = wayInfo(_way);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // 목차
        Container(
          decoration: const BoxDecoration(border: Border(top: BorderSide(color: DogamColors.goldFaint))),
          child: Column(
            children: [
              for (final x in ways) _Row(way: x, on: x.key == _way, onTap: () => setState(() => _way = x.key)),
            ],
          ),
        ),
        const SizedBox(height: 16),
        // 먹색 무대 — 무대 전체가 그 갈래로 들어가는 길입니다(작은 단추만 누르게 하지 않으려고).
        Semantics(
          button: true,
          label: '${w.label}(으)로 가기',
          child: Material(
            key: const ValueKey('mine-stage'),
            color: DogamColors.meok,
            borderRadius: BorderRadius.circular(AppRadius.card),
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: () => openMine(context, _way),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(22, 22, 22, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(w.head,
                            style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 3, color: DogamColors.goldLight)),
                        Text(w.mark, style: serifStyle(fontSize: 22, fontWeight: FontWeight.w600, color: DogamColors.goldLight)),
                      ],
                    ),
                    Container(
                      // 웹과 함께 무대 높이를 약 23% 줄였습니다(280 → 216).
                      height: 216,
                      alignment: Alignment.center,
                      child: AnimatedSwitcher(
                        duration: const Duration(milliseconds: 300),
                        child: KeyedSubtree(key: ValueKey(_way), child: _Preview(way: _way, guide: widget.guide)),
                      ),
                    ),
                    Divider(height: 1, color: DogamColors.hanji.withValues(alpha: 0.15)),
                    const SizedBox(height: 16),
                    Text(w.big, style: serifStyle(fontSize: 22, height: 1.4, color: DogamColors.hanji)),
                    const SizedBox(height: 8),
                    Text(w.line, style: serifStyle(fontSize: 14, fontWeight: FontWeight.w600, height: 1.6, color: DogamColors.hanji.withValues(alpha: 0.65))),
                    const SizedBox(height: 16),
                    // 금빛 알약은 "누르면 간다"는 표시일 뿐, 누르기는 무대 전체가 받습니다
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 11),
                      decoration: const ShapeDecoration(color: DogamColors.gold, shape: StadiumBorder()),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(w.label, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                          const SizedBox(width: 8),
                          const Icon(Icons.arrow_forward, size: 16, color: DogamColors.meok),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

// 목차 한 줄: 갈래 그림 · 이름 · (고르면) 질문과 화살표. 큰 로마 숫자 대신 그림 — 고른 줄은 먹색 동그라미에 금빛.
class _Row extends StatelessWidget {
  const _Row({required this.way, required this.on, required this.onTap});
  final Way way;
  final bool on;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      selected: on,
      child: InkWell(
        onTap: onTap,
        child: Container(
          padding: EdgeInsets.fromLTRB(on ? 14 : 4, 14, 4, 14),
          decoration: BoxDecoration(
            gradient: on ? LinearGradient(colors: [DogamColors.gold.withValues(alpha: 0.1), Colors.transparent]) : null,
            border: Border(bottom: BorderSide(color: on ? DogamColors.gold : DogamColors.goldFaint, width: on ? 2 : 1)),
          ),
          child: Row(
            children: [
              Container(
                width: 38,
                height: 38,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: on ? DogamColors.meok : DogamColors.hanji,
                  border: on ? null : Border.all(color: DogamColors.gold.withValues(alpha: 0.25)),
                ),
                child: Icon(wayIcons[way.key], size: 17, color: on ? DogamColors.goldLight : DogamColors.gold.withValues(alpha: 0.6)),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(way.label, style: serifStyle(fontSize: 18, color: on ? DogamColors.meok : AppColors.muted)),
                    if (on) Text(way.ask, style: serifStyle(fontSize: 13, fontWeight: FontWeight.w600, color: DogamColors.gold)),
                  ],
                ),
              ),
              if (on) const Icon(Icons.arrow_forward, size: 16, color: DogamColors.gold),
            ],
          ),
        ),
      ),
    );
  }
}

// 무대 가운데 그림 — 갈래마다 하나. 눌러 보는 곳이 아니라 "여기서는 이런 걸 해요"를 보여 주는 미리보기입니다.
class _Preview extends StatelessWidget {
  const _Preview({required this.way, required this.guide});
  final WayKey way;
  final LocalGuide guide;

  @override
  Widget build(BuildContext context) {
    switch (way) {
      case WayKey.color:
        final colors = guide.colors;
        if (colors.isEmpty) return const SizedBox.shrink();
        final now = colorsInMonth(colors, guide.month);
        return ColorRing(colors: colors, pickId: (now.isEmpty ? colors.first : now.first).id, size: 184);
      case WayKey.taste:
        // 물음마다 앞의 두 답을 놓고, 둘째 답을 켠 모습
        return Wrap(
          alignment: WrapAlignment.center,
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final q in matchQuestions)
              for (var i = 0; i < 2 && i < q.options.length; i++) _Chip(q.options[i].label, on: i == 1),
          ],
        );
      case WayKey.food:
        final items = pickVariety(guide.pairings, 4);
        return GridView.count(
          shrinkWrap: true,
          crossAxisCount: 2,
          mainAxisSpacing: 10,
          crossAxisSpacing: 10,
          childAspectRatio: 1.45,
          physics: const NeverScrollableScrollPhysics(),
          children: [
            for (var i = 0; i < items.length; i++)
              Container(
                decoration: BoxDecoration(
                  color: i == 0 ? DogamColors.gold.withValues(alpha: 0.2) : DogamColors.hanji.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: i == 0 ? DogamColors.goldLight : DogamColors.hanji.withValues(alpha: 0.2)),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    _Disc(foodIcon(items[i].motif, items[i].foodGroup).glyph),
                    const SizedBox(height: 6),
                    Text(items[i].food, style: serifStyle(fontSize: 14, fontWeight: FontWeight.w600, color: DogamColors.hanji)),
                  ],
                ),
              ),
          ],
        );
      case WayKey.heritage:
        final items = heritageDrinks(guide.heritage, guide.drinks);
        if (items.isEmpty) return const SulMark(size: 48);
        return Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (final it in items)
              Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                decoration: BoxDecoration(
                  color: DogamColors.hanji.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: DogamColors.hanji.withValues(alpha: 0.2)),
                ),
                child: Row(
                  children: [
                    _Disc(drinkIcon(it.drink.icon).glyph),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(it.drink.name, style: serifStyle(fontSize: 19, color: DogamColors.hanji)),
                          if (isHeritageDrink(it.drink))
                            const Text('무형문화재', style: TextStyle(fontSize: 12, color: DogamColors.goldLight)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
          ],
        );
    }
  }
}

class _Chip extends StatelessWidget {
  const _Chip(this.label, {required this.on});
  final String label;
  final bool on;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        decoration: BoxDecoration(
          color: on ? DogamColors.gold : DogamColors.hanji.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(AppRadius.pill),
          border: Border.all(color: on ? DogamColors.gold : DogamColors.hanji.withValues(alpha: 0.25)),
        ),
        child: Text(label, style: TextStyle(fontSize: 13, fontWeight: on ? FontWeight.w700 : FontWeight.normal, color: on ? DogamColors.meok : DogamColors.hanji)),
      );
}

// 금빛 동그라미 안의 그림.
class _Disc extends StatelessWidget {
  const _Disc(this.glyph);
  final String glyph;

  @override
  Widget build(BuildContext context) => Container(
        width: 40,
        height: 40,
        decoration: const BoxDecoration(color: DogamColors.gold, shape: BoxShape.circle),
        alignment: Alignment.center,
        child: DogamGlyph(glyph, size: 20, color: DogamColors.meok),
      );
}
