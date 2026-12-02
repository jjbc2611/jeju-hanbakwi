// 02 알기 — 제주의 달마다 피는 꽃과 제철 특산품(웹의 /dogam/season).
// 달을 고르면 그 달에 피는 꽃과 제철 특산품이 또렷해지고(아닌 것은 흐리게 — "언제 오면 되는지" 보이도록),
// 특산품을 고르면 아래에 그 이야기가 펼쳐집니다: 제철 띠 · 나는 곳(그림 지도) · 이렇게 즐겨요 · 다루는 곳.
// 처음에는 맨 앞(이 달에 제철인) 특산품이 펼쳐져 있어, 누르지 않아도 무엇이 나오는지 보입니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam.dart';
import '../../dogam_icons.dart';
import '../../jeju_map.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'dogam_parts.dart';
import 'jeju_map_view.dart';

class SeasonScreen extends StatelessWidget {
  const SeasonScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(DogamPageId.season);
    return DogamScaffold<SeasonController>(
      title: page.label,
      current: page.id,
      create: (api) => SeasonController(api: api),
      header: const [
        Gutter(top: 20, child: ChapterHead(mark: '02', title: '알기 · 꽃과 제철 특산품', line: '제주의 열두 달은 꽃이 먼저 알려 줍니다')),
      ],
      builder: (context, c, g) {
        final open = c.openProduct;
        return [
          Gutter(top: 16, child: DogamNotice(g.notice)),
          Gutter(top: 16, child: _MonthPicker(month: g.month, onMonth: c.setMonth)),
          Gutter(top: 28, child: _title('${g.month}월의 꽃')),
          for (final f in bloomFirst(g.flowers)) Gutter(top: 10, child: _FlowerCard(flower: f)),
          Gutter(top: 28, child: _title('${g.month}월의 제철 특산품')),
          const Gutter(
            top: 4,
            child: Text('특산품을 누르면 나는 곳과 즐기는 법, 다루는 곳이 펼쳐져요.',
                style: TextStyle(fontSize: 13, color: AppColors.muted)),
          ),
          if (g.products.isEmpty)
            const Gutter(top: 12, child: Text('소개할 특산품을 준비하고 있어요.', style: TextStyle(color: AppColors.muted)))
          else
            Gutter(
              top: 12,
              child: Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final p in g.products)
                    _ProductButton(product: p, selected: p.id == open?.id, onTap: () => c.pickProduct(p.id)),
                ],
              ),
            ),
          if (open != null)
            Gutter(top: 16, child: _ProductStory(product: open, month: g.month, onClose: c.closeProduct)),
        ];
      },
    );
  }

  static Widget _title(String text) =>
      Text(text, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700, color: DogamColors.meok));
}

// 열두 달 — 둥근 도장 모양. 고른 달은 먹색으로 채웁니다.
class _MonthPicker extends StatelessWidget {
  const _MonthPicker({required this.month, required this.onMonth});
  final int month;
  final void Function(int) onMonth;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 6,
      runSpacing: 6,
      children: [
        for (var m = 1; m <= 12; m++)
          Semantics(
            button: true,
            selected: m == month,
            child: Material(
              color: m == month ? DogamColors.meok : DogamColors.hanji,
              shape: CircleBorder(side: BorderSide(color: m == month ? DogamColors.meok : DogamColors.goldLine)),
              child: InkWell(
                customBorder: const CircleBorder(),
                onTap: () => onMonth(m),
                child: SizedBox(
                  width: 46,
                  height: 46,
                  child: Center(
                    child: Text('$m월',
                        style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                            color: m == month ? DogamColors.gold : DogamColors.meok)),
                  ),
                ),
              ),
            ),
          ),
      ],
    );
  }
}

// 꽃 카드. 탐라아라길 꽃술이 된 꽃(aragil)은 그 술의 이름을 작은 꼬리표로 붙입니다.
class _FlowerCard extends StatelessWidget {
  const _FlowerCard({required this.flower});
  final LocalFlower flower;

