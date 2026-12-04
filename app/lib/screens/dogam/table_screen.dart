// 06 즐기기 — 제주 술을 즐기는 두 갈래(웹의 /dogam/table).
//   오프라인(위): 제주 전통주를 맛볼 수 있는 축제 · 행사, 프로모션을 하는 곳(술 단추 · 그림 지도 · 시 별 사진 카드)
//   온라인(아래): 제주 술을 사거나 찾아보는 사이트
// 술 곁들이는 음식점은 01 나의 제주술 · 음식으로 찾기 아래(TablePlacesView)로 옮겼습니다.
// 실제 행사 하나 말고는 예시 자료라서, 화면은 enjoy.notice 를 늘 함께 보여 줍니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam_enjoy.dart';
import '../../dogam_icons.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'dogam_parts.dart';
import 'jeju_map_view.dart';
import 'table_places.dart';

class TableScreen extends StatelessWidget {
  const TableScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(DogamPageId.table);
    return DogamScaffold<TableController>(
      title: page.label,
      current: page.id,
      create: (api) => TableController(api: api),
      header: const [
        Gutter(top: 20, child: ChapterHead(mark: '06', title: '즐기기 · 제주 술을 만나는 곳', line: '가서 맛보고, 집에서 받아 보는 제주의 한 잔')),
      ],
      builder: (context, c, g) {
        final enjoy = c.enjoy;
        if (enjoy.isEmpty) {
          return const [
            Gutter(top: 16, child: Text('소개할 행사와 구매처를 준비하고 있어요.', style: TextStyle(color: AppColors.muted))),
          ];
        }
        final real = [for (final f in enjoy.festivals) if (!f.dummy) f];
        final examples = [for (final f in enjoy.festivals) if (f.dummy) f];
        final promos = c.places;
        final chosen = c.pickedPlace;
        return [
          Gutter(top: 16, child: DogamNotice(g.notice)),
          if (enjoy.notice.isNotEmpty) Gutter(top: 10, child: _ExampleNote(enjoy.notice)),

          const Gutter(top: 48, child: _PartHead(mark: 'I', eyebrow: '오프라인', title: '가서 맛보기', line: '제주 전통주를 맛볼 수 있는 축제 · 행사와 프로모션')),
          if (enjoy.festivals.isNotEmpty) ...[
            const Gutter(top: 28, child: _SectionTitle(Icons.calendar_month_outlined, '축제 · 행사')),
            for (final f in real) Gutter(top: 14, child: _RealFestival(f)),
            for (final f in examples) Gutter(top: 12, child: _ExampleFestival(f)),
          ],
          if (promos.isNotEmpty) ...[
            const Gutter(top: 44, child: _SectionTitle(Icons.local_offer_outlined, '제주 전통주 프로모션')),
            Gutter(
              top: 12,
              child: Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  PillButton(label: '모든 술', selected: c.drink.isEmpty, onTap: () => c.setDrink('')),
                  for (final name in c.drinkNames)
                    PillButton(
                      label: name,
                      icon: drinkIcon(g.drinks.firstWhere((d) => d.name == name).icon).glyph,
                      selected: c.drink == name,
                      onTap: () => c.setDrink(name),
                    ),
                ],
              ),
            ),
            Gutter(
              top: 16,
              child: JejuMapView(
                points: [for (final p in promos) MapPoint(id: p.id, name: p.name, lat: p.lat, lng: p.lng)],
                marker: MapMarker.sul,
                selected: c.picked,
                dimmed: (id) => !c.fits(promos.firstWhere((p) => p.id == id)),
                onPick: c.pick,
                highlight: chosen == null ? null : [chosen.region],
                label: '제주 전통주 프로모션을 하는 곳 지도',
              ),
            ),
            for (final group in promosByCity(promos)) ...[
              Gutter(top: 32, child: cityHead(group.city, group.list.length)),
              for (final p in group.list)
                Gutter(
                  top: 14,
                  child: _PromoCard(promo: p, here: p.id == c.picked, faded: !c.fits(p), onTap: () => c.pick(p.id)),
                ),
            ],
            const Gutter(
              top: 10,
              child: Text('표시는 마을 수준의 대략 위치예요. 지도의 술병이나 카드를 누르면 그 지역이 금빛으로 보여요.',
                  style: TextStyle(fontSize: 12, color: AppColors.muted)),
            ),
          ],

          const Gutter(top: 60, child: _PartHead(mark: 'II', eyebrow: '온라인', title: '집에서 받아 보기', line: '제주 술을 사거나 찾아보는 곳')),
          Gutter(top: 22, child: _BreweryBuy(g.company)),
          for (final s in enjoy.online) Gutter(top: 12, child: _SiteCard(s)),
          const SizedBox(height: 24),
        ];
      },
    );
  }
}

