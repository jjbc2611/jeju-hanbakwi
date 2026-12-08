// 도감 화면들이 함께 쓰는 작은 부품: 화면 틀 · 학습용 안내 · 장 머리 · 도장 · 동그란 그림 · 구매 단추 · 알약 단추.
// 웹의 components/local/LocalParts.tsx 와 같은 역할입니다.

import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../api/api_client.dart';
import '../../app_scope.dart';
import '../../brand.dart';
import '../../controllers/topics_controllers.dart';
import '../../dogam.dart';
import '../../dogam_icons.dart';
import '../chat_screen.dart';
import '../../models/local_guide.dart';
import '../../theme.dart';
import '../../widgets/state_views.dart';
import 'dogam_nav.dart';

/// 바깥 주소를 브라우저로 엽니다. 열지 못하면(기기에 브라우저가 없거나 테스트 중) 조용히 넘어갑니다.
Future<void> openOutside(String url) async {
  try {
    await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
  } catch (_) {
    // 열지 못해도 화면은 그대로 둡니다.
  }
}

/// 도감 화면의 틀: 한지빛 머리(메뉴 단추) + 불러오기 · 오류 · 다시 불러오기 상태 + 본문 목록.
/// 컨트롤러는 화면마다 다르지만(고른 것이 다름) 불러오는 자료는 모두 같은 `GET /topics/local` 입니다.
class DogamScaffold<C extends LocalController> extends StatefulWidget {
  const DogamScaffold({
    super.key,
    required this.title,
    required this.create,
    required this.builder,
    this.header = const [],
    this.current,
    this.notes,
    this.showNotice = true,
  });

  final String title;
  final C Function(ApiClient api) create;

  /// 자료가 오기 전에도 보이는 머리(장 머리 · 첫 화면).
  final List<Widget> header;

  /// 자료가 왔을 때의 본문.
  final List<Widget> Function(BuildContext context, C controller, LocalGuide guide) builder;

  /// 메뉴에서 지금 화면을 표시하려고 받습니다(홈이면 null).
  final DogamPageId? current;

  /// 맨 아래 학습용 표시 밑에 작게 덧붙이는 "예시 자료" 안내(없으면 null).
  final List<String> Function(LocalGuide guide)? notes;

  /// 맨 아래 학습용 표시(홈은 이미 맨 아래 안내가 있어 끕니다).
  final bool showNotice;

  @override
  State<DogamScaffold<C>> createState() => _DogamScaffoldState<C>();
}