  @override
  Widget build(BuildContext context) {
    return Opacity(
      opacity: flower.inBloom ? 1 : 0.5,
      child: Container(
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: DogamColors.hanji,
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.goldFaint),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Text(flower.name,
                    style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                const SizedBox(width: 8),
                if (flower.inBloom) const Tag('지금 피는 꽃', bg: DogamColors.dongbaek, fg: Colors.white),
                const Spacer(),
                Text(seasonText(flower.months),
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: DogamColors.gold)),
              ],
            ),
            const SizedBox(height: 6),
            Text(flower.story, style: const TextStyle(fontSize: 14, height: 1.5, color: AppColors.muted)),
            if (flower.aragil != null) ...[
              const Divider(color: DogamColors.goldFaint, height: 20),
              Text.rich(TextSpan(children: [
                const TextSpan(text: '탐라아라길 꽃술 · ', style: TextStyle(color: DogamColors.gold)),
                TextSpan(text: flower.aragil, style: const TextStyle(fontWeight: FontWeight.w700, color: DogamColors.meok)),
              ]), style: const TextStyle(fontSize: 12)),
            ],
          ],
        ),
      ),
    );
  }
}

class _ProductButton extends StatelessWidget {
  const _ProductButton({required this.product, required this.selected, required this.onTap});
  final LocalProduct product;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final entry = productIcon(product.kind);
    // 제철이 아닌 것은 지우지 않고 흐리게 둡니다 — "언제 다시 오면 되는지"가 보이도록
    return Opacity(
      opacity: product.inSeason || selected ? 1 : 0.6,
      child: SizedBox(
        width: 160,
        child: Semantics(
          button: true,
          selected: selected,
          child: Material(
            color: selected ? DogamColors.meok : AppColors.surface,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(AppRadius.card),
              side: BorderSide(color: selected ? DogamColors.meok : DogamColors.goldFaint),
            ),
            child: InkWell(
              borderRadius: BorderRadius.circular(AppRadius.card),
              onTap: onTap,
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        IconBadge(entry, size: 36),
                        const Spacer(),
                        if (product.inSeason) const Tag('제철', bg: AppColors.primary, fg: Colors.white),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(product.name,
                        style: TextStyle(fontWeight: FontWeight.w700, color: selected ? DogamColors.hanji : DogamColors.meok)),
                    Text('${product.kind} · ${product.area}',
                        style: TextStyle(
                            fontSize: 12, color: selected ? DogamColors.hanji.withValues(alpha: 0.7) : AppColors.muted)),
                    Text(seasonText(product.months),
                        style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: selected ? DogamColors.gold : AppColors.secondary)),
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

// 고른 특산품의 이야기. 위는 먹색 머리(이름 · 제철 띠), 아래는 한지 바탕에 지도 · 즐기는 법 · 다루는 곳.
class _ProductStory extends StatelessWidget {
  const _ProductStory({required this.product, required this.month, required this.onClose});
  final LocalProduct product;
  final int month;
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    final entry = productIcon(product.kind);
    final everywhere = product.regions.isEmpty;
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldLine),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            color: DogamColors.meok,
            padding: const EdgeInsets.fromLTRB(20, 20, 8, 20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    IconBadge(entry, size: 56),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('${product.kind} · ${seasonText(product.months)}',
                              style: const TextStyle(fontSize: 12, letterSpacing: 2, color: DogamColors.gold)),
                          const SizedBox(height: 4),
                          Text(product.name,
                              style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w700, color: DogamColors.hanji)),
                          const SizedBox(height: 6),
                          Text(product.note,
                              style: TextStyle(height: 1.5, color: DogamColors.hanji.withValues(alpha: 0.8))),
                        ],
                      ),
                    ),
                    IconButton(
                      tooltip: '이야기 닫기',
                      onPressed: onClose,
                      icon: Icon(Icons.close, size: 18, color: DogamColors.hanji.withValues(alpha: 0.7)),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Padding(padding: const EdgeInsets.only(right: 12), child: _SeasonStrip(months: product.months, now: month)),
              ],
            ),
          ),
          Container(
            color: DogamColors.hanji,
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const GoldLabel('나는 곳'),
                const SizedBox(height: 12),
                JejuMapView(
                  highlight: everywhere ? allRegionNames : product.regions,
                  label: '${product.name}이(가) 나는 곳: ${everywhere ? '제주 전역' : product.regions.join(', ')}',
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    const Icon(Icons.place_outlined, size: 14, color: DogamColors.gold),
                    for (final r in everywhere ? const ['제주 전역'] : product.regions)
                      Tag(r, bg: DogamColors.gold.withValues(alpha: 0.2)),
                  ],
                ),
                const SizedBox(height: 24),
                const GoldLabel('이렇게 즐겨요'),
                const SizedBox(height: 12),
                if (product.uses.isEmpty)
                  const Text('즐기는 법을 고르고 있어요.', style: TextStyle(fontSize: 14, color: AppColors.muted)),
                for (var i = 0; i < product.uses.length; i++) _UseRow(index: i + 1, use: product.uses[i]),
                const SizedBox(height: 16),
                const GoldLabel('다루는 곳'),
                const SizedBox(height: 12),
                if (product.places.isEmpty)
                  const Text('소개할 곳을 고르고 있어요.', style: TextStyle(fontSize: 14, color: AppColors.muted)),
                for (final place in product.places) _PlaceRow(place: place),
              ],
            ),
          ),
          Container(
            color: DogamColors.hanji,
            padding: const EdgeInsets.fromLTRB(20, 10, 20, 12),
            child: const Text('장날 · 축제 일정과 파는 물건은 철마다 바뀌어요. 가기 전에 꼭 확인하세요.',
                style: TextStyle(fontSize: 12, color: AppColors.muted)),
          ),
        ],
      ),
    );
  }
}

