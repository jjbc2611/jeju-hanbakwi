// 04 경험하기 — 양조장 찾아가기(웹의 /dogam/breweries).
// 섬을 열두 지역으로 나눈 그림 지도 위에 양조장을 술 모양 표시 하나로 올렸습니다.
// 시 단추로 거르고, 표시나 목록을 누르면 그 양조장이 짧게 펼쳐지며 지도에 그 지역이 금빛으로 칠해집니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam.dart';
import '../../jeju_map.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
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
        Gutter(top: 20, child: ChapterHead(mark: '04', title: '경험하기 · 양조장 찾아가기', line: '술이 익어 가는 마을로')),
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
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final city in ['', ...BreweriesController.cities])
                  PillButton(label: city.isEmpty ? '제주 전체' : city, selected: c.city == city, onTap: () => c.setCity(city)),
              ],
            ),
          ),
          Gutter(
            top: 16,
            child: JejuMapView(
              points: [for (final b in c.breweries) MapPoint(id: b.id, name: b.name, lat: b.lat, lng: b.lng)],
              selected: c.picked,
              dimmed: (id) => !c.inCity(c.breweries.firstWhere((b) => b.id == id)),
              onPick: c.pick,
              highlight: chosen == null ? null : [regionOf(chosen.town, chosen.area)],
              label: '양조장 지도',
            ),
          ),
          if (chosen != null) Gutter(top: 12, child: _Detail(brewery: chosen)),
          for (final city in BreweriesController.cities)
            if (c.city.isEmpty || c.city == city) ...[
              Gutter(top: 24, child: _CityHead(city: city, count: c.breweries.where((b) => b.area == city).length)),
              for (final b in c.breweries.where((b) => b.area == city))
                Gutter(top: 8, child: _BreweryRow(brewery: b, here: b.id == c.picked, onTap: () => c.pick(b.id))),
              if (!c.breweries.any((b) => b.area == city))
                const Gutter(top: 8, child: Text('아직 소개한 양조장이 없어요.', style: TextStyle(color: AppColors.muted))),
            ],
        ];
      },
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
          Text(city, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700, color: DogamColors.meok)),
          const SizedBox(width: 10),
          Text('$count곳', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
        ],
      ),
    );
  }
}

class _BreweryRow extends StatelessWidget {
  const _BreweryRow({required this.brewery, required this.here, required this.onTap});
  final Brewery brewery;
  final bool here;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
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
            child: Row(
              children: [
                SulMark(inverted: here),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(brewery.name,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(fontWeight: FontWeight.w700, color: here ? DogamColors.hanji : DogamColors.meok)),
                      Text(brewery.town,
                          style: TextStyle(
                              fontSize: 12, color: here ? DogamColors.hanji.withValues(alpha: 0.7) : AppColors.muted)),
                    ],
                  ),
                ),
                Tag(
                  regionOf(brewery.town, brewery.area),
                  bg: DogamColors.gold.withValues(alpha: here ? 0.3 : 0.15),
                  fg: here ? DogamColors.hanji : DogamColors.gold,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _Detail extends StatelessWidget {
  const _Detail({required this.brewery});
  final Brewery brewery;

  @override
  Widget build(BuildContext context) {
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
              const SulMark(size: 56),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('${brewery.area} · ${regionOf(brewery.town, brewery.area)} · ${brewery.town}',
                        style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                    Text(brewery.name,
                        style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(brewery.note, style: const TextStyle(fontSize: 14, color: AppColors.muted)),
          const SizedBox(height: 8),
          Wrap(spacing: 6, runSpacing: 6, children: [for (final d in brewery.drinks) Tag(d, bg: Colors.white)]),
          const SizedBox(height: 6),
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
