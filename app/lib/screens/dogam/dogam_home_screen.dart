// 제주 술 · 특산품 도감 — 홈(웹의 첫 주소 / = /dogam). 앱을 켜면 바로 이 화면이 나옵니다(app.dart).
// (강사 샘플의 기업 주제 탭 → "탐라아라길" 카드로 와도 같은 화면입니다)
// 한 화면에서 도감 전체를 맛보게 하고, 각 장(01 ~ 07)으로 들어가게 합니다.
//   첫 화면 → 학습용 · 음주 안내 → (기업의 과제 조건) → 01 짝 맞추기(음식 × 술 몇 쌍) → 02 탐라아라길(구매 단추)
//   → 03 이 달의 제주 → 04 제주 술 도감 → 05 양조장 지도 → 06 · 07 로 가는 카드 → 맺음(구매로 이어 주기)
// 도수 · 원료 같은 제품 정보는 회사에 확인하라는 조건이 있어, 탐라아라길의 술은 이름과 구매 단추만 둡니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/topics_controllers.dart';
import '../../dogam.dart';
import '../../dogam_icons.dart';
import '../../dogam_pairing.dart';
import '../../models/topic.dart';
import '../../theme.dart';
import '../topics/topic_brief.dart';
import 'dogam_nav.dart';
import 'dogam_parts.dart';
import 'brewery_mark.dart';
import 'jeju_map_view.dart';
import 'jeju_scenes.dart';

class DogamHomeScreen extends StatelessWidget {
  const DogamHomeScreen({super.key, this.topic});

  /// 목록 화면이 이미 받아 둔 주제(기업의 과제 조건 묶음용). 없으면 조건 묶음만 빠집니다.
  final Topic? topic;

  @override
  Widget build(BuildContext context) {
    return DogamScaffold<LocalController>(
      title: Dogam.name,
      create: (api) => LocalController(api: api),
      header: const [_Hero()],
      builder: (context, c, g) => [
        Gutter(top: 16, child: DogamNotice(g.notice)),
        if (topic != null) Gutter(top: 8, child: TopicBriefSection(topic: topic)),
        if (g.pairings.isNotEmpty) Gutter(top: 32, child: _Pairings(guide: g)),
        Gutter(top: 32, child: _Aragil(company: g.company)),
        Gutter(top: 40, child: _ThisMonth(guide: g)),
        Gutter(top: 40, child: _Drinks(guide: g)),
        Gutter(top: 40, child: _Breweries(guide: g)),
        const Gutter(top: 40, child: _MoreWays()),
        Gutter(top: 40, child: _Closing(company: g.company)),
      ],
    );
  }
}

/// 장 머리 + "모두 보기".
class _SectionHead extends StatelessWidget {
  const _SectionHead({required this.id, required this.title, required this.line});
  final DogamPageId id;
  final String title;
  final String line;

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(id);
    return ChapterHead(
      mark: page.mark,
      label: page.label,
      title: title,
      line: line,
      trailing: TextButton(
        style: TextButton.styleFrom(foregroundColor: DogamColors.meok),
        onPressed: () => openDogamPage(context, id),
        child: const Text('모두 보기 →'),
      ),
    );
  }
}

// 첫 화면 — 먹색 띠. 자료가 오기 전에도 글은 바로 보입니다.
// 대문 글 사이 간격. 웹(space-y-7 = 28px)과 같게 맞춰 두 화면이 같은 숨을 쉬게 합니다.
const double _heroGap = 28;

class _Hero extends StatelessWidget {
  const _Hero();

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      foregroundPainter: const LatticePainter(),
      child: Container(
        color: DogamColors.meok,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 48, 20, 8),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('제주의 열두 달 · ${Dogam.mark}',
                      style: TextStyle(fontSize: 12, letterSpacing: 3, color: DogamColors.gold)),
                  const SizedBox(height: _heroGap),
                  Text.rich(
                    TextSpan(children: [
                      TextSpan(text: '제주의 계절을,\n'),
                      TextSpan(text: '한 잔에.', style: TextStyle(color: DogamColors.gold)),
                    ]),
                    style: serifStyle(fontSize: 40, height: 1.2, fontWeight: FontWeight.w700, color: DogamColors.hanji),
                  ),
                  const SizedBox(height: _heroGap),
                  Container(height: 1, width: 80, color: DogamColors.gold),
                  const SizedBox(height: _heroGap),
                  Text('꽃이 피는 달을 따라 빚은 술, 그 곁에 놓일 제철의 맛. 섬의 술과 특산품을 알고 · 찾고 · 경험하는 도감입니다.',
                      style: TextStyle(fontSize: 16, height: 1.6, color: DogamColors.hanji.withValues(alpha: 0.8))),
                  const SizedBox(height: _heroGap),
                  Wrap(
                    spacing: 10,
                    runSpacing: 10,
                    children: [
                      FilledButton(
                        style: FilledButton.styleFrom(backgroundColor: DogamColors.gold, foregroundColor: DogamColors.meok),
                        onPressed: () => openDogamPage(context, DogamPageId.aragil),
                        child: const Text('탐라아라길의 술 보기 →'),
                      ),
                      OutlinedButton(
                        style: OutlinedButton.styleFrom(
                          foregroundColor: DogamColors.hanji,
                          side: BorderSide(color: DogamColors.gold.withValues(alpha: 0.6)),
                        ),
                        onPressed: () => openDogamPage(context, DogamPageId.season),
                        child: const Text('이 달의 꽃 보기'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const JejuLandscape(),
          ],
        ),
      ),
    );
  }
}

