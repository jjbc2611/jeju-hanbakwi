// 05 즐기기 — 제주 술을 곁들이기 좋은 음식점(웹의 /dogam/table).
// 가게 하나하나가 아니라 음식점 거리 · 시장 · 포구 단위로 소개합니다(가게 이름은 확인한 뒤에 더합니다).
// 술 단추로 거르면 그 술과 어울리는 곳만 또렷해지고, 지도의 수저 표시나 카드를 누르면 그 지역이 금빛으로 칠해집니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam_icons.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'dogam_parts.dart';
import 'jeju_map_view.dart';

class TableScreen extends StatelessWidget {
  const TableScreen({super.key});

  static const _cities = ['제주시', '서귀포시'];

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(DogamPageId.table);
    return DogamScaffold<TableController>(
      title: page.label,
      current: page.id,
      create: (api) => TableController(api: api),
      header: const [
        Gutter(top: 20, child: ChapterHead(mark: '05', title: '즐기기 · 술 곁들이는 음식점', line: '제주의 맛 곁에 놓일 한 잔')),
      ],
      builder: (context, c, g) {
        final places = c.places;
        if (places.isEmpty) {
          return const [
            Gutter(top: 16, child: Text('소개할 음식점을 준비하고 있어요.', style: TextStyle(color: AppColors.muted))),
          ];
        }
        final chosen = c.pickedPlace;
        return [
          Gutter(top: 16, child: DogamNotice(g.notice)),
          const Gutter(
            top: 10,
            child: Text('가게 하나하나가 아니라 음식점 거리 · 시장 · 포구 단위로 소개합니다. 여는 때와 메뉴는 가기 전에 확인하세요.',
                style: TextStyle(fontSize: 13, color: AppColors.muted)),
          ),
          Gutter(
            top: 16,
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                PillButton(label: '모든 술', selected: c.drink.isEmpty, onTap: () => c.setDrink('')),
                for (final name in c.drinkNames)
                  PillButton(
                    label: name,
                    icon: drinkIcon(g.drinks.firstWhere((d) => d.name == name).icon).icon,
                    selected: c.drink == name,
                    onTap: () => c.setDrink(name),
                  ),
              ],
            ),
          ),
          Gutter(
            top: 16,
            child: JejuMapView(
              points: [for (final r in places) MapPoint(id: r.id, name: r.name, lat: r.lat, lng: r.lng)],
              marker: MapMarker.food,
              selected: c.picked,
              dimmed: (id) => !c.fits(places.firstWhere((r) => r.id == id)),
              onPick: c.pick,
              highlight: chosen == null ? null : [chosen.region],
              label: '술 곁들이는 음식점 지도',
            ),
          ),
          for (final city in _cities)
            if (places.any((r) => r.area == city)) ...[
              Gutter(top: 24, child: _cityHead(city, places.where((r) => r.area == city).length)),
              for (final r in places.where((r) => r.area == city))
                Gutter(
                  top: 10,
                  child: _PlaceCard(place: r, here: r.id == c.picked, faded: !c.fits(r), onTap: () => c.pick(r.id)),
                ),
            ],
        ];
      },
    );
  }

  static Widget _cityHead(String city, int count) => Container(
        padding: const EdgeInsets.only(bottom: 6),
        decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: DogamColors.goldLine))),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text(city, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700, color: DogamColors.meok)),
            const SizedBox(width: 10),
            Text('$count곳', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
          ],
        ),
      );
}

// 음식점 카드: 위에 종류 · 지역, 가운데 이름과 이야기, 아래에 대표 음식(한지)과 어울리는 술(먹색) 꼬리표.
class _PlaceCard extends StatelessWidget {
  const _PlaceCard({required this.place, required this.here, required this.faded, required this.onTap});
  final LocalRestaurant place;
  final bool here;
  final bool faded;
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
                      const Spacer(),
                      Tag(place.region, bg: DogamColors.gold.withValues(alpha: 0.15), fg: DogamColors.gold),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Text(place.name, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                  Text(place.town, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                  const SizedBox(height: 6),
                  Text(place.note, style: const TextStyle(fontSize: 14, height: 1.5, color: AppColors.muted)),
                  const Divider(color: DogamColors.goldFaint, height: 24),
                  _tags('대표 음식', [for (final d in place.dishes) Tag(d)]),
                  const SizedBox(height: 8),
                  _tags('어울리는 술', [for (final d in place.drinks) Tag(d, bg: DogamColors.meok, fg: DogamColors.gold)]),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _tags(String label, List<Widget> tags) => Row(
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
}
