// 01 탐라아라길 — 양조장 소개 · 홍보 화면(학습용 샘플). 웹의 /dogam/aragil 과 같은 차례:
// 첫 화면(먹색) → 양조장의 시간(연표) → 꽃술 3종 → 푸드페어링 4종.
// 맛 · 원료 같은 제품 정보는 회사에 확인하라는 조건이 있어 아직 적지 않고 "곧 소개합니다" 자리로 비워 둡니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/topics_controllers.dart';
import '../../dogam.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import 'dogam_parts.dart';
import 'jeju_scenes.dart';

class AragilScreen extends StatelessWidget {
  const AragilScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final page = Dogam.page(DogamPageId.aragil);
    return DogamScaffold<LocalController>(
      title: page.label,
      current: page.id,
      create: (api) => LocalController(api: api),
      builder: (context, c, g) {
        final flowers = lineupItems(g.company, '꽃술');
        final pairings = lineupItems(g.company, '푸드페어링');
        return [
          Gutter(top: 16, child: DogamNotice(g.notice)),
          Gutter(top: 16, child: _Hero(company: g.company)),
          Gutter(top: 24, child: _History(company: g.company)),
          Gutter(
            top: 32,
            child: ChapterHead(mark: '01', title: '꽃술 ${flowers.length}종', line: '제주의 계절을 한 잔에 담습니다'),
          ),
          if (flowers.isEmpty) const Gutter(top: 12, child: _Preparing()),
          for (var i = 0; i < flowers.length; i++)
            Gutter(top: 12, child: _FlowerCard(company: g.company, name: flowers[i], tone: toneAt(flowerTones, i))),
          Gutter(
            top: 32,
            child: ChapterHead(mark: '02', title: '푸드페어링 ${pairings.length}종', line: '제주의 맛 곁에 놓일 한 잔'),
          ),
          if (pairings.isEmpty) const Gutter(top: 12, child: _Preparing()),
          for (var i = 0; i < pairings.length; i++)
            Gutter(top: 12, child: _PairingCard(company: g.company, name: pairings[i], tone: toneAt(pairingTones, i))),
        ];
      },
    );
  }
}

class _Preparing extends StatelessWidget {
  const _Preparing();

  @override
  Widget build(BuildContext context) =>
      const Text('소개할 술을 준비하고 있어요.', style: TextStyle(color: AppColors.muted));
}

// 첫 화면: 먹색 바탕에 옅은 창살 무늬.
class _Hero extends StatelessWidget {
  const _Hero({required this.company});
  final LocalCompany company;

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(AppRadius.card),
      child: CustomPaint(
        // 창살은 아주 옅어서 글 위에 겹쳐 그려도 읽는 데 방해되지 않습니다.
        foregroundPainter: const LatticePainter(opacity: 0.08),
        child: Container(
          color: DogamColors.meok,
          padding: const EdgeInsets.fromLTRB(24, 36, 24, 28),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('${company.where} · 전통주 양조장',
                  style: const TextStyle(fontSize: 12, letterSpacing: 3, color: DogamColors.gold)),
              const SizedBox(height: 14),
              Text(company.name,
                  style: const TextStyle(fontSize: 32, height: 1.2, fontWeight: FontWeight.w700, color: DogamColors.hanji)),
              const SizedBox(height: 14),
              Container(height: 1, width: 64, color: DogamColors.gold),
              const SizedBox(height: 14),
              Text(company.nameStory,
                  style: TextStyle(height: 1.6, color: DogamColors.hanji.withValues(alpha: 0.85))),
              const SizedBox(height: 20),
              BuyButton(company: company, dark: true),
              const SizedBox(height: 12),
              AgeNote(company: company, dark: true),
            ],
          ),
        ),
      ),
    );
  }
}

// 양조장의 시간 — 먹색 첫 화면 바로 아래라 한지 바탕으로 밝혀 숨을 돌리게 합니다. 휴대폰 폭이라 세로 연표입니다.
class _History extends StatelessWidget {
  const _History({required this.company});
  final LocalCompany company;

  @override
  Widget build(BuildContext context) {
    final steps = [for (final line in company.history) (line, historyMark(line))];
    final span = steps.isEmpty ? '' : '${steps.first.$2} — ${steps.last.$2}';
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldFaint),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('이야기', style: TextStyle(fontSize: 12, letterSpacing: 3, color: DogamColors.gold)),
          const SizedBox(height: 4),
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              const Expanded(
                child: Text('양조장의 시간',
                    style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: DogamColors.meok)),
              ),
              if (span.isNotEmpty) Text(span, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
            ],
          ),
          const SizedBox(height: 20),
          for (var i = 0; i < steps.length; i++)
            _HistoryStep(line: steps[i].$1, mark: steps[i].$2, last: i == steps.length - 1),
          const Divider(color: DogamColors.goldFaint, height: 24),
          Text('${company.confirm} (출처: ${company.source})', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
        ],
      ),
    );
  }
}

class _HistoryStep extends StatelessWidget {
  const _HistoryStep({required this.line, required this.mark, required this.last});
  final String line;
  final String mark;
  final bool last;