// 02 — 이 도감의 주인공. 술 이름마다 탐라아라길 화면과 같은 색 도장 · 구매 단추를 붙입니다.
class _Aragil extends StatelessWidget {
  const _Aragil({required this.company});
  final LocalCompany company;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _SectionHead(id: DogamPageId.aragil, title: company.name, line: company.nameStory),
        for (var g = 0; g < company.lineup.length; g++) ...[
          const SizedBox(height: 14),
          _LineupBox(company: company, group: company.lineup[g], dark: g.isOdd),
        ],
        const SizedBox(height: 10),
        AgeNote(company: company),
      ],
    );
  }
}

class _LineupBox extends StatelessWidget {
  const _LineupBox({required this.company, required this.group, required this.dark});
  final LocalCompany company;
  final LineupGroup group;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: dark ? DogamColors.meok : DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: dark ? null : Border.all(color: DogamColors.goldFaint),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(group.group,
              style: serifStyle(fontSize: 17, fontWeight: FontWeight.w700, color: dark ? DogamColors.gold : DogamColors.meok)),
          for (var i = 0; i < group.items.length; i++)
            Padding(
              padding: const EdgeInsets.only(top: 12),
              child: Row(
                children: [
                  // 꽃술은 꽃 색의 꽃잎, 푸드페어링은 술 색 동그라미와 물결(웹 홈과 같은 표시)
                  dark
                      ? PairingSeal(char: sealChar(group.items[i]), tone: toneAt(pairingTones, i))
                      : FlowerSeal(tone: toneAt(flowerTones, i)),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(group.items[i],
                        style: TextStyle(fontSize: 17, color: dark ? DogamColors.hanji : DogamColors.meok)),
                  ),
                  BuyButton(company: company, name: group.items[i], compact: true, dark: dark),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

// 03 — 이 달의 제주. 지금 피는 꽃과 지금 제철인 특산품만 골라 보여 줍니다.
class _ThisMonth extends StatelessWidget {
  const _ThisMonth({required this.guide});
  final LocalGuide guide;

  @override
  Widget build(BuildContext context) {
    final flowers = bloomFirst(guide.flowers).where((f) => f.inBloom).toList();
    final products = guide.products.where((p) => p.inSeason).toList();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _SectionHead(id: DogamPageId.season, title: '${guide.month}월의 제주', line: '꽃이 먼저 계절을 알려 줍니다'),
        for (final f in flowers)
          Container(
            margin: const EdgeInsets.only(top: 12),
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
                    Expanded(
                      child: Text(f.name,
                          style: serifStyle(fontSize: 19, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                    ),
                    Text(seasonText(f.months),
                        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: DogamColors.gold)),
                  ],
                ),
                const SizedBox(height: 6),
                Text(f.story, style: const TextStyle(fontSize: 14, height: 1.5, color: AppColors.muted)),
                if (f.aragil != null) ...[
                  const SizedBox(height: 8),
                  Text('탐라아라길 꽃술 · ${f.aragil}',
                      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: DogamColors.dongbaek)),
                ],
              ],
            ),
          ),
        const SizedBox(height: 12),
        _MiniGrid(
          children: [
            for (final p in products)
              _MiniCard(
                onTap: () => openDogamPage(context, DogamPageId.season),
                children: [
                  IconBadge(productIcon(p.kind), size: 36),
                  const SizedBox(height: 8),
                  Text(p.name, style: serifStyle(fontWeight: FontWeight.w700, color: DogamColors.meok)),
                  Text('${p.kind} · ${p.area}', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                ],
              ),
          ],
        ),
      ],
    );
  }
}