/// 실제 행사 하나 말고는 예시라는 안내(점선 금빛 상자).
class _ExampleNote extends StatelessWidget {
  const _ExampleNote(this.text);
  final String text;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        decoration: BoxDecoration(
          color: DogamColors.gold.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.gold.withValues(alpha: 0.5)),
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

/// 오프라인 · 온라인 머리 — 로마 숫자 · 작은 머리글 · 명조 제목. 장 머리보다 한 단계 작게.
class _PartHead extends StatelessWidget {
  const _PartHead({required this.mark, required this.eyebrow, required this.title, required this.line});
  final String mark;
  final String eyebrow;
  final String title;
  final String line;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.only(bottom: 10),
        decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: DogamColors.goldLine))),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text(mark, style: serifStyle(fontSize: 40, color: DogamColors.gold).copyWith(fontStyle: FontStyle.italic, height: 1)),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(eyebrow, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 1.3, color: DogamColors.gold)),
                  Text(title, style: serifStyle(fontSize: 24, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                  const SizedBox(height: 2),
                  Text(line, style: serifStyle(fontSize: 14, color: AppColors.muted, height: 1.5)),
                ],
              ),
            ),
          ],
        ),
      );
}

class _SectionTitle extends StatelessWidget {
  const _SectionTitle(this.icon, this.text);
  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) => Row(
        children: [
          Icon(icon, size: 20, color: DogamColors.gold),
          const SizedBox(width: 8),
          Text(text, style: serifStyle(fontSize: 19, fontWeight: FontWeight.w700, color: DogamColors.meok)),
        ],
      );
}

/// 무료 사진(CC0 · 퍼블릭 도메인 · 공공누리 1유형). 분위기용이라 출처를 사진 위에 작게 적습니다.
class _Photo extends StatelessWidget {
  const _Photo({required this.image, this.credit, this.fit = BoxFit.cover});
  final String image;
  final PhotoCredit? credit;
  final BoxFit fit;

  @override
  Widget build(BuildContext context) => SizedBox(
        child: Stack(
          fit: StackFit.expand,
          children: [
            ColoredBox(
              color: DogamColors.hanji,
              child: Image.asset(enjoyAsset(image), fit: fit, errorBuilder: (_, _, _) => const SizedBox.shrink()),
            ),
            if (credit != null)
              Positioned(
                right: 8,
                bottom: 6,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(color: DogamColors.meok.withValues(alpha: 0.6), borderRadius: BorderRadius.circular(4)),
                  child: Text('사진 ${credit!.author} · ${credit!.license}',
                      style: TextStyle(fontSize: 9, color: DogamColors.hanji.withValues(alpha: 0.85))),
                ),
              ),
          ],
        ),
      );
}

// 확인한 실제 행사 — 먹색 큰 카드(사진 위, 글 아래). 공식 포스터는 글자가 많아 잘리지 않게 한지색 바탕 위에 통째로 보여 줍니다.
class _RealFestival extends StatelessWidget {
  const _RealFestival(this.f);
  final EnjoyFestival f;

