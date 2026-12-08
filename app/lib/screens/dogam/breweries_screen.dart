// 05 경험하기 — 양조장 찾아가기(웹의 /dogam/breweries).
// 섬을 열세 지역으로 나눈 그림 지도 위에 양조장을 양조 설비 그림으로 올렸습니다.
// 지도 밑 "술 종류로 보기" 단추로 고르면, 그 술을 빚지 않는 양조장은 지도에서 흐려지고 목록에서 빠집니다.
// 아래 목록은 제주시(왼쪽) · 서귀포시(오른쪽) 두 줄로 나누고(좁은 폰은 위아래), 양조장마다 빚는 술을 짧은 꼬리표(그림 · 이름 · 종류)로 적되
// 셋 넘게 빚으면 둘째 꼬리표에 "외 N종"을 붙입니다. 방문 · 체험이 되는 양조장은 그림 왼쪽 위에 발자국을 겹칩니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam.dart';
import '../../dogam_icons.dart';
import '../../jeju_map.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'brewery_mark.dart';
import 'dogam_parts.dart';
import 'jeju_map_view.dart';

class BreweriesScreen extends StatelessWidget {
  const BreweriesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(DogamPageId.breweries);
    return DogamScaffold<BreweriesController>(
      title: page.label,
      current: page.id,
      create: (api) => BreweriesController(api: api),
      header: const [
        Gutter(top: 20, child: ChapterHead(mark: '05', title: '경험하기 · 양조장 찾아가기', line: '술이 익어 가는 마을로')),
      ],
      builder: (context, c, g) {
        if (c.breweries.isEmpty) {
          return const [
            Gutter(top: 16, child: Text('소개할 양조장을 준비하고 있어요.', style: TextStyle(color: AppColors.muted))),
          ];
        }
        final chosen = c.pickedBrewery;
        return [
          Gutter(top: 16, child: DogamNotice(g.notice)),
          Gutter(
            top: 16,
            child: JejuMapView(
              points: [for (final b in c.breweries) MapPoint(id: b.id, name: b.name, lat: b.lat, lng: b.lng, visit: b.visit.isNotEmpty)],
              marker: MapMarker.brewery,
              selected: c.picked,
              dimmed: (id) => !c.makes(c.breweries.firstWhere((b) => b.id == id)),
              onPick: c.pick,
              highlight: chosen == null ? null : [regionOf(chosen.town, chosen.area)],
              label: '양조장 지도',
              legend: const _VisitLegend(),
            ),
          ),
          if (chosen != null) Gutter(top: 12, child: _Detail(brewery: chosen)),
          Gutter(
            top: 20,
            child: Wrap(
              crossAxisAlignment: WrapCrossAlignment.end,
              spacing: 10,
              runSpacing: 2,
              children: [
                Text('술 종류로 보기', style: serifStyle(fontSize: 17, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                const Text('고른 술을 빚는 양조장만 지도와 목록에 남습니다', style: TextStyle(fontSize: 12, color: AppColors.muted)),
              ],
            ),
          ),
          Gutter(
            top: 10,
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _DrinkChip(label: '전체', count: c.breweries.length, selected: c.drink.isEmpty, onTap: () => c.setDrink('')),
                for (final f in c.filters)
                  _DrinkChip(
                    label: f.label,
                    icon: f.icon,
                    count: f.count,
                    selected: c.drink == f.name,
                    onTap: () => c.setDrink(f.name),
                  ),
              ],
            ),
          ),
          Gutter(
            top: 24,
            // 넓으면 제주시는 왼쪽 · 서귀포시는 오른쪽, 폰처럼 좁으면 위아래로
            child: LayoutBuilder(builder: (context, box) {
              final sections = <Widget>[
                for (final city in BreweriesController.cities)
                  // 술을 고른 뒤 그 시에 남는 양조장이 없으면 시 제목째 숨깁니다
                  if (c.drink.isEmpty || c.breweries.any((b) => b.area == city && c.makes(b)))
                    _CitySection(
                      city: city,
                      list: [for (final b in c.breweries) if (b.area == city && c.makes(b)) b],
                      empty: !c.breweries.any((b) => b.area == city),
                      drinks: g.drinks,
                      chosen: c.drink,
                      picked: c.picked,
                      onPick: c.pick,
                    ),
              ];
              if (box.maxWidth < 720) {
                return Column(children: [for (var i = 0; i < sections.length; i++) ...[if (i > 0) const SizedBox(height: 24), sections[i]]]);
              }
              return Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (var i = 0; i < sections.length; i++) ...[if (i > 0) const SizedBox(width: 24), Expanded(child: sections[i])],
                ],
              );
            }),
          ),
        ];
      },
    );
  }
}

