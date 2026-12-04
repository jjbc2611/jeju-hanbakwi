// 01 나의 제주술 — 색 · 취향 · 음식 · 전통, 네 가지 길로 나에게 어울리는 제주 술을 찾습니다(웹의 /dogam/mine).
// 어느 길인지는 위의 탭으로 바꾸고, 홈의 목차에서 누르면 [way] 로 바로 그 길에서 시작합니다.
// 길마다 하는 일은 mine_*_way.dart 에, 계산은 dogam_mine.dart · dogam_match.dart · dogam_pairing.dart(순수 함수)에 있습니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam_mine.dart';
import '../../theme.dart';
import 'dogam_parts.dart';
import 'mine_color_way.dart';
import 'mine_food_way.dart';
import 'mine_heritage_way.dart';
import 'mine_taste_way.dart';

class MineScreen extends StatefulWidget {
  const MineScreen({super.key, this.way = WayKey.color});

  /// 처음 열 갈래.
  final WayKey way;

  @override
  State<MineScreen> createState() => _MineScreenState();
}

class _MineScreenState extends State<MineScreen> {
  late WayKey _way = widget.way;

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(DogamPageId.mine);
    final current = wayInfo(_way);
    return DogamScaffold<MineController>(
      title: page.label,
      current: page.id,
      create: (api) => MineController(api: api),
      header: [
        Gutter(top: 20, child: ChapterHead(mark: page.mark, title: '${page.label} · ${current.label}', line: current.ask)),
        Gutter(top: 12, child: _WayTabs(way: _way, onPick: (k) => setState(() => _way = k))),
      ],
      builder: (context, c, g) => [
        Gutter(top: 16, child: DogamNotice(g.notice)),
        if (g.mineNotice.isNotEmpty) Gutter(top: 8, child: _ExampleNote(g.mineNotice)),
        const SizedBox(height: 12),
        ...switch (_way) {
          WayKey.color => colorWayBody(context, c, g),
          WayKey.taste => tasteWayBody(context, c.match, g),
          WayKey.food => foodWayBody(context, c.pairing, g),
          WayKey.heritage => heritageWayBody(context, g),
        },
      ],
    );
  }
}

// 네 갈래 탭. 좁은 화면에서는 옆으로 밀어 봅니다.
class _WayTabs extends StatelessWidget {
  const _WayTabs({required this.way, required this.onPick});
  final WayKey way;
  final ValueChanged<WayKey> onPick;

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        children: [
          for (final w in ways)
            Semantics(
              button: true,
              selected: w.key == way,
              child: InkWell(
                onTap: () => onPick(w.key),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  decoration: BoxDecoration(
                    border: Border(
                      bottom: BorderSide(color: w.key == way ? DogamColors.gold : Colors.transparent, width: 2),
                    ),
                  ),
                  child: Row(
                    children: [
                      Text(w.mark, style: serifStyle(fontSize: 13, fontWeight: FontWeight.w600, color: DogamColors.gold)),
                      const SizedBox(width: 6),
                      Text(w.label,
                          style: serifStyle(
                              fontSize: 15,
                              fontWeight: w.key == way ? FontWeight.w700 : FontWeight.w600,
                              color: w.key == way ? DogamColors.meok : AppColors.muted)),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

// 나의 제주술의 색 · 술 짝이 예시라는 안내.
class _ExampleNote extends StatelessWidget {
  const _ExampleNote(this.text);
  final String text;

  @override
  Widget build(BuildContext context) => Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        decoration: BoxDecoration(
          color: DogamColors.gold.withValues(alpha: 0.10),
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.gold.withValues(alpha: 0.6)),
        ),
        child: Text.rich(
          TextSpan(children: [
            const TextSpan(text: '예시 자료 · ', style: TextStyle(fontWeight: FontWeight.w700, color: DogamColors.dongbaek)),
            TextSpan(text: text),
          ]),
          style: const TextStyle(fontSize: 13, height: 1.5, color: DogamColors.bam),
        ),
      );
}
