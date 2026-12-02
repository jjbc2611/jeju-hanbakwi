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
  });

  final String title;
  final C Function(ApiClient api) create;

  /// 자료가 오기 전에도 보이는 머리(장 머리 · 첫 화면).
  final List<Widget> header;

  /// 자료가 왔을 때의 본문.
  final List<Widget> Function(BuildContext context, C controller, LocalGuide guide) builder;

  /// 메뉴에서 지금 화면을 표시하려고 받습니다(홈이면 null).
  final DogamPageId? current;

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
      appBar: AppBar(
        backgroundColor: DogamColors.hanji,
        title: Text(widget.title, style: serifStyle(fontWeight: FontWeight.w700, color: DogamColors.meok)),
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

/// 학습용 표시 · 음주 나이 안내. 도감의 모든 화면 맨 위에 둡니다(숨기지 않습니다).
class DogamNotice extends StatelessWidget {
  const DogamNotice(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: DogamColors.hanji,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: AppColors.line),
      ),
      child: Text(text, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
    );
  }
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