/// 지도 오른쪽 아래 범례 — 양조장 그림에 발자국이 겹친 모습과 뜻(탐방 · 체험이 되는 양조장).
class _VisitLegend extends StatelessWidget {
  const _VisitLegend();

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(12, 8, 14, 8),
        decoration: BoxDecoration(
          color: DogamColors.hanji.withValues(alpha: 0.95),
          borderRadius: BorderRadius.circular(AppRadius.card),
          border: Border.all(color: DogamColors.goldLine),
        ),
        child: const Row(mainAxisSize: MainAxisSize.min, children: [
          Stack(clipBehavior: Clip.none, children: [
            BreweryMark(size: 28),
            Positioned(left: -6, top: -6, child: FootprintBadge(size: 16)),
          ]),
          SizedBox(width: 10),
          Text('탐방 · 체험 가능 양조장', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: DogamColors.meok)),
        ]),
      );
}

/// 술 종류 단추 — 술 그림(그 술 색) · 짧은 이름 · 빚는 양조장 수.
class _DrinkChip extends StatelessWidget {
  const _DrinkChip({required this.label, required this.count, required this.selected, required this.onTap, this.icon});
  final String label;
  final String? icon;
  final int count;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final entry = icon == null ? null : drinkIcon(icon!);
    return Semantics(
      button: true,
      selected: selected,
      child: Material(
        color: selected ? DogamColors.meok : DogamColors.hanji,
        shape: StadiumBorder(side: BorderSide(color: selected ? DogamColors.meok : DogamColors.goldLine)),
        child: InkWell(
          customBorder: const StadiumBorder(),
          onTap: onTap,
          child: Padding(
            padding: EdgeInsets.fromLTRB(entry == null ? 14 : 5, 5, 14, 5),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (entry != null) ...[
                  _DrinkDot(entry: entry, size: 26),
                  const SizedBox(width: 6),
                ],
                Text(label,
                    style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: selected ? DogamColors.hanji : DogamColors.meok)),
                const SizedBox(width: 6),
                Text('$count', style: TextStyle(fontSize: 12, color: selected ? DogamColors.hanji.withValues(alpha: 0.8) : AppColors.muted)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 술 그림 동그라미(흰색 위에 그 술의 옅은 바탕 + 진한 그림).
class _DrinkDot extends StatelessWidget {
  const _DrinkDot({required this.entry, required this.size});
  final IconEntry entry;
  final double size;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(color: Color.alphaBlend(entry.tone.soft, Colors.white), shape: BoxShape.circle),
      alignment: Alignment.center,
      child: entry.draw(size * 0.55),
    );
  }
}

/// 시 하나의 칸 — 시 제목과 그 시의 양조장 줄들.
class _CitySection extends StatelessWidget {
  const _CitySection({
    required this.city,
    required this.list,
    required this.empty,
    required this.drinks,
    required this.chosen,
    required this.picked,
    required this.onPick,
  });
  final String city;
  final List<Brewery> list;
  final bool empty;
  final List<LocalDrink> drinks;
  final String chosen;
  final String? picked;
  final void Function(String id) onPick;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _CityHead(city: city, count: list.length),
        for (final b in list)
          Padding(
            padding: const EdgeInsets.only(top: 8),
            child: _BreweryRow(brewery: b, drinks: drinks, chosen: chosen, here: b.id == picked, onTap: () => onPick(b.id)),
          ),
        if (empty)
          const Padding(padding: EdgeInsets.only(top: 8), child: Text('아직 소개한 양조장이 없어요.', style: TextStyle(color: AppColors.muted))),
      ],
    );
  }
}

