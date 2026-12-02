// 06 취향 찾기 — 도수 · 맛 · 함께할 음식을 고르면 도감의 제주 술 가운데 잘 맞는 차례로 골라 줍니다(웹의 /dogam/match).
// 견주는 계산은 lib/dogam_match.dart(순수 함수), 술의 성격은 서버(drinks[].profile)에서 옵니다.
// 결과에는 "이 술을 만나는 곳" — 빚는 양조장과 곁들이기 좋은 음식점 — 을 함께 보여 경험하기 · 즐기기로 잇습니다.

import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/dogam_controllers.dart';
import '../../dogam_icons.dart';
import '../../dogam_match.dart';
import '../../jeju_map.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'dogam_nav.dart';
import 'dogam_parts.dart';

class MatchScreen extends StatelessWidget {
  const MatchScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(DogamPageId.match);
    return DogamScaffold<MatchController>(
      title: page.label,
      current: page.id,
      create: (api) => MatchController(api: api),
      header: const [
        Gutter(
          top: 20,
          child: ChapterHead(mark: '06', title: '취향 찾기 · 나에게 맞는 제주 술', line: '세 가지만 고르면 어울리는 한 잔을 찾아 드려요'),
        ),
      ],
      builder: (context, c, g) {
        if (g.drinks.isEmpty) {
          return const [Gutter(top: 16, child: Text('견줄 술을 준비하고 있어요.', style: TextStyle(color: AppColors.muted)))];
        }
        final results = c.results;
        return [
          Gutter(top: 16, child: DogamNotice(g.notice)),
          Gutter(top: 20, child: _Progress(answered: c.answers.answered)),
          for (var i = 0; i < matchQuestions.length; i++)
            Gutter(top: 24, child: _Question(index: i, question: matchQuestions[i], controller: c)),
          Gutter(
            top: 28,
            child: results.isNotEmpty
                ? _Result(guide: g, results: results, onReset: c.reset)
                : const _Waiting(),
          ),
          const Gutter(
            top: 16,
            child: Text('술은 만 19세부터 마실 수 있어요. 마신 날에는 운전하지 않습니다.',
                style: TextStyle(fontSize: 12, color: AppColors.muted)),
          ),
        ];
      },
    );
  }
}

// 몇 개 골랐는지 — 금빛 띠 세 칸.
class _Progress extends StatelessWidget {
  const _Progress({required this.answered});
  final int answered;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: '세 가지 가운데 $answered가지를 골랐어요',
      child: Row(
        children: [
          for (var i = 0; i < 3; i++)
            Expanded(
              child: Container(
                margin: const EdgeInsets.only(right: 6),
                height: 6,
                decoration: BoxDecoration(
                  color: i < answered ? DogamColors.gold : AppColors.line,
                  borderRadius: BorderRadius.circular(AppRadius.pill),
                ),
              ),
            ),
          Text('$answered / 3', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.muted)),
        ],
      ),
    );
  }
}

class _Question extends StatelessWidget {
  const _Question({required this.index, required this.question, required this.controller});
  final int index;
  final MatchQuestion question;
  final MatchController controller;

  @override
  Widget build(BuildContext context) {
    final picked = answerOf(controller.answers, question.key);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text('${index + 1}', style: const TextStyle(fontSize: 28, height: 1, color: DogamColors.gold)),
            const SizedBox(width: 10),
            Expanded(
              child: Text(question.title,
                  style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: DogamColors.meok)),
            ),
          ],
        ),
        const SizedBox(height: 12),
        // 두 칸씩 놓습니다. 폰 폭에서 글이 잘리지 않을 만큼 넓습니다.
        LayoutBuilder(
          builder: (context, box) {
            final w = (box.maxWidth - 8) / 2;
            return Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final o in question.options)
                  SizedBox(
                    width: w,
                    child: _Option(
                      option: o,
                      on: picked == o.value,
                      onTap: () => controller.answer(question.key, o.value),
                    ),
                  ),
              ],
            );
          },
        ),
      ],
    );
  }
}

