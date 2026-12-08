// 06 즐기기 — 제주 술을 즐기는 두 갈래(웹의 /dogam/table).
//   오프라인(위): 제주 전통주를 맛볼 수 있는 축제 · 행사, 구매처 · 프로모션을 하는 음식점(갈래 · 술 단추 · 그림 지도 · 시 별 작은 카드)
//   카드를 누르면(지도 표시도 같음) 맨 아래 "자세히" 칸에 큰 사진 자리와 큰 글씨 설명이 펼쳐집니다. 사진이 없으면 "이미지 준비중".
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
        final counts = kindCounts(promos);
        return [
          Gutter(top: 16, child: DogamNotice(g.notice)),
          if (enjoy.notice.isNotEmpty) Gutter(top: 10, child: _ExampleNote(enjoy.notice)),

          const Gutter(top: 48, child: _PartHead(mark: 'I', eyebrow: '오프라인', title: '가서 맛보기', line: '제주 전통주를 맛볼 수 있는 축제 · 행사와 구매처 · 프로모션')),
          if (enjoy.festivals.isNotEmpty) ...[
            const Gutter(top: 28, child: _SectionTitle(Icons.calendar_month_outlined, '축제 · 행사')),
            for (final f in real) Gutter(top: 14, child: _RealFestival(f)),
            for (final f in examples) Gutter(top: 12, child: _ExampleFestival(f)),
          ],
          if (promos.isNotEmpty) ...[
            const Gutter(top: 44, child: _SectionTitle(Icons.storefront_outlined, '제주 전통주 구매처 & 프로모션')),
            Gutter(
              top: 12,
              child: Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final k in PlaceKind.values)
                    PillButton(
                      label: switch (k) { PlaceKind.all => '전체', PlaceKind.shop => '구매처', PlaceKind.promo => '프로모션' },
                      count: switch (k) { PlaceKind.all => counts.all, PlaceKind.shop => counts.shop, PlaceKind.promo => counts.promo },
                      selected: c.kind == k,
                      onTap: () => c.setKind(k),
                    ),
                ],
              ),
            ),
            Gutter(
              top: 10,
              child: Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  _DrinkPill(label: '모든 술', selected: c.drink.isEmpty, onTap: () => c.setDrink('')),
                  for (final name in c.drinkNames)
                    _DrinkPill(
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
                points: [
                  for (final p in promos)
                    MapPoint(id: p.id, name: p.name, lat: p.lat, lng: p.lng, kind: isShop(p) ? PlaceKind.shop : PlaceKind.promo),
                ],
                marker: MapMarker.sul,
                selected: c.picked,
                dimmed: (id) => !c.fits(promos.firstWhere((p) => p.id == id)),
                onPick: c.pick,
                highlight: chosen == null ? null : [chosen.region],
                label: '제주 전통주 구매처와 프로모션을 하는 곳 지도',
                legend: const _Legend(),
              ),
            ),
            for (final group in promosByCity(promos))
              if ((c.drink.isEmpty && c.kind == PlaceKind.all) || group.list.any(c.fits)) ...[
                Gutter(top: 28, child: cityHead(group.city, group.list.where(c.fits).length)),
                for (final p in group.list.where(c.fits))
                  Gutter(top: 10, child: _PromoCard(promo: p, here: p.id == c.picked, onTap: () => c.pick(p.id))),
              ],
            Gutter(
              top: 24,
              child: chosen == null
                  ? Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(AppRadius.card),
                        border: Border.all(color: DogamColors.gold.withValues(alpha: 0.4)),
                      ),
                      child: const Text('카드나 지도의 표시를 누르면, 이 자리에 큰 사진과 자세한 설명이 펼쳐져요.',
                          textAlign: TextAlign.center, style: TextStyle(fontSize: 13, color: AppColors.muted)),
                    )
                  : _DetailHost(promo: chosen),
            ),
            const Gutter(
              top: 10,
              child: Text('표시는 마을 수준의 대략 위치예요. 지도의 표시나 카드를 누르면 그 지역이 금빛으로 보여요.',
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
            const SizedBox(width: 22),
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
            if (image.isEmpty)
              const _ImagePending(small: true)
            else
              ColoredBox(
                color: DogamColors.hanji,
                child: Image.asset(enjoyAsset(image), fit: fit, errorBuilder: (_, _, _) => const _ImagePending(small: true)),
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
          SizedBox(height: 240, child: _Photo(image: f.image, credit: f.credit, fit: BoxFit.contain)),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(spacing: 6, children: [
                  const Tag('실제 행사', bg: DogamColors.gold, fg: DogamColors.meok),
                  if (f.status.isNotEmpty) Tag(f.status, bg: DogamColors.hanji.withValues(alpha: 0.12), fg: soft, bold: false),
                ]),
                const SizedBox(height: 12),
                Text(f.name, style: serifStyle(fontSize: 18, fontWeight: FontWeight.w700, color: DogamColors.hanji, height: 1.35)),
                const SizedBox(height: 10),
                Text(f.summary, style: serifStyle(fontSize: 13, color: soft, height: 1.6)),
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
          SizedBox(width: 40, child: Text(label, style: const TextStyle(fontSize: 13, color: DogamColors.goldLight))),
          Expanded(child: Text(value, style: TextStyle(fontSize: 13, height: 1.45, color: color))),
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
              SizedBox(width: 96, child: _Photo(image: f.image)),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(11),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Tag('예시', bg: DogamColors.gold.withValues(alpha: 0.15), fg: DogamColors.bam),
                      const SizedBox(height: 6),
                      Text(f.name, style: serifStyle(fontSize: 14.5, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                      const SizedBox(height: 2),
                      Text('${f.when} · ${f.place}', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                      const SizedBox(height: 8),
                      Text(f.summary, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12.5, height: 1.5, color: AppColors.ink)),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      );
}

// 사진이 없는 곳에 두는 "이미지 준비중" — 한지빛 바탕에 점선 상자.
class _ImagePending extends StatelessWidget {
  const _ImagePending({this.small = false});
  final bool small;

  @override
  Widget build(BuildContext context) => Semantics(
        label: '이미지 준비중',
        child: ColoredBox(
          color: DogamColors.hanji,
          child: Center(
            child: Container(
              padding: EdgeInsets.symmetric(horizontal: small ? 14 : 40, vertical: small ? 10 : 24),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(AppRadius.card),
                border: Border.all(color: DogamColors.gold.withValues(alpha: 0.5)),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.image_not_supported_outlined, size: small ? 22 : 34, color: DogamColors.gold.withValues(alpha: 0.8)),
                  const SizedBox(height: 6),
                  Text('이미지 준비중', style: TextStyle(fontSize: small ? 12 : 14, color: DogamColors.gold.withValues(alpha: 0.9))),
                ],
              ),
            ),
          ),
        ),
      );
}

