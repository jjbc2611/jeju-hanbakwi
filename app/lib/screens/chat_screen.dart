import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../auth/ai_key_store.dart';
import '../brand.dart';
import '../controllers/chat_controller.dart';
import '../models/chat.dart';
import '../theme.dart';
import 'dogam/dogam_nav.dart';
import 'spot_detail_screen.dart';

/// AI 챗봇 대화 화면. 로그인한 사람만 물을 수 있고, 무료 3번이 지나면 설정에서 내 AI 키를 넣게 안내합니다.
/// 상태는 ChatController, 서버 호출은 ApiClient 에 있습니다.
class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key, this.site = 'main'});

  /// [site]: 'main'(제주 한 바퀴) · 'dogam'(제주 술 도감 안내 챗봇)
  final String site;

  static Future<void> open(BuildContext context, {String site = 'main'}) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => ChatScreen(site: site)));

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  ChatController? _controller;
  final _input = TextEditingController();
  final _scroll = ScrollController();
  String _lastQuestion = '';

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_controller != null) return;
    final scope = AppScope.of(context);
    _controller = ChatController(api: scope.api, site: widget.site);
    _controller!.loadQuota();
  }

  @override
  void dispose() {
    _controller?.dispose();
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _send() => _ask(_input.text, fromInput: true);

  Future<void> _ask(String text, {bool fromInput = false}) async {
    _lastQuestion = text;
    if (fromInput) _input.clear();
    final done = _controller!.send(text);
    await done;
    if (_scroll.hasClients) {
      _scroll.animateTo(_scroll.position.maxScrollExtent, duration: const Duration(milliseconds: 200), curve: Curves.easeOut);
    }
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final c = _controller!;
    return Scaffold(
      appBar: AppBar(
        title: ListenableBuilder(
          listenable: Listenable.merge([c, scope.aiKey]),
          builder: (context, _) {
            final sub = ChatText.freeLeftText(c.freeLeft, hasOwnKey: scope.aiKey.hasKey);
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(widget.site == 'dogam' ? ChatText.titleDogam : ChatText.title, style: TextStyle(fontWeight: FontWeight.w800)),
                if (sub.isNotEmpty) Text(sub, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
              ],
            );
          },
        ),
      ),
      body: SafeArea(
        child: ListenableBuilder(
          listenable: scope.aiKey,
          builder: (context, _) => _chat(context, scope),
        ),
      ),
    );
  }

  Widget _chat(BuildContext context, AppScope scope) {
    final c = _controller!;
    return Column(
      children: [
        Expanded(
          child: ListenableBuilder(
            listenable: c,
            builder: (context, _) {
              final needKey = c.failure == ChatFailure.needKey;
              final noQuota = !scope.aiKey.hasKey && c.freeLeft == 0;
              return ListView(
                controller: _scroll,
                padding: const EdgeInsets.all(16),
                children: [
                  if (c.lines.isEmpty)
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(color: AppColors.sand, borderRadius: BorderRadius.circular(AppRadius.card)),
                      child: Text(widget.site == 'dogam' ? ChatText.helloDogam : ChatText.hello, style: const TextStyle(color: AppColors.muted)),
                    ),
                  // 도감 챗봇: 자주 묻는 질문을 단추로 보여 줍니다.
                  if (c.lines.isEmpty && widget.site == 'dogam')
                    Padding(
                      padding: const EdgeInsets.only(top: 8),
                      child: Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: [
                          for (final q in ChatText.dogamQuestions)
                            ActionChip(label: Text(q, style: const TextStyle(fontSize: 12)), onPressed: c.sending ? null : () => _ask(q)),
                        ],
                      ),
                    ),
                  for (final line in c.lines) _bubble(context, line),
                  if (c.sending)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 8),
                      child: Row(children: [
                        SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2)),
                        SizedBox(width: 8),
                        Text(ChatText.thinking, style: TextStyle(color: AppColors.muted)),
                      ]),
                    ),
                  if (c.error != null && !(needKey && scope.aiKey.hasKey))
                    Container(
                      margin: const EdgeInsets.only(top: 8),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        border: Border.all(color: AppColors.line),
                        borderRadius: BorderRadius.circular(AppRadius.card),
                      ),
                      child: SizedBox(width: double.infinity, child: Text(c.error!)),
                    ),
                  // 무료 3번이 끝나면 여기서 바로 내 키를 넣습니다. 저장하면 방금 묻던 질문을 입력칸에 다시 채워 줍니다.
                  if (!scope.aiKey.hasKey && (needKey || noQuota))
                    _KeyForm(aiKey: scope.aiKey, onSaved: () => _input.text = _lastQuestion),
                ],
              );
            },
          ),
        ),
        const Divider(height: 1, color: AppColors.line),
        Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _input,
                  maxLength: ChatController.maxLength,
                  textInputAction: TextInputAction.send,
                  onSubmitted: (_) => _send(),
                  decoration: InputDecoration(
                    hintText: widget.site == 'dogam' ? ChatText.placeholderDogam : ChatText.placeholder,
                    counterText: '',
                    isDense: true,
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(999)),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              ListenableBuilder(
                listenable: c,
                builder: (context, _) => IconButton.filled(
                  tooltip: '보내기',
                  onPressed: c.sending ? null : _send,
                  icon: const Icon(Icons.send, size: 18),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  /// 링크(/dogam/aragil 같은 경로)를 앱의 도감 화면으로 엽니다. 모르는 경로는 열지 않습니다.
  void _openLink(BuildContext context, ChatLink link) {
    final name = link.href.split('?').first.split('/').last;
    for (final id in DogamPageId.values) {
      if (id.name == name) {
        openDogamPage(context, id);
        return;
      }
    }
  }

  Widget _bubble(BuildContext context, ChatLine line) {
    final bubble = Container(
      constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).width * 0.8),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: line.isUser ? AppColors.primary : AppColors.sand,
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: Text(line.content, style: TextStyle(color: line.isUser ? Colors.white : AppColors.ink)),
    );
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Column(
        crossAxisAlignment: line.isUser ? CrossAxisAlignment.end : CrossAxisAlignment.start,
        children: [
          bubble,
          if (line.links.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Wrap(
                spacing: 6,
                runSpacing: 6,
                children: [
                  for (final link in line.links)
                    ActionChip(
                      label: Text('${link.title} →', style: const TextStyle(fontSize: 12, color: DogamColors.bam)),
                      onPressed: () => _openLink(context, link),
                    ),
                ],
              ),
            ),
          if (line.sources.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Wrap(
                spacing: 6,
                runSpacing: 6,
                children: [
                  for (final spot in line.sources)
                    ActionChip(
                      label: Text(spot.title, style: const TextStyle(fontSize: 12, color: AppColors.secondary)),
                      onPressed: () => SpotDetailScreen.open(context, spotId: spot.id, initial: spot),
                    ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

/// 무료 3번이 끝났을 때 대화 화면 안에서 내 AI 키를 넣는 입력칸. 키는 이 기기에만 보관합니다.
class _KeyForm extends StatefulWidget {
  const _KeyForm({required this.aiKey, required this.onSaved});
  final AiKeyStore aiKey;
  final VoidCallback onSaved;

  @override
  State<_KeyForm> createState() => _KeyFormState();
}

class _KeyFormState extends State<_KeyForm> {
  final _raw = TextEditingController();
  String? _message;

  @override
  void dispose() {
    _raw.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final problem = await widget.aiKey.save(_raw.text);
    if (!mounted) return;
    if (problem == null) {
      widget.onSaved();
    } else {
      setState(() => _message = problem);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        border: Border.all(color: AppColors.line),
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(ChatText.noFree, style: TextStyle(fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          const Text(ChatText.keyHelp, style: TextStyle(fontSize: 12, color: AppColors.muted)),
          const SizedBox(height: 8),
          TextField(
            controller: _raw,
            obscureText: true,
            autocorrect: false,
            enableSuggestions: false,
            decoration: InputDecoration(
              hintText: ChatText.keyPlaceholder,
              isDense: true,
              errorText: _message,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(999)),
            ),
          ),
          const SizedBox(height: 8),
          SizedBox(
            width: double.infinity,
            child: FilledButton(onPressed: _save, child: const Text(ChatText.keySave)),
          ),
        ],
      ),
    );
  }
}