class _DogamScaffoldState<C extends LocalController> extends State<DogamScaffold<C>> {
  late final C _controller;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    _controller = widget.create(AppScope.of(context).api)..load();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.sand,
      // 도감은 쌓인 화면이라 바깥 틀의 챗봇 단추가 가려집니다. 같은 단추를 먹색 · 금빛으로 한 번 더 둡니다.
      floatingActionButton: FloatingActionButton.extended(
        heroTag: 'dogam-chat',
        tooltip: ChatText.open,
        backgroundColor: DogamColors.goldLight,
        foregroundColor: DogamColors.meok,
        onPressed: () => ChatScreen.open(context, site: 'dogam'),
        icon: const Icon(Icons.chat_bubble_outline),
        label: const Text(ChatText.openLabel, style: TextStyle(fontWeight: FontWeight.bold)),
      ),
      appBar: AppBar(
        backgroundColor: DogamColors.hanji,
        title: Row(
          children: [
            const DogamLogo(),
            const SizedBox(width: 10),
            Flexible(child: Text(widget.title, style: serifStyle(fontWeight: FontWeight.w700, color: DogamColors.meok))),
          ],
        ),
        actions: [DogamMenuButton(current: widget.current)],
        bottom: const PreferredSize(
          preferredSize: Size.fromHeight(1),
          child: ColoredBox(color: DogamColors.goldFaint, child: SizedBox(height: 1, width: double.infinity)),
        ),
      ),
      body: SafeArea(
        child: ListenableBuilder(
          listenable: _controller,
          builder: (context, _) {
            final c = _controller;
            final g = c.data;
            return CenteredBody(
              maxWidth: 760,
              child: ListView(
                padding: const EdgeInsets.only(bottom: 32),
                children: [
                  ...widget.header,
                  if (g == null && c.error != null)
                    Padding(padding: const EdgeInsets.all(16), child: ErrorView(message: c.error!, onRetry: c.load))
                  else if (g == null)
                    const Padding(padding: EdgeInsets.all(48), child: LoadingView())
                  else ...[
                    if (c.loading) const LinearProgressIndicator(color: DogamColors.gold),
                    if (c.error != null)
                      Padding(padding: const EdgeInsets.all(16), child: ErrorView(message: c.error!, onRetry: c.load)),
                    ...widget.builder(context, c, g),
                    if (widget.showNotice)
                      Gutter(
                        top: 40,
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          DogamNotice(g.notice),
                          for (final n in widget.notes?.call(g) ?? const <String>[]) DogamExampleNote(n),
                        ]),
                      ),
                  ],
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}

/// 여섯 장으로 가는 메뉴(웹 도감 머리의 메뉴). 지금 화면은 굵게 표시합니다.
class DogamMenuButton extends StatelessWidget {
  const DogamMenuButton({super.key, this.current});
  final DogamPageId? current;

  @override
  Widget build(BuildContext context) {
    return PopupMenuButton<DogamPageId>(
      tooltip: '도감 메뉴',
      icon: const Icon(Icons.menu_book_outlined, color: DogamColors.meok),
      onSelected: (id) => openDogamPage(context, id, replace: current != null),
      itemBuilder: (context) => [
        for (final p in Dogam.pages)
          PopupMenuItem(
            value: p.id,
            child: Text(
              '${p.mark}  ${p.label}',
              style: TextStyle(fontWeight: p.id == current ? FontWeight.w700 : FontWeight.normal),
            ),
          ),
      ],
    );
  }
}

/// 공통 바깥 여백. 도감 화면은 좌우 16 을 씁니다.
class Gutter extends StatelessWidget {
  const Gutter({super.key, required this.child, this.top = 0, this.bottom = 0});
  final Widget child;
  final double top;
  final double bottom;

  @override
  Widget build(BuildContext context) =>
      Padding(padding: EdgeInsets.fromLTRB(16, top, 16, bottom), child: child);
}

/// 학습용 표시 · 음주 나이 안내. 눈에 띄지 않게 작은 글씨로, 도감 각 화면 맨 아래에 둡니다(숨기지 않습니다).
class DogamNotice extends StatelessWidget {
  const DogamNotice(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.only(top: 14),
      decoration: const BoxDecoration(border: Border(top: BorderSide(color: DogamColors.goldFaint))),
      child: Text(text, style: TextStyle(fontSize: 11.5, height: 1.5, color: AppColors.muted.withValues(alpha: 0.85))),
    );
  }
}

/// "예시 자료" 안내 — 학습용 표시 바로 아래, 같은 작은 글씨로.
class DogamExampleNote extends StatelessWidget {
  const DogamExampleNote(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(top: 6),
        child: Text.rich(
          TextSpan(children: [
            const TextSpan(text: '예시 자료', style: TextStyle(fontWeight: FontWeight.w700, color: DogamColors.dongbaek)),
            TextSpan(text: ' · $text'),
          ]),
          style: TextStyle(fontSize: 11.5, height: 1.5, color: AppColors.muted.withValues(alpha: 0.85)),
        ),
      );
}

/// 장 머리: 큰 차례 번호 · 제목 · 한 줄, 아래 금빛 선.
class ChapterHead extends StatelessWidget {
  const ChapterHead({super.key, required this.mark, required this.title, required this.line, this.label, this.trailing});
  final String mark;
  final String title;
  final String line;
  final String? label; // 제목 위 작은 머리글(홈의 장 머리)
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.only(bottom: 12),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: DogamColors.goldLine))),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Text(mark, style: serifStyle(fontWeight: FontWeight.w600, fontSize: 40, height: 1, color: DogamColors.gold)),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (label != null) Text(label!, style: const TextStyle(fontSize: 12, letterSpacing: 3, color: DogamColors.gold)),
                Text(title, style: serifStyle(fontSize: 22, fontWeight: FontWeight.w700, color: DogamColors.meok)),
                const SizedBox(height: 2),
                Text(line, style: serifStyle(fontWeight: FontWeight.w600, color: AppColors.muted)),
              ],
            ),
          ),
          if (trailing != null) trailing!,
        ],
      ),
    );
  }
}