class _UseRow extends StatelessWidget {
  const _UseRow({required this.index, required this.use});
  final int index;
  final ProductUse use;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 28,
            height: 28,
            alignment: Alignment.center,
            decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: DogamColors.gold)),
            child: Text('$index', style: const TextStyle(fontSize: 13, color: DogamColors.gold)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(use.name, style: const TextStyle(fontWeight: FontWeight.w700, color: DogamColors.meok)),
                Text(use.note, style: const TextStyle(fontSize: 14, height: 1.5, color: AppColors.muted)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _PlaceRow extends StatelessWidget {
  const _PlaceRow({required this.place});
  final ProductPlace place;

  @override
  Widget build(BuildContext context) {
    final kind = placeIcon(place.kind);
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.gold.withValues(alpha: 0.2)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          IconBadge(kind, size: 36),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(
                  spacing: 8,
                  runSpacing: 4,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Text(place.name, style: const TextStyle(fontWeight: FontWeight.w700, color: DogamColors.meok)),
                    Tag(place.kind, bg: kind.tone.soft, fg: kind.tone.ink),
                  ],
                ),
                const SizedBox(height: 2),
                Text(place.town, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                const SizedBox(height: 4),
                Text(place.note, style: const TextStyle(fontSize: 14, height: 1.5, color: AppColors.muted)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// 제철 띠 — 열두 칸 가운데 제철인 달을 금빛으로. 고른 달은 밑줄로 표시합니다.
class _SeasonStrip extends StatelessWidget {
  const _SeasonStrip({required this.months, required this.now});
  final List<int> months;
  final int now;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: '제철: ${seasonText(months)}',
      child: ExcludeSemantics(
        child: Row(
          children: [
            for (var m = 1; m <= 12; m++)
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 1.5),
                  child: Column(
                    children: [
                      Container(
                        height: 8,
                        decoration: BoxDecoration(
                          color: months.contains(m) ? DogamColors.gold : DogamColors.hanji.withValues(alpha: 0.15),
                          borderRadius: BorderRadius.circular(AppRadius.pill),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text('$m',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: months.contains(m) ? FontWeight.w700 : FontWeight.normal,
                            color: months.contains(m) ? DogamColors.gold : DogamColors.hanji.withValues(alpha: 0.4),
                            decoration: m == now ? TextDecoration.underline : null,
                            decorationColor: DogamColors.gold,
                          )),
                    ],
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
