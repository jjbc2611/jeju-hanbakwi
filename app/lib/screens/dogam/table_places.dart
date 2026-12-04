// 술 곁들이는 음식점 — 술 단추 · 그림 지도 · 시 별 카드(웹의 components/local/TablePlaces.tsx).
// 예전 06 즐기기 화면의 본문을 옮겨, 지금은 나의 제주술 · 음식으로 찾기 아래 "곁들이는 곳"에서 씁니다.
// [food] 를 주면 그 음식을 내는 곳에 "이 음식이 있어요"를 붙이고 앞에 세웁니다. 처음 술은 [initialDrink](고른 짝의 술).
// 음식을 바꾸면 바깥에서 key 를 바꿔 새로 만들므로, 술도 다시 그 짝의 술로 돌아갑니다.

import 'package:flutter/material.dart';

import '../../dogam.dart';
import '../../dogam_enjoy.dart';
import '../../dogam_icons.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'dogam_parts.dart';
import 'jeju_map_view.dart';

class TablePlacesView extends StatefulWidget {
  const TablePlacesView({super.key, required this.guide, this.food, this.initialDrink = ''});
  final LocalGuide guide;
  final String? food;
  final String initialDrink;

  @override
  State<TablePlacesView> createState() => _TablePlacesViewState();
}

class _TablePlacesViewState extends State<TablePlacesView> {
  late String drink = widget.initialDrink;
  String? picked;

  @override
  Widget build(BuildContext context) {
    final g = widget.guide;
    final food = widget.food;
    final places = food == null ? g.restaurants : placesForFood(g.restaurants, food, drink);
    if (places.isEmpty) {
      return const Text('소개할 음식점을 준비하고 있어요.', style: TextStyle(color: AppColors.muted));
    }
    // 고른 음식을 내는 곳은 술이 달라도 흐리게 하지 않습니다(그 음식을 맛볼 수 있는 곳이라)
    bool fits(LocalRestaurant r) => drink.isEmpty || r.drinks.contains(drink) || (food != null && r.dishes.contains(food));
    LocalRestaurant? chosen;
    for (final r in places) {
      if (r.id == picked) chosen = r;
    }
    void pick(String id) => setState(() => picked = picked == id ? null : id);
    final cities = [...enjoyCities];
    if (food != null) {
      int count(String city) => places.where((r) => r.area == city && fits(r)).length;
      cities.sort((a, b) => count(b) - count(a));
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Text('가게 하나하나가 아니라 음식점 거리 · 시장 · 포구 단위로 소개합니다. 여는 때와 메뉴는 가기 전에 확인하세요.',
            style: TextStyle(fontSize: 13, color: AppColors.muted)),
        const SizedBox(height: 14),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            PillButton(label: '모든 술', selected: drink.isEmpty, onTap: () => setState(() => drink = '')),
            for (final name in drinksWithTables(g.drinks, places))
              PillButton(
                label: name,
                icon: drinkIcon(g.drinks.firstWhere((d) => d.name == name).icon).glyph,
                selected: drink == name,
                onTap: () => setState(() => drink = name),
              ),
          ],
        ),
        const SizedBox(height: 16),
        JejuMapView(
          points: [for (final r in places) MapPoint(id: r.id, name: r.name, lat: r.lat, lng: r.lng)],
          marker: MapMarker.food,
          selected: picked,
          dimmed: (id) => !fits(places.firstWhere((r) => r.id == id)),
          onPick: pick,
          highlight: chosen == null ? null : [chosen.region],
          label: '술 곁들이는 음식점 지도',
        ),
        for (final city in cities)
          if (places.any((r) => r.area == city)) ...[
            const SizedBox(height: 24),
            cityHead(city, places.where((r) => r.area == city).length),
            for (final r in places.where((r) => r.area == city)) ...[
              const SizedBox(height: 10),
              _PlaceCard(
                place: r,
                here: r.id == picked,
                faded: !fits(r),
                hasFood: food != null && r.dishes.contains(food),
                onTap: () => pick(r.id),
              ),
            ],
          ],
      ],
    );
  }
}

/// 시 이름 머리(제주시 · 서귀포시 + 몇 곳). 즐기기의 프로모션도 같은 머리를 씁니다.
Widget cityHead(String city, int count) => Container(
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

/// 꼬리표 한 줄(왼쪽 작은 이름 + 꼬리표들). 음식점 · 프로모션 카드가 함께 씁니다.
Widget labeledTags(String label, List<Widget> tags) => Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 72,
          child: Padding(
            padding: const EdgeInsets.only(top: 3),
            child: Text(label, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.muted)),
          ),
        ),
        Expanded(child: Wrap(spacing: 6, runSpacing: 6, children: tags)),
      ],
    );

// 음식점 카드: 위에 종류 · 지역, 가운데 이름과 이야기, 아래에 대표 음식(한지)과 어울리는 술(먹색) 꼬리표.
class _PlaceCard extends StatelessWidget {
  const _PlaceCard({required this.place, required this.here, required this.faded, required this.hasFood, required this.onTap});
  final LocalRestaurant place;
  final bool here;
  final bool faded;
  final bool hasFood;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final kind = placeIcon(place.kind);
    return Opacity(
      opacity: faded ? 0.4 : 1,
      child: Semantics(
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
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      IconBadge(kind, size: 36),
                      const SizedBox(width: 10),
                      Text(place.kind,
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: DogamColors.gold)),
                      if (hasFood) ...[
                        const SizedBox(width: 8),
                        const Tag('이 음식이 있어요', bg: DogamColors.meok, fg: DogamColors.goldLight),
                      ],
                      const Spacer(),
                      Tag(place.region, bg: DogamColors.gold.withValues(alpha: 0.15), fg: DogamColors.gold),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Text(place.name, style: serifStyle(fontSize: 19, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                  Text(place.town, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                  const SizedBox(height: 6),
                  Text(place.note, style: const TextStyle(fontSize: 14, height: 1.5, color: AppColors.muted)),
                  const Divider(color: DogamColors.goldFaint, height: 24),
                  labeledTags('대표 음식', [for (final d in place.dishes) Tag(d)]),
                  const SizedBox(height: 8),
                  labeledTags('어울리는 술', [for (final d in place.drinks) Tag(d, bg: DogamColors.meok, fg: DogamColors.gold)]),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
