// 04 찾기 — 제주 술 도감(웹의 /dogam/drinks).
// 메뉴는 누구나 아는 술 갈래(제주 막걸리 · 소주 · 맥주 · 과실주 / 와인 · 꽃술 · 기타)이고, 서버의 sool_groups 로 만듭니다.
// 그 아래에 제주에서 실제로 빚는 술(drinks[].makers)을 사진 카드로 두 줄씩 늘어놓습니다.
// 탐라아라길 술을 맨 앞에 두고, 한 번에 다 늘어놓지 않고 12장씩 쪽으로 나눠 넘겨 봅니다.
// 사진은 더술닷컴(공공누리 제1유형)에서 가져와 출처를 적고, 없거나 끊기면 분류 그림과 "이미지 준비 중"을 씁니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam.dart';
import '../../dogam_icons.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import '../../widgets/state_views.dart';
import 'dogam_nav.dart';
import 'dogam_parts.dart';

class DrinksScreen extends StatefulWidget {
  const DrinksScreen({super.key});

  @override
  State<DrinksScreen> createState() => _DrinksScreenState();
}

class _DrinksScreenState extends State<DrinksScreen> {
  // 쪽을 넘기면 카드 목록 맨 위로 올라가 새 쪽을 처음부터 보게 합니다
  final _listTop = GlobalKey();

  void _turn(BuildContext context, DrinksController c, int to) {
    c.turn(to);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final top = _listTop.currentContext;
      if (top != null && top.mounted) {
        Scrollable.ensureVisible(top, duration: const Duration(milliseconds: 300), curve: Curves.easeOut);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(DogamPageId.drinks);
    return DogamScaffold<DrinksController>(
      title: page.label,
      current: page.id,
      create: (api) => DrinksController(api: api),
      header: const [
        Gutter(top: 20, child: ChapterHead(mark: '04', title: '찾기 · 제주 술 도감', line: '섬의 곡식과 열매가 술이 되기까지')),
      ],
      builder: (context, c, g) {
        final shown = c.shown;
        final chosen = c.chosen;
        final from = (shown.page - 1) * soolPageSize + 1;
        return [
          Gutter(top: 16, child: DogamNotice(g.notice)),
          Gutter(
            top: 16,
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final grp in [const SoolGroup(id: '', name: '전체'), ...c.groups])
                  PillButton(
                    label: grp.name,
                    selected: c.group == grp.id,
                    count: c.countOf(grp.id),
                    onTap: () => c.pick(grp.id),
                  ),
              ],
            ),
          ),
          Gutter(
            top: 12,
            child: chosen == null
                ? _GroupShortcuts(groups: c.groups, count: c.countOf, onPick: c.pick)
                : _GroupIntro(group: chosen, count: c.countOf(chosen.id)),
          ),
          if (c.cards.isEmpty)
            const Padding(padding: EdgeInsets.all(32), child: EmptyView(message: '이 분류의 술이 아직 없어요'))
          else ...[
            Gutter(
              key: _listTop,
              top: 16,
              child: Text.rich(
                TextSpan(children: [
                  TextSpan(
                    text: '${c.cards.length}종',
                    style: const TextStyle(fontWeight: FontWeight.w700, color: DogamColors.meok),
                  ),
                  TextSpan(text: ' 가운데 $from–${from + shown.items.length - 1}번째'),
                ]),
                style: const TextStyle(fontSize: 13, color: AppColors.muted),
              ),
            ),
            // 두 장씩 한 줄 — 두 카드의 높이를 맞춥니다
            for (var i = 0; i < shown.items.length; i += 2)
              Gutter(
                top: 12,
                child: IntrinsicHeight(
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Expanded(child: _SoolItem(card: shown.items[i], c: c, guide: g)),
                      const SizedBox(width: 12),
                      Expanded(
                        child: i + 1 < shown.items.length
                            ? _SoolItem(card: shown.items[i + 1], c: c, guide: g)
                            : (shown.page == shown.pages ? const _ComingSoon() : const SizedBox()),
                      ),
                    ],
                  ),
                ),
              ),
            // 마지막 쪽의 카드 수가 짝수면 "다음 술" 자리를 한 줄 더 둡니다
            if (shown.page == shown.pages && shown.items.length.isEven) const Gutter(top: 12, child: _ComingSoon()),
            if (shown.pages > 1)
              Gutter(top: 20, child: _Pager(page: shown.page, pages: shown.pages, onTurn: (to) => _turn(context, c, to))),
          ],
        ];
      },
    );
  }
}