class _Option extends StatelessWidget {
  const _Option({required this.option, required this.on, required this.onTap});
  final MatchOption option;
  final bool on;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      inMutuallyExclusiveGroup: true,
      checked: on,
      child: Material(
        color: on ? DogamColors.meok : AppColors.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadius.card),
          side: BorderSide(color: on ? DogamColors.meok : DogamColors.goldFaint),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.card),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(option.label,
                          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: on ? DogamColors.hanji : DogamColors.meok)),
                      const SizedBox(height: 2),
                      Text(option.hint,
                          style: TextStyle(fontSize: 12, color: on ? DogamColors.hanji.withValues(alpha: 0.7) : AppColors.muted)),
                    ],
                  ),
                ),
                if (on)
                  Container(
                    width: 22,
                    height: 22,
                    decoration: const BoxDecoration(color: DogamColors.gold, shape: BoxShape.circle),
                    child: const Icon(Icons.check, size: 14, color: DogamColors.meok),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _Waiting extends StatelessWidget {
  const _Waiting();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 36),
      decoration: BoxDecoration(
        color: DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.gold.withValues(alpha: 0.5)),
      ),
      child: const Column(
        children: [
          SulMark(size: 56),
          SizedBox(height: 12),
          Text('세 가지를 모두 고르면 여기에 어울리는 술이 나와요.',
              textAlign: TextAlign.center, style: TextStyle(fontSize: 16, color: DogamColors.meok)),
        ],
      ),
    );
  }
}

class _Result extends StatelessWidget {
  const _Result({required this.guide, required this.results, required this.onReset});
  final LocalGuide guide;
  final List<MatchResult> results;
  final VoidCallback onReset;

  @override
  Widget build(BuildContext context) {
    final best = results.first;
    final d = best.drink;
    final entry = drinkIcon(d.icon);
    final breweries = guide.breweries.where((b) => b.drinks.contains(d.name)).toList();
    final tables = guide.restaurants.where((r) => r.drinks.contains(d.name)).toList();
    final hanji70 = DogamColors.hanji.withValues(alpha: 0.7);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(color: DogamColors.meok, borderRadius: BorderRadius.circular(AppRadius.card)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('나에게 가장 잘 맞는 술', style: TextStyle(fontSize: 12, letterSpacing: 3, color: DogamColors.gold)),
              const SizedBox(height: 14),
              Row(
                children: [
                  IconBadge(entry, size: 60),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(d.name,
                            style: const TextStyle(fontSize: 30, fontWeight: FontWeight.w700, color: DogamColors.hanji)),
                        Text('${d.kind} · ${d.strength}', style: TextStyle(fontSize: 13, color: hanji70)),
                      ],
                    ),
                  ),
                  _PercentRing(percent: best.percent),
                ],
              ),
              const SizedBox(height: 14),
              for (final reason in best.reasons)
                Padding(
                  padding: const EdgeInsets.only(bottom: 4),
                  child: Row(
                    children: [
                      const Icon(Icons.check, size: 16, color: DogamColors.gold),
                      const SizedBox(width: 6),
                      Text(reason, style: const TextStyle(color: DogamColors.hanji)),
                    ],
                  ),
                ),
              const SizedBox(height: 8),
              Text('${d.taste}. ${d.story}', style: TextStyle(height: 1.6, color: DogamColors.hanji.withValues(alpha: 0.8))),
              const SizedBox(height: 10),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  Text('곁들일 음식', style: TextStyle(fontSize: 12, color: DogamColors.hanji.withValues(alpha: 0.6))),
                  for (final f in d.pairing) Tag(f, bg: DogamColors.gold.withValues(alpha: 0.2), fg: DogamColors.gold),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        _MeetBox(
          title: '빚는 양조장',
          link: '경험하기에서 찾아가기',
          page: DogamPageId.breweries,
          empty: '이 술을 빚는 양조장을 아직 소개하지 않았어요.',
          rows: [for (final b in breweries) (b.name, regionOf(b.town, b.area))],
        ),
        const SizedBox(height: 12),
        _MeetBox(
          title: '곁들이기 좋은 곳',
          link: '즐기기에서 더 보기',
          page: DogamPageId.table,
          empty: '이 술과 어울리는 곳을 고르고 있어요.',
          rows: [for (final r in tables) (r.name, r.region)],
        ),
        if (results.length > 1) ...[
          const SizedBox(height: 20),
          const Text('이 술도 어울려요', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: DogamColors.meok)),
          const SizedBox(height: 10),
          for (final r in results.skip(1).take(2)) _OtherRow(result: r),
        ],
        const SizedBox(height: 16),
        OutlinedButton.icon(onPressed: onReset, icon: const Icon(Icons.restart_alt, size: 16), label: const Text('다시 고르기')),
      ],
    );
  }
}

