// 01 나의 제주술 · 전통주로 찾기 — 제주 향토 전통주(오메기술 · 고소리술)의 이야기와 맛. 술마다 "역사 한 줄"을 붙입니다(웹의 HeritageWay).
// 술 설명은 술 도감(guide.drinks) 그대로, 역사 한 줄은 서버(guide.heritage)에서 옵니다. 무형문화재 배지는 도감 글에 적힌 술에만 붙입니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../dogam_icons.dart';
import '../../dogam_mine.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'dogam_nav.dart';
import 'dogam_parts.dart';

/// 전통주로 찾기의 본문. 안내는 MineScreen 이 한 번만 보여 줍니다.
List<Widget> heritageWayBody(BuildContext context, LocalGuide g) {
  final items = heritageDrinks(g.heritage, g.drinks);
  if (items.isEmpty) {
    return const [Gutter(top: 16, child: Text('소개할 전통주를 준비하고 있어요.', style: TextStyle(color: AppColors.muted)))];
  }
  return [
    for (var i = 0; i < items.length; i++)
      Gutter(top: i == 0 ? 4 : 16, child: _HeritageCard(guide: g, drink: items[i].drink, history: items[i].history, dark: i.isOdd)),
    Gutter(
      top: 16,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
        decoration: BoxDecoration(
          color: DogamColors.hanji,
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.goldFaint),
        ),
        child: Text.rich(
          TextSpan(children: [
            const TextSpan(text: '같은 뿌리, 두 가지 술 '),
            TextSpan(text: '· ', style: serifStyle(color: DogamColors.gold)),
            const TextSpan(text: '차조로 빚은 맑은 술에서 한 번 더 내린 증류주까지'),
          ]),
          textAlign: TextAlign.center,
          style: serifStyle(fontWeight: FontWeight.w600, height: 1.6, color: DogamColors.meok),
        ),
      ),
    ),
  ];
}

// 술 한 가지의 카드. 위에서부터 한지색 · 먹색이 번갈아 나옵니다.
class _HeritageCard extends StatelessWidget {
  const _HeritageCard({required this.guide, required this.drink, required this.history, required this.dark});
  final LocalGuide guide;
  final LocalDrink drink;
  final String history;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final fg = dark ? DogamColors.hanji : DogamColors.meok;
    final sub = dark ? DogamColors.hanji.withValues(alpha: 0.6) : AppColors.muted;
    final entry = drinkIcon(drink.icon);
    final rows = [('맛', drink.taste), ('도수', drink.strength), ('곁들임', drink.pairing.join(' · '))];
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: dark ? DogamColors.meok : DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: dark ? null : Border.all(color: DogamColors.goldFaint),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (isHeritageDrink(drink)) ...[
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
              decoration: BoxDecoration(
                color: DogamColors.gold.withValues(alpha: dark ? 0.2 : 0.15),
                borderRadius: BorderRadius.circular(AppRadius.pill),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.workspace_premium_outlined, size: 14, color: dark ? DogamColors.goldLight : DogamColors.bam),
                  const SizedBox(width: 6),
                  Text('제주특별자치도 무형문화재',
                      style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: dark ? DogamColors.goldLight : DogamColors.bam)),
                ],
              ),
            ),
            const SizedBox(height: 14),
          ],
          Row(
            children: [
              Container(
                width: 56,
                height: 56,
                decoration: BoxDecoration(color: dark ? DogamColors.gold : DogamColors.meok, shape: BoxShape.circle),
                alignment: Alignment.center,
                child: DogamGlyph(entry.glyph, size: 28, color: dark ? DogamColors.meok : DogamColors.goldLight),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(drink.name, style: serifStyle(fontSize: 28, color: fg)),
                    Text(drink.kind, style: TextStyle(fontSize: 13, color: sub)),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Text(drink.story,
              style: serifStyle(fontWeight: FontWeight.w600, height: 1.7, color: dark ? DogamColors.hanji.withValues(alpha: 0.85) : AppColors.ink)),
          const SizedBox(height: 14),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            decoration: BoxDecoration(
              color: dark ? DogamColors.hanji.withValues(alpha: 0.1) : AppColors.surface,
              borderRadius: BorderRadius.circular(12),
              border: dark ? null : Border.all(color: DogamColors.goldFaint),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Padding(
                  padding: EdgeInsets.only(top: 2),
                  child: Icon(Icons.history_edu_outlined, size: 16, color: DogamColors.gold),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text.rich(
                    TextSpan(children: [
                      const TextSpan(
                          text: '역사 한 줄  ',
                          style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 2, color: DogamColors.gold)),
                      TextSpan(text: history),
                    ]),
                    style: TextStyle(fontSize: 14, height: 1.5, color: fg),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          for (final (k, v) in rows)
            Container(
              padding: const EdgeInsets.symmetric(vertical: 8),
              decoration: BoxDecoration(border: Border(top: BorderSide(color: DogamColors.gold.withValues(alpha: 0.2)))),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  SizedBox(width: 56, child: Text(k, style: const TextStyle(fontSize: 14, color: DogamColors.gold))),
                  Expanded(child: Text(v, style: TextStyle(fontSize: 14, color: fg))),
                ],
              ),
            ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 12,
            runSpacing: 8,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              FilledButton.icon(
                style: FilledButton.styleFrom(
                  backgroundColor: dark ? DogamColors.gold : DogamColors.meok,
                  foregroundColor: dark ? DogamColors.meok : DogamColors.hanji,
                ),
                onPressed: () => openDogamPage(context, DogamPageId.breweries, replace: true),
                icon: const Icon(Icons.arrow_forward, size: 16),
                label: const Text('빚는 양조장 찾아가기'),
              ),
              BuyButton(company: guide.company, name: drink.name, compact: true, dark: dark),
            ],
          ),
        ],
      ),
    );
  }
}
