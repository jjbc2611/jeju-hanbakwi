// 제주 술 · 특산품 도감 — 홈(웹의 첫 주소 / = /dogam). 앱을 켜면 바로 이 화면이 나옵니다(app.dart).
// (강사 샘플의 기업 주제 탭 → "탐라아라길" 카드로 와도 같은 화면입니다)
// 한 화면에서 도감 전체를 맛보게 하고, 각 장(01 ~ 06)으로 들어가게 합니다.
//   첫 화면 → 학습용 · 음주 안내 → (기업의 과제 조건) → 01 나의 제주술(네 갈래 목차 + 먹색 무대) → 02 탐라아라길(구매 단추)
//   → 03 이 달의 제주 → 04 제주 술 도감 → 05 양조장 지도 → 맺음(구매로 이어 주기)
// 도수 · 원료 같은 제품 정보는 회사에 확인하라는 조건이 있어, 탐라아라길의 술은 이름과 구매 단추만 둡니다.

import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/topics_controllers.dart';
import '../../dogam.dart';
import '../../dogam_icons.dart';
import '../../dogam_mine.dart';
import '../../models/topic.dart';
import '../../theme.dart';
import '../topics/topic_brief.dart';
import 'dogam_nav.dart';
import 'dogam_parts.dart';
import 'brewery_mark.dart';
import 'jeju_map_view.dart';
import 'jeju_scenes.dart';
import 'mine_stage.dart';

class DogamHomeScreen extends StatelessWidget {
  const DogamHomeScreen({super.key, this.topic});

  /// 목록 화면이 이미 받아 둔 주제(기업의 과제 조건 묶음용). 없으면 조건 묶음만 빠집니다.
  final Topic? topic;