class _CityHead extends StatelessWidget {
  const _CityHead({required this.city, required this.count});
  final String city;
  final int count;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.only(bottom: 6),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: DogamColors.goldLine))),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Text(city, style: serifStyle(fontSize: 19, fontWeight: FontWeight.w700, color: DogamColors.meok)),
          const SizedBox(width: 10),
          Text('$count곳', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
        ],
      ),
    );
  }
}

/// 양조장 한 줄: 그림 · 이름 · 마을과 지역, 그리고 빚는 술 꼬리표(넓으면 오른쪽, 폰처럼 좁으면 아래 줄 오른쪽).
class _BreweryRow extends StatelessWidget {
  const _BreweryRow({required this.brewery, required this.drinks, required this.chosen, required this.here, required this.onTap});
  final Brewery brewery;
  final List<LocalDrink> drinks;
  final String chosen;
  final bool here;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final who = Row(
      children: [
        Stack(clipBehavior: Clip.none, children: [
          const BreweryMark(size: 44),
          if (brewery.visit.isNotEmpty) const Positioned(left: -4, top: -4, child: FootprintBadge(size: 20)),
        ]),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(brewery.name,
                  overflow: TextOverflow.ellipsis,
                  style: serifStyle(fontSize: 16, fontWeight: FontWeight.w700, color: here ? DogamColors.hanji : DogamColors.meok)),
              Text('${brewery.town} · ${regionOf(brewery.town, brewery.area)}',
                  style: TextStyle(fontSize: 12, color: here ? DogamColors.hanji.withValues(alpha: 0.7) : AppColors.muted)),
            ],
          ),
        ),
      ],
    );
    // 꼬리표는 둘까지 — 고른 술은 늘 앞에 두고, 나머지는 둘째 꼬리표 안의 "외 N종"
    final ordered = [...brewery.drinks]..sort((a, b) => (chosen == b ? 1 : 0) - (chosen == a ? 1 : 0));
    final shown = ordered.take(2).toList();
    final tags = Wrap(
      spacing: 6,
      runSpacing: 6,
      alignment: WrapAlignment.end,
      children: [
        for (var i = 0; i < shown.length; i++)
          _DrinkTag(
            name: shown[i],
            drink: _drink(shown[i]),
            lit: chosen == shown[i],
            // 셋 넘게 빚으면 둘째 꼬리표 안에 "외 (전체 − 2)종"
            more: i == shown.length - 1 ? brewery.drinks.length - shown.length : 0,
          ),
      ],
    );
    return Semantics(
      button: true,
      selected: here,
      child: Material(
        color: here ? DogamColors.meok : AppColors.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadius.card),
          side: BorderSide(color: here ? DogamColors.meok : DogamColors.goldFaint),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.card),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: LayoutBuilder(
              builder: (context, box) => box.maxWidth >= 560
                  ? Row(children: [Expanded(child: who), const SizedBox(width: 12), tags])
                  : Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [who, const SizedBox(height: 10), Align(alignment: Alignment.centerRight, child: tags)],
                    ),
            ),
          ),
        ),
      ),
    );
  }

  LocalDrink? _drink(String name) {
    for (final d in drinks) {
      if (d.name == name) return d;
    }
    return null;
  }
}

/// 빚는 술 꼬리표 — 술 그림 · 짧은 이름 · 종류 한 낱말. 도감에 없는 술이면 이름만. 고른 술은 금빛 테두리.
class _DrinkTag extends StatelessWidget {
  const _DrinkTag({required this.name, required this.drink, required this.lit, this.more = 0});
  final String name;
  final LocalDrink? drink;
  final bool lit;
  final int more; // 이 양조장이 더 빚는 술 수 — 0 이면 적지 않음

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(4, 4, 12, 4),
      decoration: BoxDecoration(
        color: lit ? Colors.white : AppColors.sand,
        borderRadius: BorderRadius.circular(AppRadius.pill),
        border: Border.all(color: lit ? DogamColors.gold : DogamColors.goldFaint),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          _DrinkDot(entry: drinkIcon(drink?.icon ?? ''), size: 24),
          const SizedBox(width: 6),
          Text(shortDrinkName(name), style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: DogamColors.meok)),
          if (drink != null) ...[
            const SizedBox(width: 5),
            Text(kindWord(drink!.kind), style: const TextStyle(fontSize: 11, color: AppColors.muted)),
          ],
          if (more > 0) ...[
            const SizedBox(width: 6),
            Text('외 $more종', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.muted)),
          ],
        ],
      ),
    );
  }
}