// 술 단추(작게) — 갈래 단추보다 한 단계 옅게.
class _DrinkPill extends StatelessWidget {
  const _DrinkPill({required this.label, required this.selected, required this.onTap, this.icon});
  final String label;
  final bool selected;
  final VoidCallback onTap;
  final String? icon;

  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        selected: selected,
        child: Material(
          color: selected ? DogamColors.gold.withValues(alpha: 0.15) : Colors.transparent,
          shape: StadiumBorder(side: BorderSide(color: selected ? DogamColors.gold : DogamColors.goldFaint)),
          child: InkWell(
            customBorder: const StadiumBorder(),
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                if (icon != null) ...[DogamGlyph(icon!, size: 14, color: DogamColors.gold), const SizedBox(width: 4)],
                Text(label,
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: selected ? DogamColors.meok : AppColors.muted)),
              ]),
            ),
          ),
        ),
      );
}

/// 지도 오른쪽 아래 범례(세로로) — 구매처(금빛 상점) · 프로모션 음식점(동백빛 수저).
class _Legend extends StatelessWidget {
  const _Legend();

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(6, 6, 12, 6),
        decoration: BoxDecoration(
          color: DogamColors.hanji.withValues(alpha: 0.95),
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.goldLine),
        ),
        child: const Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(mainAxisSize: MainAxisSize.min, children: [
            _KindDot(shop: true, size: 22),
            SizedBox(width: 5),
            Text('구매처', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: DogamColors.meok)),
          ]),
          SizedBox(height: 5),
          Row(mainAxisSize: MainAxisSize.min, children: [
            _KindDot(shop: false, size: 22),
            SizedBox(width: 5),
            Text('프로모션 음식점', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: DogamColors.meok)),
          ]),
        ]),
      );
}

/// 갈래 그림 동그라미 — 금빛 상점 / 동백빛 수저(지도 표시 · 카드 · 자세히 칸 모두 같은 그림).
class _KindDot extends StatelessWidget {
  const _KindDot({required this.shop, required this.size});
  final bool shop;
  final double size;

  @override
  Widget build(BuildContext context) => Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          color: shop ? DogamColors.gold : DogamColors.dongbaek,
          shape: BoxShape.circle,
          border: Border.all(color: Colors.white, width: 2),
        ),
        child: Icon(shop ? Icons.storefront_outlined : Icons.restaurant, size: size * 0.5, color: Colors.white),
      );
}

String _plain(String text) => text.replaceAll(' (예시)', '');