  @override
  Widget build(BuildContext context) {
    final soft = DogamColors.hanji.withValues(alpha: 0.8);
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(color: DogamColors.meok, borderRadius: BorderRadius.circular(AppRadius.card)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          AspectRatio(aspectRatio: 4 / 5, child: _Photo(image: f.image, credit: f.credit, fit: BoxFit.contain)),
          Padding(
            padding: const EdgeInsets.all(22),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(spacing: 6, children: [
                  const Tag('실제 행사', bg: DogamColors.gold, fg: DogamColors.meok),
                  if (f.status.isNotEmpty) Tag(f.status, bg: DogamColors.hanji.withValues(alpha: 0.12), fg: soft, bold: false),
                ]),
                const SizedBox(height: 12),
                Text(f.name, style: serifStyle(fontSize: 22, fontWeight: FontWeight.w700, color: DogamColors.hanji, height: 1.35)),
                const SizedBox(height: 10),
                Text(f.summary, style: serifStyle(fontSize: 15, color: soft, height: 1.7)),
                const SizedBox(height: 16),
                _row('언제', f.when, soft),
                const SizedBox(height: 6),
                _row('어디', f.place, soft),
                const SizedBox(height: 12),
                Wrap(spacing: 6, runSpacing: 6, children: [
                  for (final p in f.programs) Tag(p, bg: DogamColors.hanji.withValues(alpha: 0.1), fg: DogamColors.hanji, bold: false),
                ]),
                if (f.sourceUrl.isNotEmpty) ...[
                  const SizedBox(height: 16),
                  FilledButton.icon(
                    style: FilledButton.styleFrom(backgroundColor: DogamColors.gold, foregroundColor: DogamColors.meok),
                    onPressed: () => openOutside(f.sourceUrl),
                    icon: const Icon(Icons.north_east, size: 16),
                    label: Text('${f.source}에서 자세히 보기'),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _row(String label, String value, Color color) => Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(width: 40, child: Text(label, style: const TextStyle(fontSize: 14, color: DogamColors.goldLight))),
          Expanded(child: Text(value, style: TextStyle(fontSize: 14, height: 1.45, color: color))),
        ],
      );
}

// 예시 행사 — 한지 바탕 작은 카드(왼쪽 사진).
class _ExampleFestival extends StatelessWidget {
  const _ExampleFestival(this.f);
  final EnjoyFestival f;

  @override
  Widget build(BuildContext context) => Container(
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.goldFaint),
        ),
        child: IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              SizedBox(width: 110, child: _Photo(image: f.image)),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Tag('예시', bg: DogamColors.gold.withValues(alpha: 0.15), fg: DogamColors.bam),
                      const SizedBox(height: 6),
                      Text(f.name, style: serifStyle(fontSize: 16, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                      const SizedBox(height: 2),
                      Text('${f.when} · ${f.place}', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                      const SizedBox(height: 8),
                      Text(f.summary, style: const TextStyle(fontSize: 14, height: 1.55, color: AppColors.ink)),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      );
}

// 프로모션 카드: 위에 사진(종류 · 예시 꼬리표와 이름을 얹음), 가운데 마을 · 혜택, 아래에 기간과 대상 술.
class _PromoCard extends StatelessWidget {
  const _PromoCard({required this.promo, required this.here, required this.faded, required this.onTap});
  final EnjoyPromotion promo;
  final bool here;
  final bool faded;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Opacity(
      opacity: faded ? 0.4 : 1,
      child: Semantics(
        button: true,
        selected: here,
        child: Material(
          color: AppColors.surface,
          elevation: here ? 3 : 0,
          clipBehavior: Clip.antiAlias,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppRadius.card),
            side: BorderSide(color: here ? DogamColors.meok : DogamColors.goldFaint, width: here ? 2 : 1),
          ),
          child: InkWell(
            onTap: onTap,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                SizedBox(
                  height: 160,
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      _Photo(image: promo.image, credit: null),
                      const DecoratedBox(
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            begin: Alignment.bottomCenter,
                            end: Alignment.topCenter,
                            colors: [Color(0xB31C1A17), Color(0x00000000)],
                          ),
                        ),
                      ),
                      Positioned(
                        left: 12,
                        top: 12,
                        child: Wrap(spacing: 6, children: [
                          Tag(promo.kind, bg: DogamColors.hanji.withValues(alpha: 0.9)),
                          if (promo.dummy) Tag('예시', bg: DogamColors.meok.withValues(alpha: 0.7), fg: DogamColors.goldLight),
                        ]),
                      ),
                      Positioned(
                        left: 16,
                        right: 16,
                        bottom: 12,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(promo.region, style: const TextStyle(fontSize: 12, letterSpacing: 1, color: DogamColors.goldLight)),
                            Text(promo.name, style: serifStyle(fontSize: 18, fontWeight: FontWeight.w700, color: DogamColors.hanji)),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(promo.town, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                      const SizedBox(height: 10),
                      Container(
                        padding: const EdgeInsets.only(left: 10),
                        decoration: const BoxDecoration(border: Border(left: BorderSide(color: DogamColors.dongbaek, width: 2))),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Padding(
                              padding: EdgeInsets.only(top: 2),
                              child: Icon(Icons.card_giftcard, size: 16, color: DogamColors.dongbaek),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(promo.offer,
                                  style: serifStyle(fontSize: 15, fontWeight: FontWeight.w700, color: DogamColors.meok, height: 1.5)),
                            ),
                          ],
                        ),
                      ),
                      const Divider(color: DogamColors.goldFaint, height: 24),
                      Row(children: [
                        const Icon(Icons.calendar_month_outlined, size: 13, color: DogamColors.gold),
                        const SizedBox(width: 4),
                        Text(promo.period, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                      ]),
                      const SizedBox(height: 8),
                      labeledTags('대상 술', [for (final d in promo.drinks) Tag(d, bg: DogamColors.meok, fg: DogamColors.gold)]),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

// 온라인 맨 앞 — 이 도감의 양조장(탐라아라길) 구매 카드.
class _BreweryBuy extends StatelessWidget {
  const _BreweryBuy(this.company);
  final LocalCompany company;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.all(22),
        decoration: BoxDecoration(color: DogamColors.meok, borderRadius: BorderRadius.circular(AppRadius.card)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('이 도감의 양조장', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 1.3, color: DogamColors.goldLight)),
            const SizedBox(height: 6),
            Text(company.name, style: serifStyle(fontSize: 24, fontWeight: FontWeight.w700, color: DogamColors.hanji)),
            const SizedBox(height: 8),
            Text(company.nameStory, style: serifStyle(fontSize: 14, color: DogamColors.hanji.withValues(alpha: 0.75), height: 1.6)),
            const SizedBox(height: 16),
            BuyButton(company: company, dark: true),
            const SizedBox(height: 8),
            AgeNote(company: company, dark: true),
          ],
        ),
      );
}

// 온라인 사이트 카드. 주소가 없는 예시는 "준비 중"으로 흐리게, 누를 수 없게.
class _SiteCard extends StatelessWidget {
  const _SiteCard(this.site);
  final EnjoyOnline site;

  @override
  Widget build(BuildContext context) {
    final live = site.url.isNotEmpty;
    return Opacity(
      opacity: live ? 1 : 0.75,
      child: Material(
        color: AppColors.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadius.card),
          side: BorderSide(color: DogamColors.gold.withValues(alpha: live ? 0.5 : 0.35)),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.card),
          onTap: live ? () => openOutside(site.url) : null,
          child: Padding(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      width: 42,
                      height: 42,
                      decoration: const BoxDecoration(color: DogamColors.meok, shape: BoxShape.circle),
                      child: const Icon(Icons.language, size: 20, color: DogamColors.goldLight),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(site.name, style: serifStyle(fontSize: 17, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                          Text(site.kind, style: const TextStyle(fontSize: 12, color: DogamColors.gold)),
                        ],
                      ),
                    ),
                    live
                        ? const Icon(Icons.north_east, size: 20, color: DogamColors.gold)
                        : const Tag('준비 중', bg: AppColors.line, fg: AppColors.muted),
                  ],
                ),
                const SizedBox(height: 10),
                Text(site.note, style: const TextStyle(fontSize: 14, height: 1.55, color: AppColors.muted)),
                if (site.drinks.isNotEmpty) ...[
                  const SizedBox(height: 10),
                  Wrap(spacing: 6, runSpacing: 6, children: [for (final d in site.drinks) Tag(d, bold: false)]),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}