  @override
  Widget build(BuildContext context) {
    return DogamScaffold<LocalController>(
      title: Dogam.name,
      showNotice: false,
      create: (api) => LocalController(api: api),
      header: const [_Hero()],
      builder: (context, c, g) => [
        if (topic != null) Gutter(top: 8, child: TopicBriefSection(topic: topic)),
        Gutter(top: 32, child: _Mine(guide: g)),
        Gutter(top: 32, child: _Aragil(company: g.company)),
        Gutter(top: 40, child: _ThisMonth(guide: g)),
        Gutter(top: 40, child: _Drinks(guide: g)),
        Gutter(top: 40, child: _Breweries(guide: g)),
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
                      const _TodayWay(),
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

// 대문의 둘째 단추 "나의 제주술 찾기" — 글은 늘 같고, 눌렀을 때 가는 곳만 네 갈래 중 무작위 하나(웹 TodayWay 와 같음).
// 화면을 열 때 한 번만 고르고(initState), 다시 그려도 바뀌지 않게 합니다.
class _TodayWay extends StatefulWidget {
  const _TodayWay();

  @override
  State<_TodayWay> createState() => _TodayWayState();
}

class _TodayWayState extends State<_TodayWay> {
  late final Way _way = randomWay(math.Random().nextDouble());

  @override
  Widget build(BuildContext context) {
    return OutlinedButton.icon(
      style: OutlinedButton.styleFrom(
        foregroundColor: DogamColors.hanji,
        side: BorderSide(color: DogamColors.gold.withValues(alpha: 0.6)),
      ),
      onPressed: () => openMine(context, _way.key),
      icon: const Icon(Icons.auto_awesome_outlined, size: 16, color: DogamColors.gold),
      label: const Text('나의 제주술 찾기'),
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

// 01 — 나의 제주술. 색 · 취향 · 음식 · 전통, 네 갈래의 목차를 누르면 먹색 무대가 그 모습으로 바뀝니다.
class _Mine extends StatelessWidget {
  const _Mine({required this.guide});
  final LocalGuide guide;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const _SectionHead(id: DogamPageId.mine, title: '오늘, 나의 제주술은?', line: '마음 가는 곳에서 시작하세요'),
        const SizedBox(height: 12),
        MineStage(guide: guide),
      ],
    );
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

// 05 — 양조장 지도. 지도 가운데에 큰 양조장 그림 하나를 두고, 지도나 아래 카드 어디를 눌러도 양조장 찾아가기 화면으로 갑니다(웹과 같음).
// 스무 곳을 다 늘어놓지 않고, 바로 가 볼 수 있는(탐방 · 체험이 되는) 양조장만 짧게 보여 줍니다.
class _Breweries extends StatelessWidget {
  const _Breweries({required this.guide});
  final LocalGuide guide;

  @override
  Widget build(BuildContext context) {
    final all = guide.breweries;
    final visitable = [for (final b in all) if (b.visit.isNotEmpty) b];
    final cities = ['제주시', '서귀포시'].map((c) => '$c ${all.where((b) => b.area == c).length}').join(' · ');
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const _SectionHead(id: DogamPageId.breweries, title: '양조장 찾아가기', line: '술이 익어 가는 마을로'),
        const SizedBox(height: 12),
        GestureDetector(
          onTap: () => openDogamPage(context, DogamPageId.breweries),
          child: Stack(
            alignment: Alignment.center,
            children: [
              const JejuMapView(label: '양조장 지도'),
              Column(mainAxisSize: MainAxisSize.min, children: [
                Container(
                  width: 84,
                  height: 84,
                  decoration: BoxDecoration(
                    color: BreweryMark.soft,
                    shape: BoxShape.circle,
                    border: Border.all(color: Colors.white, width: 4),
                    boxShadow: [
                      BoxShadow(color: DogamColors.gold.withValues(alpha: 0.4), spreadRadius: 4),
                      const BoxShadow(color: Color(0x40000000), blurRadius: 10, offset: Offset(0, 4)),
                    ],
                  ),
                  alignment: Alignment.center,
                  child: const BreweryGlyph(size: 46),
                ),
                const SizedBox(height: 10),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                  decoration: BoxDecoration(color: DogamColors.meok, borderRadius: BorderRadius.circular(AppRadius.pill)),
                  child: Text('양조장 ${all.length}곳 찾아가기',
                      style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: DogamColors.hanji)),
                ),
              ]),
            ],
          ),
        ),
        const SizedBox(height: 14),
        InkWell(
          borderRadius: BorderRadius.circular(AppRadius.card),
          onTap: () => openDogamPage(context, DogamPageId.breweries),
          child: Container(
          width: double.infinity,
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: DogamColors.hanji,
            borderRadius: BorderRadius.circular(AppRadius.card),
            border: Border.all(color: DogamColors.goldLine),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text.rich(
                TextSpan(children: [
                  TextSpan(text: '${all.length}', style: serifStyle(fontSize: 36, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                  TextSpan(text: ' 곳', style: serifStyle(fontSize: 18, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                ]),
              ),
              const SizedBox(height: 4),
              Text('$cities — 섬 곳곳에서 술이 익어 가요.', style: const TextStyle(fontSize: 13, color: AppColors.muted)),
              if (visitable.isNotEmpty) ...[
                const Divider(color: DogamColors.goldFaint, height: 28),
                const Row(children: [
                  Icon(Icons.directions_walk, size: 14, color: DogamColors.dongbaek),
                  SizedBox(width: 6),
                  Text('탐방 · 체험 가능한 양조장',
                      style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 1.2, color: DogamColors.dongbaek)),
                ]),
                const SizedBox(height: 10),
                for (final b in visitable)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Row(
                      children: [
                        // 지도 표시와 같은 양조 설비 그림 + 왼쪽 위에 발자국
                        const Stack(clipBehavior: Clip.none, children: [
                          BreweryMark(size: 36),
                          Positioned(left: -4, top: -4, child: FootprintBadge(size: 16)),
                        ]),
                        const SizedBox(width: 12),
                        Expanded(child: Text(b.name, style: serifStyle(fontWeight: FontWeight.w700, color: DogamColors.meok))),
                        Text(b.town.split(' ').first, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                      ],
                    ),
                  ),
              ],
              const SizedBox(height: 8),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(vertical: 12),
                decoration: BoxDecoration(color: DogamColors.meok, borderRadius: BorderRadius.circular(AppRadius.pill)),
                alignment: Alignment.center,
                child: Text('양조장 ${all.length}곳 모두 보기 →',
                    style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: DogamColors.hanji)),
              ),
            ],
          ),
          ),
        ),
      ],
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
          const SizedBox(height: 14),
          const Text('이용 문의', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: DogamColors.gold)),
          const SizedBox(height: 4),
          const Text('전화 ${Dogam.phone} · ${Dogam.contactHours}', textAlign: TextAlign.center, style: TextStyle(fontSize: 11, color: AppColors.muted)),
          const Text('이메일 ${Dogam.email}', textAlign: TextAlign.center, style: TextStyle(fontSize: 11, color: AppColors.muted)),
        ],
      ),
    );
  }
}