// 작은 카드: 왼쪽 갈래 그림, 오른쪽에 갈래 · 이름 · 마을과 기간 · 혜택 한 줄. 사진은 자세히 칸에서만 보입니다.
class _PromoCard extends StatelessWidget {
  const _PromoCard({required this.promo, required this.here, required this.onTap});
  final EnjoyPromotion promo;
  final bool here;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final shop = isShop(promo);
    final accent = shop ? DogamColors.gold : DogamColors.dongbaek;
    return Semantics(
      button: true,
      selected: here,
      child: Material(
        color: AppColors.surface,
        elevation: here ? 3 : 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadius.card),
          side: BorderSide(color: here ? DogamColors.meok : DogamColors.goldFaint, width: here ? 2 : 1),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.card),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Row(
              children: [
                _KindDot(shop: shop, size: 44),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text.rich(
                        TextSpan(children: [
                          TextSpan(text: shop ? '구매처' : '프로모션', style: TextStyle(fontWeight: FontWeight.w700, color: accent)),
                          if (promo.dummy) const TextSpan(text: '  예시', style: TextStyle(color: AppColors.muted)),
                        ]),
                        style: const TextStyle(fontSize: 11),
                      ),
                      Text(_plain(promo.name),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: serifStyle(fontSize: 15, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                      Text('${promo.town} · ${_plain(promo.period)}',
                          maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11.5, color: AppColors.muted)),
                      const SizedBox(height: 4),
                      Container(
                        padding: const EdgeInsets.only(left: 8),
                        decoration: BoxDecoration(border: Border(left: BorderSide(color: accent, width: 2))),
                        child: Text(promo.offer,
                            style: serifStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: DogamColors.meok, height: 1.4)),
                      ),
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

// 자세히 칸 — 고른 곳이 바뀌면 화면이 그 칸까지 부드럽게 내려갑니다.
class _DetailHost extends StatefulWidget {
  const _DetailHost({required this.promo});
  final EnjoyPromotion promo;

  @override
  State<_DetailHost> createState() => _DetailHostState();
}

class _DetailHostState extends State<_DetailHost> {
  final _key = GlobalKey();

  void _reveal() => WidgetsBinding.instance.addPostFrameCallback((_) {
        final ctx = _key.currentContext;
        if (ctx != null && ctx.mounted) {
          Scrollable.ensureVisible(ctx, duration: const Duration(milliseconds: 350), alignment: 0.1, curve: Curves.easeOut);
        }
      });

  @override
  void initState() {
    super.initState();
    _reveal();
  }

  @override
  void didUpdateWidget(_DetailHost old) {
    super.didUpdateWidget(old);
    if (old.promo.id != widget.promo.id) _reveal();
  }

  @override
  Widget build(BuildContext context) => KeyedSubtree(key: _key, child: _PromoDetail(promo: widget.promo));
}

// 위에 큰 사진 자리(없으면 이미지 준비중), 아래에 큰 이름 · 혜택 · 설명 · 기간 · 시간 · 쉬는 날 · 대상 술.
class _PromoDetail extends StatelessWidget {
  const _PromoDetail({required this.promo});
  final EnjoyPromotion promo;

  @override
  Widget build(BuildContext context) {
    final shop = isShop(promo);
    final accent = shop ? DogamColors.gold : DogamColors.dongbaek;
    final facts = <(IconData, String)>[
      (Icons.calendar_month_outlined, '기간 · ${_plain(promo.period)}'),
      if (promo.hours.isNotEmpty) (Icons.schedule, '시간 · ${_plain(promo.hours)}'),
      if (promo.closed.isNotEmpty) (Icons.event_busy_outlined, '쉬는 날 · ${_plain(promo.closed)}'),
    ];
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.meok, width: 2),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          AspectRatio(aspectRatio: 16 / 10, child: _Photo(image: promo.image, credit: promo.credit)),
          Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(children: [
                  _KindDot(shop: shop, size: 36),
                  const SizedBox(width: 10),
                  Text(shop ? '구매처' : '프로모션 음식점', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: accent)),
                  if (promo.dummy) const Text('   예시', style: TextStyle(fontSize: 13, color: AppColors.muted)),
                ]),
                const SizedBox(height: 14),
                Text(_plain(promo.name), style: serifStyle(fontSize: 26, fontWeight: FontWeight.w700, color: DogamColors.meok, height: 1.3)),
                const SizedBox(height: 4),
                Text('${promo.town} · ${promo.region}', style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                const SizedBox(height: 16),
                Container(
                  padding: const EdgeInsets.only(left: 12),
                  decoration: BoxDecoration(border: Border(left: BorderSide(color: accent, width: 3))),
                  child: Text(promo.offer, style: serifStyle(fontSize: 18, fontWeight: FontWeight.w700, color: DogamColors.meok, height: 1.5)),
                ),
                if (promo.detail.isNotEmpty) ...[
                  const SizedBox(height: 14),
                  Text(promo.detail, style: const TextStyle(fontSize: 15, height: 1.8, color: AppColors.muted)),
                ],
                const Divider(color: DogamColors.goldFaint, height: 30),
                for (final f in facts)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 6),
                    child: Row(children: [
                      Icon(f.$1, size: 15, color: DogamColors.gold),
                      const SizedBox(width: 6),
                      Expanded(child: Text(f.$2, style: const TextStyle(fontSize: 14, color: DogamColors.meok))),
                    ]),
                  ),
                const SizedBox(height: 6),
                labeledTags('대상 술', [for (final d in promo.drinks) Tag(d, bg: DogamColors.meok, fg: DogamColors.gold)]),
              ],
            ),
          ),
        ],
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
