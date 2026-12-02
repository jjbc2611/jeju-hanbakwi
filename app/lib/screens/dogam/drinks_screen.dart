// 03 찾기 — 제주 술 도감(웹의 /dogam/drinks).
// 분류 단추와 그림은 모두 서버 자료(drinks 의 kind · icon)에서 만듭니다. 그래서 술을 더할 때는
// api/data/topic_local.json 에 한 줄만 더하면 되고, 새 분류도 단추로 저절로 생깁니다. 모르는 그림 이름은 술잔으로 그립니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam_icons.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import '../../widgets/state_views.dart';
import 'dogam_parts.dart';

class DrinksScreen extends StatelessWidget {
  const DrinksScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(DogamPageId.drinks);
    return DogamScaffold<DrinksController>(
      title: page.label,
      current: page.id,
      create: (api) => DrinksController(api: api),
      header: const [
        Gutter(top: 20, child: ChapterHead(mark: '03', title: '찾기 · 제주 술 도감', line: '섬의 곡식과 열매가 술이 되기까지')),
      ],
      builder: (context, c, g) {
        final shown = c.shown;
        return [
          Gutter(top: 16, child: DogamNotice(g.notice)),
          Gutter(
            top: 16,
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final k in ['', ...c.kinds])
                  PillButton(label: k.isEmpty ? '전체' : k, selected: c.kind == k, count: c.countOf(k), onTap: () => c.setKind(k)),
              ],
            ),
          ),
          if (shown.isEmpty)
            const Padding(padding: EdgeInsets.all(32), child: EmptyView(message: '이 분류의 술이 아직 없어요'))
          else ...[
            for (final d in shown) Gutter(top: 12, child: _DrinkCard(drink: d)),
            const Gutter(top: 12, child: _ComingSoon()),
          ],
        ];
      },
    );
  }
}

class _DrinkCard extends StatelessWidget {
  const _DrinkCard({required this.drink});
  final LocalDrink drink;

  @override
  Widget build(BuildContext context) {
    final entry = drinkIcon(drink.icon);
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldFaint),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              IconBadge(entry, size: 60),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(drink.name,
                        style: serifStyle(fontSize: 20, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                    const SizedBox(height: 4),
                    Wrap(
                      spacing: 6,
                      runSpacing: 4,
                      children: [
                        Tag(drink.kind, bg: entry.tone.soft, fg: entry.tone.ink),
                        Tag(drink.strength, bg: AppColors.sand, fg: AppColors.muted, bold: false),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(drink.story, style: const TextStyle(fontSize: 14, height: 1.5)),
          const Divider(color: DogamColors.goldFaint, height: 24),
          _row('맛', Text(drink.taste, style: const TextStyle(fontSize: 14, color: AppColors.muted))),
          const SizedBox(height: 8),
          _row(
            '곁들임',
            Wrap(spacing: 6, runSpacing: 6, children: [for (final f in drink.pairing) Tag(f, bold: false)]),
          ),
        ],
      ),
    );
  }

  Widget _row(String label, Widget value) => Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 56,
            child: Text(label, style: serifStyle(fontWeight: FontWeight.w600, color: DogamColors.gold)),
          ),
          Expanded(child: value),
        ],
      );
}

// 앞으로 더해질 술의 자리. 도감이 계속 자란다는 것을 보여 줍니다.
class _ComingSoon extends StatelessWidget {
  const _ComingSoon();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 28, horizontal: 16),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldLine, width: 2),
      ),
      child: Column(
        children: [
          const Text('＋', style: TextStyle(fontSize: 28, color: DogamColors.gold)),
          const SizedBox(height: 4),
          Text('다음 술을 기다리는 자리', style: serifStyle(fontWeight: FontWeight.w700, color: DogamColors.meok)),
          const Text('제주의 술은 계속 더해집니다', style: TextStyle(fontSize: 12, color: AppColors.muted)),
        ],
      ),
    );
  }
}