class _OtherRow extends StatelessWidget {
  const _OtherRow({required this.result});
  final MatchResult result;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldFaint),
      ),
      child: Row(
        children: [
          IconBadge(drinkIcon(result.drink.icon)),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(result.drink.name,
                          style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                    ),
                    Text('${result.percent}%', style: const TextStyle(fontWeight: FontWeight.w700, color: DogamColors.gold)),
                  ],
                ),
                const SizedBox(height: 6),
                ClipRRect(
                  borderRadius: BorderRadius.circular(AppRadius.pill),
                  child: LinearProgressIndicator(
                    value: result.percent / 100,
                    minHeight: 6,
                    color: DogamColors.gold,
                    backgroundColor: AppColors.line,
                  ),
                ),
                const SizedBox(height: 6),
                Text(result.drink.taste,
                    maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _MeetBox extends StatelessWidget {
  const _MeetBox({required this.title, required this.link, required this.page, required this.empty, required this.rows});
  final String title;
  final String link;
  final DogamPageId page;
  final String empty;
  final List<(String, String)> rows;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldFaint),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontSize: 12, letterSpacing: 3, color: DogamColors.gold)),
          const SizedBox(height: 10),
          if (rows.isEmpty) Text(empty, style: const TextStyle(fontSize: 14, color: AppColors.muted)),
          for (final (name, region) in rows)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Row(
                children: [
                  Expanded(child: Text(name, style: const TextStyle(fontWeight: FontWeight.w700, color: DogamColors.meok))),
                  Tag(region, bg: DogamColors.gold.withValues(alpha: 0.15), fg: DogamColors.gold),
                ],
              ),
            ),
          TextButton.icon(
            style: TextButton.styleFrom(foregroundColor: DogamColors.meok, padding: EdgeInsets.zero),
            onPressed: () => openDogamPage(context, page, replace: true),
            icon: const Icon(Icons.arrow_forward, size: 14),
            label: Text(link),
          ),
        ],
      ),
    );
  }
}

// 맞춤 정도 — 금빛 고리. 둘레에서 채울 만큼만 선을 긋습니다.
class _PercentRing extends StatelessWidget {
  const _PercentRing({required this.percent});
  final int percent;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: '맞춤 정도 $percent%',
      child: SizedBox(
        width: 84,
        height: 84,
        child: CustomPaint(
          painter: _RingPainter(percent / 100),
          child: Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text('$percent', style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: DogamColors.gold)),
                Text('% 맞춤', style: TextStyle(fontSize: 10, color: DogamColors.hanji.withValues(alpha: 0.7))),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  const _RingPainter(this.fraction);
  final double fraction;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final ring = rect.deflate(5);
    final base = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 6
      ..color = DogamColors.hanji.withValues(alpha: 0.15);
    canvas.drawArc(ring, 0, 2 * math.pi, false, base);
    canvas.drawArc(
      ring,
      -math.pi / 2,
      2 * math.pi * fraction.clamp(0, 1),
      false,
      base
        ..color = DogamColors.gold
        ..strokeCap = StrokeCap.round,
    );
  }

  @override
  bool shouldRepaint(_RingPainter old) => old.fraction != fraction;
}
