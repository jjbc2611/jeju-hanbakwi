import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/chat_controller.dart';
import '../models/chat.dart';
import '../theme.dart';
import 'settings_screen.dart';
import 'spot_detail_screen.dart';

/// AI 챗봇 대화 화면. 로그인한 사람만 물을 수 있고, 무료 3번이 지나면 설정에서 내 AI 키를 넣게 안내합니다.
/// 상태는 ChatController, 서버 호출은 ApiClient 에 있습니다.
class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key});

  static Future<void> open(BuildContext context) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const ChatScreen()));

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  ChatController? _controller;
  final _input = TextEditingController();
  final _scroll = ScrollController();

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_controller != null) return;
    final scope = AppScope.of(context);
    _controller = ChatController(api: scope.api);
    if (scope.auth.loggedIn) _controller!.loadQuota();
  }

  @override
  void dispose() {
    _controller?.dispose();
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    final text = _input.text;
    _input.clear();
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
          listenable: Listenable.merge([c, scope.aiKey, scope.auth]),
          builder: (context, _) {
            final sub = scope.auth.loggedIn
                ? ChatText.freeLeftText(c.freeLeft, hasOwnKey: scope.aiKey.hasKey)
                : '';
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(ChatText.title, style: TextStyle(fontWeight: FontWeight.w800)),
                if (sub.isNotEmpty) Text(sub, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
              ],
            );
          },
        ),
      ),
      body: SafeArea(
        child: ListenableBuilder(
          listenable: Listenable.merge([scope.auth, scope.aiKey]),
          builder: (context, _) => scope.auth.loggedIn ? _chat(context, scope) : _loginNeeded(context),
        ),
      ),
    );
  }

  Widget _loginNeeded(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.lock_outline, size: 36, color: AppColors.muted),
          const SizedBox(height: 12),
          Text(ChatText.loginNeeded, textAlign: TextAlign.center),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: () {
              Navigator.of(context).popUntil((route) => route.isFirst);
              AppScope.of(context).shell.goTab(4);
            },
            child: const Text('내 여행으로 가기'),
          ),
        ],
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
                      child: const Text(ChatText.hello, style: TextStyle(color: AppColors.muted)),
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
                  if (c.error != null)
                    Container(
                      margin: const EdgeInsets.only(top: 8),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        border: Border.all(color: AppColors.line),
                        borderRadius: BorderRadius.circular(AppRadius.card),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(c.error!),
                          if (needKey) _settingsButton(context),
                        ],
                      ),
                    ),
                  if (noQuota && c.error == null)
                    Padding(
                      padding: const EdgeInsets.only(top: 8),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [const Text(ChatText.noFree), _settingsButton(context)],
                      ),
                    ),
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
                    hintText: ChatText.placeholder,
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

  Widget _settingsButton(BuildContext context) => TextButton(
        onPressed: () => SettingsScreen.open(context),
        child: const Text(ChatText.goSettings),
      );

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