// "전체"일 때 분류마다의 그림 바로가기 — 자리를 덜 차지하게 한 줄로만, 넘치면 옆으로 밀어 봅니다.
class _GroupShortcuts extends StatelessWidget {
  const _GroupShortcuts({required this.groups, required this.count, required this.onPick});
  final List<SoolGroup> groups;
  final int Function(String id) count;
  final void Function(String id) onPick;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 4),
      decoration: BoxDecoration(
        color: DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldFaint),
      ),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: Row(
          children: [
            for (final g in groups)
              InkWell(
                onTap: () => onPick(g.id),
                borderRadius: BorderRadius.circular(12),
                child: SizedBox(
                  width: 84,
                  child: Column(
                    children: [
                      IconBadge(drinkIcon(g.icon), size: 44),
                      const SizedBox(height: 6),
                      Text(
                        g.name,
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: DogamColors.meok, height: 1.25),
                      ),
                      Text('${count(g.id)}종', style: const TextStyle(fontSize: 11, color: AppColors.muted)),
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

// 고른 분류의 짧은 소개 — 분류 그림 · 이름 · 몇 종 · 한 줄 설명.
class _GroupIntro extends StatelessWidget {
  const _GroupIntro({required this.group, required this.count});
  final SoolGroup group;
  final int count;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldFaint),
      ),
      child: Row(
        children: [
          IconBadge(drinkIcon(group.icon), size: 52),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(
                  spacing: 8,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Text(group.name, style: serifStyle(fontSize: 17, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                    Tag('$count종', bg: AppColors.surface, fg: AppColors.muted, bold: false),
                  ],
                ),
                const SizedBox(height: 4),
                Text(group.note, style: const TextStyle(fontSize: 13, height: 1.5, color: DogamColors.meok)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// 술 카드 한 장 — 사진(없으면 분류 그림과 "이미지 준비 중") · 분류 알약 · 이름 · 양조장 · 도수 · 짧은 소개.
// 누르면 상세 페이지(바깥은 브라우저로, 탐라아라길 술은 도감 안의 탐라아라길 소개)로 갑니다.
class _SoolItem extends StatelessWidget {
  const _SoolItem({required this.card, required this.c, required this.guide});
  final SoolCard card;
  final DrinksController c;
  final LocalGuide guide;

  @override
  Widget build(BuildContext context) {
    final maker = card.maker;
    final group = c.groupOf(maker.type);
    final entry = drinkIcon(group?.icon ?? '');
    // 꽃술은 메인 화면과 같은 꽃술 도장을 그 꽃 색으로 — 이름이 겹치는 다른 양조장 술(메밀이슬)은 빼려고 우리 술에서만
    final seal = maker.brewery == guide.company.name ? flowerSealTone(maker.name) : null;
    final link = soolLink(maker, guide.breweries);
    final credit = photoCredit(maker.image);
    final placeholder = _Placeholder(entry: entry, seal: seal);
    return Material(
      color: AppColors.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadius.card),
        side: const BorderSide(color: DogamColors.goldFaint),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => link.inside ? openDogamPage(context, DogamPageId.aragil) : openOutside(link.href),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AspectRatio(
              aspectRatio: 4 / 3,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  if (maker.image.isEmpty)
                    placeholder
                  else
                    ColoredBox(
                      color: Colors.white,
                      child: Padding(
                        padding: const EdgeInsets.all(10),
                        child: Image.network(
                          maker.image,
                          fit: BoxFit.contain,
                          semanticLabel: '${maker.name} 사진',
                          // 사진 주소가 끊기면 "이미지 준비 중"으로 바꿉니다
                          errorBuilder: (_, _, _) => placeholder,
                        ),
                      ),
                    ),
                  Positioned(left: 8, top: 8, child: _GroupPill(entry: entry, name: group?.name ?? '')),
                  if (credit.isNotEmpty && maker.image.isNotEmpty)
                    Positioned(
                      right: 6,
                      bottom: 6,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                        decoration: BoxDecoration(
                          color: DogamColors.meok.withValues(alpha: 0.6),
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Text('사진 · $credit', style: const TextStyle(fontSize: 9, color: DogamColors.hanji)),
                      ),
                    ),
                ],
              ),
            ),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(12, 10, 12, 12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(maker.name,
                        style: serifStyle(fontSize: 15.5, fontWeight: FontWeight.w700, color: DogamColors.meok, height: 1.3)),
                    const SizedBox(height: 4),
                    Wrap(
                      spacing: 6,
                      runSpacing: 4,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        Text(maker.brewery, style: const TextStyle(fontSize: 11.5, color: AppColors.muted)),
                        if (maker.strength.isNotEmpty) Tag(maker.strength, bg: AppColors.sand, fg: AppColors.muted, bold: false),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      maker.note,
                      maxLines: 3,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 12.5, height: 1.45, color: DogamColors.meok.withValues(alpha: 0.8)),
                    ),
                    const Spacer(),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Flexible(
                          child: Text(link.label,
                              style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: DogamColors.gold)),
                        ),
                        const SizedBox(width: 2),
                        const Icon(Icons.north_east, size: 12, color: DogamColors.gold),
                      ],
                    ),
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

// 사진이 없을 때: 점선 대신 옅은 금빛 테 안에 분류 그림(꽃술은 꽃 도장)과 "이미지 준비 중".
class _Placeholder extends StatelessWidget {
  const _Placeholder({required this.entry, required this.seal});
  final IconEntry entry;
  final Tone? seal;

  @override
  Widget build(BuildContext context) {
    return ColoredBox(
      color: DogamColors.hanji,
      child: Padding(
        padding: const EdgeInsets.all(8),
        child: DecoratedBox(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(10),
            border: Border.all(color: DogamColors.goldLine),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              seal == null ? IconBadge(entry, size: 48) : FlowerSeal(tone: seal!, size: 46),
              const SizedBox(height: 6),
              Text('이미지 준비 중', style: serifStyle(fontSize: 10.5, color: DogamColors.gold, letterSpacing: 1.5)),
            ],
          ),
        ),
      ),
    );
  }
}

// 사진 왼쪽 위의 분류 알약(작은 그림 + 분류 이름).
class _GroupPill extends StatelessWidget {
  const _GroupPill({required this.entry, required this.name});
  final IconEntry entry;
  final String name;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(3, 2, 8, 2),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.92),
        borderRadius: BorderRadius.circular(AppRadius.pill),
        boxShadow: const [BoxShadow(color: Color(0x14000000), blurRadius: 3, offset: Offset(0, 1))],
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 18,
            height: 18,
            decoration: BoxDecoration(color: entry.tone.soft, shape: BoxShape.circle),
            alignment: Alignment.center,
            child: entry.draw(11),
          ),
          const SizedBox(width: 4),
          Text(name, style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: entry.tone.ink)),
        ],
      ),
    );
  }
}