/// 작은 머리글 + 오른쪽으로 뻗는 금빛 선(알기 화면의 "나는 곳" 같은 칸 이름).
class GoldLabel extends StatelessWidget {
  const GoldLabel(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Text(text, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 3, color: DogamColors.gold)),
        const SizedBox(width: 10),
        const Expanded(child: Divider(color: DogamColors.goldFaint, height: 1)),
      ],
    );
  }
}

/// 술 이름 첫 글자를 새긴 네모 도장. 흰 도장(메밀꽃)과 먹색 바탕 위 도장은 금빛 테를 둘러 바탕과 구별합니다.
class Seal extends StatelessWidget {
  const Seal({super.key, required this.char, required this.tone, this.small = false, this.onDark = false});
  final String char;
  final Tone tone;
  final bool small;
  final bool onDark;

  @override
  Widget build(BuildContext context) {
    final size = small ? 40.0 : 56.0;
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: tone.bg,
        borderRadius: BorderRadius.circular(6),
        border: tone.night || onDark ? Border.all(color: DogamColors.gold) : null,
        boxShadow: const [BoxShadow(color: Color(0x22000000), blurRadius: 2, offset: Offset(0, 1))],
      ),
      child: Text(char, style: serifStyle(fontSize: small ? 18 : 24, fontWeight: FontWeight.w700, color: tone.text)),
    );
  }
}

/// 꽃술 표시: 그 꽃의 색 한 가지로 칠한 갸름한 다섯 꽃잎. 흰 꽃(메밀꽃)은 바깥에 금빛 테를 얇게 두릅니다.
class FlowerSeal extends StatelessWidget {
  const FlowerSeal({super.key, required this.tone, this.size = 40});
  final Tone tone;
  final double size;

  @override
  Widget build(BuildContext context) {
    return ExcludeSemantics(child: CustomPaint(size: Size.square(size), painter: _FlowerSealPainter(tone)));
  }
}

class _FlowerSealPainter extends CustomPainter {
  const _FlowerSealPainter(this.tone);
  final Tone tone;

  // 40 × 40 그림 위쪽의 꽃잎 한 장(웹 LocalParts.tsx 의 PETAL 과 같은 모양)
  static Path _petal() => Path()
    ..moveTo(20, 19.5)
    ..cubicTo(13.4, 15.4, 12.6, 5.4, 20, 2.8)
    ..cubicTo(27.4, 5.4, 26.6, 15.4, 20, 19.5)
    ..close();

  static Path _flower() {
    final flower = Path();
    for (var i = 0; i < 5; i++) {
      final turn = Matrix4.identity()
        ..translateByDouble(20, 20, 0, 1)
        ..rotateZ(i * 72 * 3.141592653589793 / 180)
        ..translateByDouble(-20, -20, 0, 1);
      flower.addPath(_petal().transform(turn.storage), Offset.zero);
    }
    flower.addOval(Rect.fromCircle(center: const Offset(20, 20), radius: 2.4));
    return flower;
  }

  @override
  void paint(Canvas canvas, Size size) {
    // 그림 단위는 -1 ~ 41(테 두께 자리)이라 42 로 나눠 맞춥니다.
    canvas.scale(size.width / 42, size.height / 42);
    canvas.translate(1, 1);
    final flower = _flower();
    if (tone.night) {
      canvas.drawPath(
        flower,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.2
          ..strokeJoin = StrokeJoin.round
          ..color = DogamColors.gold,
      );
    }
    canvas.drawPath(flower, Paint()..color = tone.accent);
  }

  @override
  bool shouldRepaint(_FlowerSealPainter old) => old.tone != tone;
}