  @override
  Widget build(BuildContext context) {
    // 왼쪽 금빛 줄 위의 마름모 점. 마지막(지금)은 금빛으로 채워 "여기까지 왔다"를 보입니다.
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SizedBox(
            width: 20,
            child: Stack(
              alignment: Alignment.topCenter,
              children: [
                Positioned.fill(
                  child: Center(child: Container(width: 1, color: last ? Colors.transparent : DogamColors.goldLine)),
                ),
                Padding(
                  padding: const EdgeInsets.only(top: 8),
                  child: Transform.rotate(
                    angle: 0.785398,
                    child: Container(
                      width: 10,
                      height: 10,
                      decoration: BoxDecoration(
                        color: last ? DogamColors.gold : DogamColors.hanji,
                        border: Border.all(color: DogamColors.gold),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(bottom: 20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(mark,
                      style: const TextStyle(fontSize: 26, height: 1.1, fontWeight: FontWeight.w700, color: DogamColors.gold)),
                  const SizedBox(height: 6),
                  Text(line, style: const TextStyle(height: 1.5, color: DogamColors.meok)),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// 꽃술: 족자처럼 세로로 긴 카드. 꽃 무늬와 이름 첫 글자 도장, 오른쪽 위에 구매 단추. 메밀꽃은 먹색 카드에 흰빛으로.
class _FlowerCard extends StatelessWidget {
  const _FlowerCard({required this.company, required this.name, required this.tone});
  final LocalCompany company;
  final String name;
  final Tone tone;

  @override
  Widget build(BuildContext context) {
    final night = tone.night;
    return Container(
      constraints: const BoxConstraints(minHeight: 240),
      decoration: BoxDecoration(
        color: night ? DogamColors.meok : DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: night ? DogamColors.gold.withValues(alpha: 0.5) : DogamColors.goldFaint),
      ),
      clipBehavior: Clip.antiAlias,
      child: Stack(
        children: [
          Positioned(
            right: -40,
            top: -40,
            child: Opacity(
              opacity: night ? 0.2 : 0.15,
              child: CustomPaint(size: const Size(180, 180), painter: _FlowerMarkPainter(tone.accent)),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Seal(char: sealChar(name), tone: tone),
                    BuyButton(company: company, name: name, compact: true, dark: night),
                  ],
                ),
                const SizedBox(height: 48),
                Text(name, style: TextStyle(fontSize: 28, fontWeight: FontWeight.w700, color: tone.accent)),
                const SizedBox(height: 12),
                Container(height: 1, width: 40, color: DogamColors.gold),
                const SizedBox(height: 12),
                _Coming(label: '이 꽃술의 이야기를 빚고 있어요', dark: night),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// 푸드페어링: 위에 색 띠와 술잔 무늬(겹친 동그라미), 아래에 이름과 "어울리는 음식" 자리.
class _PairingCard extends StatelessWidget {
  const _PairingCard({required this.company, required this.name, required this.tone});
  final LocalCompany company;
  final String name;
  final Tone tone;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: DogamColors.goldFaint),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            height: 120,
            color: tone.bg,
            alignment: Alignment.center,
            child: Stack(
              alignment: Alignment.center,
              children: [
                for (final r in [52.0, 40.0, 28.0, 16.0])
                  Container(
                    width: r * 2,
                    height: r * 2,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: tone.text.withValues(alpha: 0.25)),
                    ),
                  ),
                Text(sealChar(name), style: TextStyle(fontSize: 34, fontWeight: FontWeight.w700, color: tone.text)),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(name,
                          style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                    ),
                    BuyButton(company: company, name: name, compact: true),
                  ],
                ),
                const SizedBox(height: 10),
                const Text('어울리는 음식', style: TextStyle(fontSize: 12, letterSpacing: 2, color: DogamColors.gold)),
                const SizedBox(height: 8),
                const _Coming(label: '함께 놓일 제주의 맛을 고르고 있어요'),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// 아직 넣지 않은 내용 자리. 글 대신 옅은 줄을 깔아 "곧 채워질 자리"로 보이게 합니다.
class _Coming extends StatelessWidget {
  const _Coming({required this.label, this.dark = false});
  final String label;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final bar = dark ? DogamColors.hanji.withValues(alpha: 0.15) : AppColors.line;
    Widget line(double f) => FractionallySizedBox(
          widthFactor: f,
          child: Container(
            height: 6,
            decoration: BoxDecoration(color: bar, borderRadius: BorderRadius.circular(AppRadius.pill)),
          ),
        );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: TextStyle(fontSize: 14, color: dark ? DogamColors.hanji.withValues(alpha: 0.7) : AppColors.muted)),
        const SizedBox(height: 8),
        line(1),
        const SizedBox(height: 6),
        line(0.75),
        const SizedBox(height: 8),
        const Text('곧 소개합니다',
            style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 2, color: DogamColors.gold)),
      ],
    );
  }
}

/// 다섯 꽃잎 무늬. 카드마다 꽃술의 색으로 칠합니다.
class _FlowerMarkPainter extends CustomPainter {
  const _FlowerMarkPainter(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 100;
    final paint = Paint()..color = color;
    canvas.scale(s);
    for (var i = 0; i < 5; i++) {
      canvas.save();
      canvas.translate(50, 50);
      canvas.rotate(i * 72 * 3.1415926 / 180);
      canvas.drawOval(Rect.fromCenter(center: const Offset(0, -23), width: 30, height: 44), paint);
      canvas.restore();
    }
    canvas.drawCircle(const Offset(50, 50), 8, paint);
  }

  @override
  bool shouldRepaint(_FlowerMarkPainter old) => old.color != color;
}