class _Detail extends StatelessWidget {
  const _Detail({required this.brewery});
  final Brewery brewery;

  @override
  Widget build(BuildContext context) {
    final b = brewery;
    // 주소 · 전화 · 누리집 가운데 하나라도 있으면 방문 정보 칸을 보입니다(웹과 같음)
    final known = b.address.isNotEmpty || b.phone.isNotEmpty || b.url.isNotEmpty;
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldLine),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const BreweryMark(size: 56),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('${brewery.area} · ${regionOf(brewery.town, brewery.area)} · ${brewery.town}',
                        style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                    Text(brewery.name,
                        style: serifStyle(fontSize: 20, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(brewery.note, style: const TextStyle(fontSize: 14, color: AppColors.muted)),
          if (b.products.isNotEmpty) ...[
            const SizedBox(height: 14),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                Text('대표 술', style: serifStyle(fontSize: 14, fontWeight: FontWeight.w600, color: DogamColors.gold)),
                for (final p in b.products)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(AppRadius.pill),
                      border: Border.all(color: DogamColors.goldFaint),
                    ),
                    child: Text(p, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: DogamColors.meok)),
                  ),
              ],
            ),
          ],
          if (known) ...[
            const SizedBox(height: 14),
            const Divider(height: 1, color: DogamColors.goldLine),
            const SizedBox(height: 10),
            if (b.address.isNotEmpty)
              _InfoRow(icon: Icons.place_outlined, label: '주소', text: b.address, onTap: () => openOutside(addressMapLink(b.address))),
            if (b.phone.isNotEmpty)
              _InfoRow(icon: Icons.phone_outlined, label: '전화', text: b.phone, onTap: () => openOutside(telLink(b.phone))),
            if (b.url.isNotEmpty)
              _InfoRow(icon: Icons.language, label: '누리집', text: siteLabel(b.url), onTap: () => openOutside(b.url)),
            if (b.visit.isNotEmpty) _InfoRow(icon: Icons.directions_walk, label: '방문', text: b.visit),
          ],
          const SizedBox(height: 10),
          Text(
            known ? '주소 · 연락처는 공개 자료를 모은 것이라 바뀔 수 있어요. 가기 전에 꼭 전화나 지도로 확인하세요.' : '주소 · 연락처는 아직 모으지 못했어요.',
            style: const TextStyle(fontSize: 12, color: AppColors.muted),
          ),
          TextButton.icon(
            style: TextButton.styleFrom(foregroundColor: AppColors.secondary, padding: EdgeInsets.zero),
            onPressed: () => openOutside(osmLink(brewery.lat, brewery.lng)),
            icon: const Icon(Icons.place_outlined, size: 16),
            label: const Text('대략의 위치 보기'),
          ),
        ],
      ),
    );
  }
}

/// 상세 카드의 한 줄 — 그림 · 이름표 · 내용. 누를 수 있으면(지도 · 전화 · 누리집) 밑줄 없이 진한 색으로.
class _InfoRow extends StatelessWidget {
  const _InfoRow({required this.icon, required this.label, required this.text, this.onTap});
  final IconData icon;
  final String label;
  final String text;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final row = Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(padding: const EdgeInsets.only(top: 2), child: Icon(icon, size: 15, color: DogamColors.gold)),
          const SizedBox(width: 8),
          SizedBox(width: 52, child: Text(label, style: const TextStyle(fontSize: 13, color: AppColors.muted))),
          Expanded(
            child: Text(text,
                style: TextStyle(fontSize: 13, color: DogamColors.meok, fontWeight: onTap == null ? FontWeight.w400 : FontWeight.w600)),
          ),
        ],
      ),
    );
    if (onTap == null) return row;
    return Semantics(link: true, child: InkWell(onTap: onTap, child: row));
  }
}