/// 푸드페어링 표시: 술 색 동그라미 안에 술잔에 이는 물결(겹친 동그라미)과 이름 첫 글자. 금빛 테를 두릅니다.
class PairingSeal extends StatelessWidget {
  const PairingSeal({super.key, required this.char, required this.tone});
  final String char;
  final Tone tone;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 40,
      height: 40,
      decoration: BoxDecoration(
        color: tone.bg,
        shape: BoxShape.circle,
        border: Border.all(color: DogamColors.gold.withValues(alpha: 0.75)),
        boxShadow: const [BoxShadow(color: Color(0x22000000), blurRadius: 2, offset: Offset(0, 1))],
      ),
      child: CustomPaint(
        painter: _RipplePainter(tone.text),
        child: Center(
          child: ExcludeSemantics(
            child: Text(char, style: serifStyle(fontSize: 18, fontWeight: FontWeight.w700, color: tone.text)),
          ),
        ),
      ),
    );
  }
}

class _RipplePainter extends CustomPainter {
  const _RipplePainter(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final unit = size.width / 100;
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2 * unit
      ..color = color.withValues(alpha: 0.4);
    for (final r in [46.0, 36.0, 26.0]) {
      canvas.drawCircle(size.center(Offset.zero), r * unit, paint);
    }
  }

  @override
  bool shouldRepaint(_RipplePainter old) => old.color != color;
}

/// 도감 로고: 먹색 네모 위에 금빛 선으로 그린 술병과 잔(웹 SulIcon.tsx 의 BottleCupIcon 과 같은 그림).
class DogamLogo extends StatelessWidget {
  const DogamLogo({super.key, this.size = 36});
  final double size;

  @override
  Widget build(BuildContext context) {
    return ExcludeSemantics(
      child: Container(
        width: size,
        height: size,
        padding: EdgeInsets.all(size * 0.2),
        decoration: BoxDecoration(color: DogamColors.meok, borderRadius: BorderRadius.circular(6)),
        child: const CustomPaint(painter: _BottleCupPainter()),
      ),
    );
  }
}

class _BottleCupPainter extends CustomPainter {
  const _BottleCupPainter();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 24, size.height / 24);
    final line = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..color = DogamColors.gold;
    // 병 입과 목 · 둥근 배. 오른쪽 배는 잔 뒤로 숨습니다
    canvas.drawOval(Rect.fromCenter(center: const Offset(9, 3.4), width: 4.8, height: 1.8), line);
    canvas.drawPath(
      Path()
        ..moveTo(6.7, 3.6)
        ..cubicTo(6.7, 5.6, 7.6, 6.3, 7.6, 7.7)
        ..cubicTo(7.6, 9.4, 3.5, 11.6, 3.5, 16.3)
        ..cubicTo(3.5, 19.4, 5.6, 20.8, 9.0, 20.8)
        ..lineTo(10.6, 20.8),
      line,
    );
    canvas.drawPath(
      Path()
        ..moveTo(11.3, 3.6)
        ..cubicTo(11.3, 5.6, 10.4, 6.3, 10.4, 7.7)
        ..cubicTo(10.4, 9.1, 13.0, 10.7, 13.9, 13.4),
      line,
    );
    // 잔
    canvas.drawOval(Rect.fromCenter(center: const Offset(16.8, 14.6), width: 7.2, height: 2.2), line);
    canvas.drawPath(
      Path()
        ..moveTo(13.2, 14.6)
        ..lineTo(13.2, 18.1)
        ..cubicTo(13.2, 19.5, 14.8, 20.7, 16.8, 20.7)
        ..cubicTo(18.8, 20.7, 20.4, 19.5, 20.4, 18.1)
        ..lineTo(20.4, 14.6),
      line,
    );
  }

  @override
  bool shouldRepaint(_BottleCupPainter old) => false;
}

/// 동그란 옅은 바탕 위의 그림.
class IconBadge extends StatelessWidget {
  const IconBadge(this.entry, {super.key, this.size = 48});
  final IconEntry entry;
  final double size;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: entry.label,
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(color: entry.tone.soft, shape: BoxShape.circle),
        alignment: Alignment.center,
        child: entry.draw(size * 0.5),
      ),
    );
  }
}