// 쪽 넘기기 — 이전 · 쪽 번호 · 다음. 처음 · 끝 쪽에서는 이전 · 다음을 흐리게 막습니다.
class _Pager extends StatelessWidget {
  const _Pager({required this.page, required this.pages, required this.onTurn});
  final int page;
  final int pages;
  final void Function(int to) onTurn;

  @override
  Widget build(BuildContext context) {
    Widget arrow(IconData icon, String label, int to, bool enabled) => IconButton(
          onPressed: enabled ? () => onTurn(to) : null,
          tooltip: label,
          icon: Icon(icon, size: 20),
          color: DogamColors.meok,
          disabledColor: AppColors.muted.withValues(alpha: 0.4),
        );
    return Semantics(
      label: '쪽 넘기기',
      child: Wrap(
        alignment: WrapAlignment.center,
        crossAxisAlignment: WrapCrossAlignment.center,
        spacing: 4,
        children: [
          arrow(Icons.chevron_left, '이전 쪽', page - 1, page > 1),
          for (var p = 1; p <= pages; p++)
            Semantics(
              button: true,
              selected: p == page,
              label: '$p쪽',
              child: InkWell(
                onTap: () => onTurn(p),
                customBorder: const CircleBorder(),
                child: Container(
                  width: 34,
                  height: 34,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: p == page ? DogamColors.meok : Colors.transparent,
                    border: Border.all(color: p == page ? DogamColors.meok : DogamColors.goldLine),
                  ),
                  child: Text('$p',
                      style: TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                          color: p == page ? DogamColors.hanji : DogamColors.meok)),
                ),
              ),
            ),
          arrow(Icons.chevron_right, '다음 쪽', page + 1, page < pages),
        ],
      ),
    );
  }
}

// 앞으로 더해질 술의 자리. 도감이 계속 자란다는 것을 보여 줍니다.
class _ComingSoon extends StatelessWidget {
  const _ComingSoon();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 24, horizontal: 12),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldLine, width: 2),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Text('＋', style: TextStyle(fontSize: 26, color: DogamColors.gold)),
          const SizedBox(height: 4),
          Text('다음 술을 기다리는 자리',
              textAlign: TextAlign.center, style: serifStyle(fontWeight: FontWeight.w700, color: DogamColors.meok)),
          const Text('제주의 술은 계속 더해집니다',
              textAlign: TextAlign.center, style: TextStyle(fontSize: 12, color: AppColors.muted)),
        ],
      ),
    );
  }
}