/// 작은 카드를 한 줄에 셋씩, 화면 폭을 고르게 나눠 놓습니다(오른쪽에 빈자리가 남지 않게).
class _MiniGrid extends StatelessWidget {
  const _MiniGrid({required this.children});
  final List<_MiniCard> children;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, box) {
        final w = (box.maxWidth - 16) / 3;
        return Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final c in children) _MiniCard(onTap: c.onTap, center: c.center, width: w, children: c.children),
          ],
        );
      },
    );
  }
}

/// 작은 카드(제철 특산품 · 술). 누르면 그 장으로 갑니다.
class _MiniCard extends StatelessWidget {
  const _MiniCard({required this.children, required this.onTap, this.center = false, this.width = 108});
  final List<Widget> children;
  final VoidCallback onTap;
  final bool center;
  final double width;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: width,
      child: Material(
        color: AppColors.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadius.card),
          side: const BorderSide(color: DogamColors.goldFaint),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.card),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: center ? CrossAxisAlignment.center : CrossAxisAlignment.start,
              children: children,
            ),
          ),
        ),
      ),
    );
  }
}

// 01 — 짝 맞추기. 술마다 고르게 여섯 쌍만 음식 그림 × 술 그림으로 보여 주고, 누르면 짝 맞추기 화면으로 갑니다.
class _Pairings extends StatelessWidget {
  const _Pairings({required this.guide});
  final LocalGuide guide;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const _SectionHead(id: DogamPageId.pairing, title: '제주 음식과 술', line: '향토 음식마다 어울리는 제주 술 한 잔'),
        const SizedBox(height: 12),
        _MiniGrid(
          children: [
            for (final p in pickVariety(guide.pairings, 6))
              _MiniCard(
                center: true,
                onTap: () => openDogamPage(context, DogamPageId.pairing),
                children: [
                  // 좁은 휴대폰에서는 카드가 90px 남짓이라, 넘치지 않게 그림 둘을 함께 줄입니다.
                  FittedBox(
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        IconBadge(foodIcon(p.motif, p.foodGroup), size: 30),
                        Text(' × ', style: serifStyle(color: DogamColors.gold)),
                        IconBadge(drinkIcon(_iconOf(guide, p.drink)), size: 30),
                      ],
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(p.food,
                      textAlign: TextAlign.center,
                      style: serifStyle(fontWeight: FontWeight.w700, color: DogamColors.meok)),
                  Text(p.drink, textAlign: TextAlign.center, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                ],
              ),
          ],
        ),
      ],
    );
  }

  static String _iconOf(LocalGuide guide, String name) {
    for (final d in guide.drinks) {
      if (d.name == name) return d.icon;
    }
    return '';
  }
}

// 04 — 제주 술 도감. 술마다 그림 카드로, 누르면 도감으로 들어갑니다.
class _Drinks extends StatelessWidget {
  const _Drinks({required this.guide});
  final LocalGuide guide;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _SectionHead(
          id: DogamPageId.drinks,
          title: '제주 술 도감',
          line: '섬의 곡식과 열매가 술이 되기까지 · ${drinkKinds(guide.drinks).length}갈래',
        ),
        const SizedBox(height: 12),
        _MiniGrid(
          children: [
            for (final d in guide.drinks)
              _MiniCard(
                center: true,
                onTap: () => openDogamPage(context, DogamPageId.drinks),
                children: [
                  IconBadge(drinkIcon(d.icon), size: 52),
                  const SizedBox(height: 8),
                  Text(d.name,
                      textAlign: TextAlign.center,
                      style: serifStyle(fontWeight: FontWeight.w700, color: DogamColors.meok)),
                  const SizedBox(height: 4),
                  // 분류 이름이 길면("맑은 술(약주)") 두 줄로 꺾이지 않게 한 줄 안에서 줄여 보입니다.
                  FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Tag(d.kind, bg: drinkIcon(d.icon).tone.soft, fg: drinkIcon(d.icon).tone.ink),
                  ),
                ],
              ),
          ],
        ),
      ],
    );
  }
}