/// 알약 꼬리표(분류 · 지역 · 음식 이름).
class Tag extends StatelessWidget {
  const Tag(this.text, {super.key, this.bg = DogamColors.hanji, this.fg = DogamColors.meok, this.bold = true});
  final String text;
  final Color bg;
  final Color fg;
  final bool bold;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(AppRadius.pill)),
      child: Text(text, style: TextStyle(fontSize: 12, color: fg, fontWeight: bold ? FontWeight.w700 : FontWeight.normal)),
    );
  }
}

/// 거르기 단추(전체 · 분류 · 시 · 술). 고르면 먹색으로 채웁니다.
class PillButton extends StatelessWidget {
  const PillButton({super.key, required this.label, required this.selected, required this.onTap, this.icon, this.count});
  final String label;
  final bool selected;
  final VoidCallback onTap;
  final String? icon; // 그림 파일 이름(웹의 lucide 이름)
  final int? count;

  @override
  Widget build(BuildContext context) {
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
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (icon != null) ...[DogamGlyph(icon!, size: 15, color: DogamColors.gold), const SizedBox(width: 4)],
                Text(label,
                    style: TextStyle(
                        fontSize: 14, fontWeight: FontWeight.w700, color: selected ? DogamColors.hanji : DogamColors.meok)),
                if (count != null) ...[
                  const SizedBox(width: 6),
                  Text('$count', style: TextStyle(fontSize: 13, color: selected ? DogamColors.gold : AppColors.muted)),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 탐라아라길 술을 사러 가는 단추. 공식 구매처를 아직 모르면 쇼핑 검색으로 잇고, 단추 글은 짧게 "구매처"로 씁니다.
/// [compact] 면 동그란 가방 그림만(카드 귀퉁이용), 아니면 글이 붙은 알약 단추입니다.
class BuyButton extends StatelessWidget {
  const BuyButton({super.key, required this.company, this.name = '', this.compact = false, this.dark = false});
  final LocalCompany company;
  final String name;
  final bool compact;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final link = buyLink(company, name);
    final bg = dark ? DogamColors.gold : DogamColors.meok;
    final fg = dark ? DogamColors.meok : DogamColors.hanji;
    if (compact) {
      return Tooltip(
        message: link.label,
        child: Material(
          color: bg,
          shape: const CircleBorder(),
          child: InkWell(
            customBorder: const CircleBorder(),
            onTap: () => openOutside(link.href),
            child: SizedBox(
              width: 40,
              height: 40,
              child: Icon(Icons.shopping_bag_outlined, size: 18, color: dark ? DogamColors.meok : DogamColors.gold),
            ),
          ),
        ),
      );
    }
    return FilledButton.icon(
      style: FilledButton.styleFrom(backgroundColor: bg, foregroundColor: fg),
      onPressed: () => openOutside(link.href),
      icon: const Icon(Icons.shopping_bag_outlined, size: 16),
      label: Text(link.official ? '구매하러 가기' : '구매처'),
    );
  }
}

/// 술은 만 19세부터. 구매 단추 가까이에 늘 함께 둡니다.
class AgeNote extends StatelessWidget {
  const AgeNote({super.key, required this.company, this.dark = false});
  final LocalCompany company;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    return Text(
      '술은 만 19세부터 살 수 있어요.${company.shopUrl.isEmpty ? ' 공식 구매처를 확인하기 전이라 쇼핑 검색으로 이어 드려요.' : ''}',
      style: TextStyle(fontSize: 12, color: dark ? DogamColors.hanji.withValues(alpha: 0.6) : AppColors.muted),
    );
  }
}

/// 술 모양 표시 — 웹의 SulIcon 과 같은 호리병 그림.
class SulMark extends StatelessWidget {
  const SulMark({super.key, this.size = 36, this.inverted = false});
  final double size;
  final bool inverted; // 고른 것: 금빛 바탕에 먹색 그림

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(color: inverted ? DogamColors.gold : DogamColors.meok, shape: BoxShape.circle),
      alignment: Alignment.center,
      child: DogamGlyph('sul', size: size * 0.5, color: inverted ? DogamColors.meok : DogamColors.gold),
    );
  }
}
