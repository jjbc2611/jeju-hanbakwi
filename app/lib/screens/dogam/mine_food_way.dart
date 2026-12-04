// 01 나의 제주술 · 음식으로 찾기 — 제주 향토 음식과 어울리는 제주 술(웹의 FoodWay).
// 카드를 밑으로 늘어놓지 않고 한 상자 안에서 고릅니다: 위는 술로 거르기 · 음식 분류 · 분류마다 옆으로 넘기는 음식 그림 단추,
// 아래는 고른 짝의 설명과 "사러 가기". 사러 가기는 바깥 판매 사이트가 아니라 도감 안의 화면으로만 잇습니다.
// 묶기 · 거르기 규칙은 dogam_pairing.dart(순수 함수)와 PairingController 에 있습니다. 지금 짝은 예시라 안내를 늘 보여 줍니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam_icons.dart';
import '../../dogam_pairing.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'dogam_nav.dart';
import 'dogam_parts.dart';
import 'table_places.dart';

/// 음식으로 찾기의 본문. 학습용 안내와 나의 제주술 안내는 MineScreen 이 한 번만 보여 줍니다.
List<Widget> foodWayBody(BuildContext context, PairingController c, LocalGuide g) {
  final picked = c.picked;
  if (picked == null) {
    return const [Gutter(top: 16, child: Text('소개할 짝을 준비하고 있어요.', style: TextStyle(color: AppColors.muted)))];
  }
  return [
    if (g.pairingNotice.isNotEmpty) Gutter(top: 4, child: _ExampleNote(g.pairingNotice)),
    Gutter(
      top: 16,
      child: Container(
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.gold.withValues(alpha: 0.5)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _Picker(c: c, guide: g, picked: picked),
            const Divider(height: 1, color: DogamColors.goldFaint),
            _Detail(c: c, guide: g, picked: picked),
          ],
        ),
      ),
    ),
    // 고른 짝에서 이어지는 "곁들이는 곳"(예전 06 즐기기의 음식점). 금빛 세로줄로 위 상자와 잇습니다.
    // 음식을 바꾸면 key 가 바뀌어 술 거르기도 그 짝의 술로 다시 시작합니다.
    Center(child: Container(width: 2, height: 36, margin: const EdgeInsets.only(top: 10), color: DogamColors.gold.withValues(alpha: 0.6))),
    Gutter(
      top: 10,
      child: Column(
        key: foodPlacesKey,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('곁들이는 곳', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 3, color: DogamColors.gold)),
          const SizedBox(height: 4),
          Text('${picked.food} × ${picked.drink}, 어디서 맛볼까요?',
              style: serifStyle(fontSize: 21, fontWeight: FontWeight.w700, color: DogamColors.meok)),
          const SizedBox(height: 14),
          TablePlacesView(key: ValueKey(picked.id), guide: g, food: picked.food, initialDrink: picked.drink),
        ],
      ),
    ),
  ];
}

/// "곁들이는 음식점" 링크가 같은 화면 아래의 곁들이는 곳으로 내려가려고 쓰는 표지.
final foodPlacesKey = GlobalKey();

void _toPlaces(BuildContext context) {
  final target = foodPlacesKey.currentContext;
  if (target != null) Scrollable.ensureVisible(target, duration: const Duration(milliseconds: 400), curve: Curves.easeOut);
}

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

Widget _smallHead(String text) => Text(text,
    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 3, color: DogamColors.gold));

// 위: 술로 거르기 · 분류 탭 · 분류마다 음식 그림 단추(옆으로 넘김).
class _Picker extends StatelessWidget {
  const _Picker({required this.c, required this.guide, required this.picked});
  final PairingController c;
  final LocalGuide guide;
  final LocalPairing picked;