// 05 — 양조장 지도. 표시를 누르면 양조장 찾아가기 화면으로 갑니다.
class _Breweries extends StatelessWidget {
  const _Breweries({required this.guide});
  final LocalGuide guide;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const _SectionHead(id: DogamPageId.breweries, title: '양조장 찾아가기', line: '술이 익어 가는 마을로'),
        const SizedBox(height: 12),
        JejuMapView(
          points: [for (final b in guide.breweries) MapPoint(id: b.id, name: b.name, lat: b.lat, lng: b.lng)],
          marker: MapMarker.brewery,
          onPick: (_) => openDogamPage(context, DogamPageId.breweries),
          label: '양조장 지도',
        ),
        const SizedBox(height: 8),
        for (final b in guide.breweries)
          Container(
            padding: const EdgeInsets.symmetric(vertical: 8),
            decoration: BoxDecoration(border: Border(bottom: BorderSide(color: DogamColors.gold.withValues(alpha: 0.2)))),
            child: Row(
              children: [
                // 지도 표시와 같은 양조 설비 그림
                const BreweryMark(size: 36),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(b.name, style: serifStyle(fontWeight: FontWeight.w700, color: DogamColors.meok)),
                ),
                Text(b.area, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
              ],
            ),
          ),
      ],
    );
  }
}

// 06 · 07 — 즐기기(음식점)와 취향 찾기로 가는 두 장의 카드.
class _MoreWays extends StatelessWidget {
  const _MoreWays();

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        _WayCard(
          id: DogamPageId.table,
          title: '술 곁들이는 음식점',
          line: '흑돼지 거리부터 모슬포 방어 식당가까지, 제주 술과 어울리는 곳',
          icon: 'utensils-crossed',
          dark: false,
        ),
        const SizedBox(height: 12),
        _WayCard(
          id: DogamPageId.match,
          title: '나에게 맞는 제주 술',
          line: '도수 · 맛 · 함께할 음식, 세 가지만 고르면 어울리는 한 잔을',
          icon: 'sul',
          dark: true,
        ),
      ],
    );
  }
}

class _WayCard extends StatelessWidget {
  const _WayCard({required this.id, required this.title, required this.line, required this.icon, required this.dark});
  final DogamPageId id;
  final String title;
  final String line;
  final String icon; // 그림 파일 이름
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(id);
    return Material(
      color: dark ? DogamColors.meok : DogamColors.hanji,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadius.card),
        side: dark ? BorderSide.none : const BorderSide(color: DogamColors.goldFaint),
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(AppRadius.card),
        onTap: () => openDogamPage(context, id),
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Row(
            children: [
              Container(
                width: 52,
                height: 52,
                decoration: BoxDecoration(color: dark ? DogamColors.gold : DogamColors.meok, shape: BoxShape.circle),
                child: DogamGlyph(icon, size: 24, color: dark ? DogamColors.meok : DogamColors.gold),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('${page.mark} ${page.label}',
                        style: const TextStyle(fontSize: 12, letterSpacing: 3, color: DogamColors.gold)),
                    Text(title,
                        style: serifStyle(fontSize: 18, fontWeight: FontWeight.w700, color: dark ? DogamColors.hanji : DogamColors.meok)),
                    Text(line,
                        style: TextStyle(fontSize: 13, color: dark ? DogamColors.hanji.withValues(alpha: 0.7) : AppColors.muted)),
                  ],
                ),
              ),
              const Icon(Icons.arrow_forward, color: DogamColors.gold),
            ],
          ),
        ),
      ),
    );
  }
}

// 맺음 — 다 둘러본 사람을 구매로 이어 줍니다.
class _Closing extends StatelessWidget {
  const _Closing({required this.company});
  final LocalCompany company;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 40),
      decoration: BoxDecoration(
        color: DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldFaint),
      ),
      child: Column(
        children: [
          Text(Dogam.seal, style: serifStyle(fontWeight: FontWeight.w600, fontSize: 48, color: DogamColors.gold.withValues(alpha: 0.4))),
          const SizedBox(height: 8),
          Text('한 잔의 이야기, 곧 이어집니다',
              textAlign: TextAlign.center,
              style: serifStyle(fontSize: 24, fontWeight: FontWeight.w700, color: DogamColors.meok)),
          const SizedBox(height: 8),
          Text('${company.name}의 꽃술과 푸드페어링을 먼저 만나 보세요.',
              textAlign: TextAlign.center, style: const TextStyle(color: AppColors.muted)),
          const SizedBox(height: 20),
          Wrap(
            alignment: WrapAlignment.center,
            spacing: 10,
            runSpacing: 10,
            children: [
              BuyButton(company: company),
              OutlinedButton(
                onPressed: () => openDogamPage(context, DogamPageId.aragil),
                child: const Text('양조장 이야기 →'),
              ),
            ],
          ),
          const SizedBox(height: 16),
          AgeNote(company: company),
          const SizedBox(height: 16),
          const Text(Dogam.notice, textAlign: TextAlign.center, style: TextStyle(fontSize: 11, color: AppColors.muted)),
        ],
      ),
    );
  }
}