  @override
  Widget build(BuildContext context) {
    final all = c.pairings;
    final tabs = [
      ('', '전체', all.length),
      for (final (id, label) in foodGroups) (id, label, all.where((p) => p.foodGroup == id).length),
    ].where((t) => t.$3 > 0);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(padding: const EdgeInsets.symmetric(horizontal: 16), child: _smallHead('술로 거르기')),
          const SizedBox(height: 8),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Row(
              children: [
                PillButton(label: '모든 술', count: all.length, selected: c.drink.isEmpty, onTap: () => c.setDrink('')),
                for (final d in c.drinkFilters) ...[
                  const SizedBox(width: 8),
                  PillButton(
                    label: d.label,
                    count: d.count,
                    icon: drinkIcon(d.icon).glyph,
                    selected: c.drink == d.name,
                    onTap: () => c.setDrink(d.name),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 18),
          Padding(padding: const EdgeInsets.symmetric(horizontal: 16), child: _smallHead('음식 고르기')),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Row(
              children: [
                for (final t in tabs)
                  Semantics(
                    button: true,
                    selected: c.group == t.$1,
                    child: InkWell(
                      onTap: () => c.setGroup(t.$1),
                      child: Container(
                        margin: const EdgeInsets.only(right: 16),
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        decoration: BoxDecoration(
                          border: Border(
                            bottom: BorderSide(color: c.group == t.$1 ? DogamColors.gold : Colors.transparent, width: 2),
                          ),
                        ),
                        child: Text.rich(TextSpan(children: [
                          TextSpan(
                            text: '${t.$2} ',
                            style: TextStyle(
                              fontWeight: c.group == t.$1 ? FontWeight.w700 : FontWeight.w400,
                              color: c.group == t.$1 ? DogamColors.meok : AppColors.muted,
                            ),
                          ),
                          TextSpan(text: '${t.$3}', style: const TextStyle(fontSize: 12, color: DogamColors.gold)),
                        ])),
                      ),
                    ),
                  ),
              ],
            ),
          ),
          for (final group in c.groups) ...[
            const SizedBox(height: 12),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Row(
                children: [
                  Text(group.label, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: DogamColors.bam)),
                  const SizedBox(width: 6),
                  Text('${group.items.length}', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                  const SizedBox(width: 8),
                  const Expanded(child: Divider(color: DogamColors.goldFaint)),
                ],
              ),
            ),
            const SizedBox(height: 6),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (final p in group.items)
                    _FoodButton(
                      pairing: p,
                      on: p.id == picked.id,
                      dim: c.dimmed(p),
                      dot: drinkIcon(_drinkOf(guide, p.drink)?.icon ?? '').tone.ink,
                      onTap: () => c.pick(p.id),
                    ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}

LocalDrink? _drinkOf(LocalGuide guide, String name) {
  for (final d in guide.drinks) {
    if (d.name == name) return d;
  }
  return null;
}

class _FoodButton extends StatelessWidget {
  const _FoodButton({required this.pairing, required this.on, required this.dim, required this.dot, required this.onTap});
  final LocalPairing pairing;
  final bool on;
  final bool dim;
  final Color dot; // 어느 술과 짝인지 알려 주는 귀퉁이 점(술 그림의 색)
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Opacity(
      opacity: dim ? 0.3 : 1,
      child: Semantics(
        button: true,
        selected: on,
        label: pairing.food,
        child: Material(
          color: on ? DogamColors.meok : Colors.transparent,
          borderRadius: BorderRadius.circular(12),
          child: InkWell(
            borderRadius: BorderRadius.circular(12),
            onTap: onTap,
            child: SizedBox(
              width: 76,
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 2),
                child: Column(
                  children: [
                    Stack(
                      clipBehavior: Clip.none,
                      children: [
                        Container(
                          decoration: on
                              ? BoxDecoration(shape: BoxShape.circle, border: Border.all(color: DogamColors.gold, width: 2))
                              : null,
                          child: IconBadge(foodIcon(pairing.motif, pairing.foodGroup), size: 44),
                        ),
                        Positioned(
                          right: -2,
                          top: 0,
                          child: Container(
                            width: 10,
                            height: 10,
                            decoration: BoxDecoration(
                              color: dot,
                              shape: BoxShape.circle,
                              border: Border.all(color: AppColors.surface, width: 2),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      pairing.food,
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 12, height: 1.2, color: on ? DogamColors.hanji : DogamColors.meok),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

// 아래: 고른 짝의 설명과 "사러 가기".
class _Detail extends StatelessWidget {
  const _Detail({required this.c, required this.guide, required this.picked});
  final PairingController c;
  final LocalGuide guide;
  final LocalPairing picked;

  @override
  Widget build(BuildContext context) {
    final food = foodIcon(picked.motif, picked.foodGroup);
    final drinkInfo = _drinkOf(guide, picked.drink);
    final drink = drinkIcon(drinkInfo?.icon ?? '');
    final others = sameDrinkFoods(c.pairings, picked);
    return Container(
      color: DogamColors.hanji.withValues(alpha: 0.5),
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              IconBadge(food, size: 72),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 12),
                child: Text('×', style: serifStyle(fontSize: 24, color: DogamColors.gold)),
              ),
              IconBadge(drink, size: 72),
            ],
          ),
          const SizedBox(height: 14),
          Center(
            child: Text.rich(
              TextSpan(children: [
                TextSpan(text: picked.food),
                TextSpan(text: '  ×  ', style: serifStyle(fontWeight: FontWeight.w400, color: DogamColors.gold)),
                TextSpan(text: picked.drink),
              ]),
              textAlign: TextAlign.center,
              style: serifStyle(fontSize: 20, fontWeight: FontWeight.w700, color: DogamColors.meok),
            ),
          ),
          const SizedBox(height: 4),
          Center(
            child: Text(
              [foodGroupLabel(picked.foodGroup), picked.season, if (drinkInfo != null) drinkInfo.kind].join(' · '),
              style: const TextStyle(fontSize: 12, color: AppColors.muted),
            ),
          ),
          const SizedBox(height: 12),
          Text(picked.reason, style: const TextStyle(fontSize: 14, height: 1.6, color: AppColors.ink)),
          const SizedBox(height: 10),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              for (final t in picked.tags)
                Tag('#$t', bg: DogamColors.bada.withValues(alpha: 0.10), fg: DogamColors.bada, bold: false),
            ],
          ),
          if (others.isNotEmpty) ...[
            const Divider(color: DogamColors.goldFaint, height: 24),
            Text('같은 술(${picked.drink})에 어울리는 음식',
                style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: DogamColors.gold)),
            const SizedBox(height: 6),
            Wrap(spacing: 6, runSpacing: 6, children: [for (final name in others) Tag(name, bold: false)]),
          ],
          const Divider(color: DogamColors.goldLine, height: 28),
          _LinkGroup(title: '음식 사러 가기', links: [
            ('곁들이는 음식점', 'table', _toPlaces),
            ('시장 · 제철 재료', 'market', (ctx) => openDogamPage(ctx, DogamPageId.season)),
          ]),
          const SizedBox(height: 12),
          _LinkGroup(title: '술 사러 가기', links: [
            ('빚는 양조장', 'brewery', (ctx) => openDogamPage(ctx, DogamPageId.breweries)),
            ('술 도감에서 보기', 'drinks', (ctx) => openDogamPage(ctx, DogamPageId.drinks)),
          ]),
          const SizedBox(height: 10),
          const Text('도감 안의 음식점 · 시장 · 양조장 화면으로 이어집니다. 술은 만 19세부터 살 수 있습니다.',
              style: TextStyle(fontSize: 11, color: AppColors.muted)),
        ],
      ),
    );
  }
}

// 바깥 판매 사이트와는 잇지 않고, 도감 안(아래 곁들이는 곳 · 알기 · 경험하기 · 찾기)으로만 갑니다.
class _LinkGroup extends StatelessWidget {
  const _LinkGroup({required this.title, required this.links});
  final String title;
  final List<(String, String, void Function(BuildContext))> links;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _smallHead(title),
        const SizedBox(height: 6),
        for (final (label, glyph, go) in links)
          Padding(
            padding: const EdgeInsets.only(bottom: 6),
            child: Material(
              color: AppColors.surface,
              shape: StadiumBorder(side: BorderSide(color: DogamColors.gold.withValues(alpha: 0.4))),
              child: InkWell(
                customBorder: const StadiumBorder(),
                onTap: () => go(context),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(6, 6, 14, 6),
                  child: Row(
                    children: [
                      IconBadge(buyGlyphs[glyph]!, size: 30),
                      const SizedBox(width: 10),
                      Expanded(child: Text(label, style: const TextStyle(fontSize: 14, color: DogamColors.meok))),
                      const Icon(Icons.arrow_forward, size: 16, color: DogamColors.gold),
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
