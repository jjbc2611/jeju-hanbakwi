import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/chat.dart';
import 'safe_notifier.dart';

/// 오류가 화면에서 할 일을 가르는 종류. 401 → 로그인 · 402 → 내 키 필요 · 429 → 잠시 뒤.
enum ChatFailure { login, needKey, busy, other }

ChatFailure chatFailureOf(int? status) => switch (status) {
      401 => ChatFailure.login,
      402 => ChatFailure.needKey,
      429 => ChatFailure.busy,
      _ => ChatFailure.other,
    };

/// 챗봇 화면의 상태: 대화 · 보내는 중 · 남은 무료 횟수 · 오류.
/// 서버(api/schemas.py 의 ChatRequest)와 같은 한도를 지켜, 넘기면 422 가 되는 요청을 아예 보내지 않습니다.
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController({required this.api, this.site = 'main'});

  final ApiClient api;
  final String site; // 'main' | 'dogam'

  static const maxTurns = 10;
  static const maxLength = 500;

  final List<ChatLine> lines = [];
  bool sending = false;
  String? error;
  ChatFailure? failure;
  int? freeLeft; // 모르면 null(아직 못 받았거나 내 키로 쓰는 중)

  /// 서버에 보낼 대화: 앞선 말 + 새 질문을 오래된 것부터 버려 10개 안으로, 한 말은 500자로 자릅니다.
  static List<ChatLine> buildRequest(List<ChatLine> history, String question) {
    final all = [...history, ChatLine(role: 'user', content: question)];
    final recent = all.length > maxTurns ? all.sublist(all.length - maxTurns) : all;
    return [
      for (final l in recent)
        ChatLine(role: l.role, content: l.content.length > maxLength ? l.content.substring(0, maxLength) : l.content),
    ];
  }

  /// 화면을 열 때 남은 무료 횟수를 알아 옵니다. 못 받아도 챗봇은 쓸 수 있습니다.
  Future<void> loadQuota() async {
    try {
      final left = await api.getChatQuota();
      if (isDisposed) return;
      freeLeft = left;
      notifyListeners();
    } on ApiException {
      // 안내용이라 조용히 넘어갑니다.
    }
  }

  Future<void> send(String text) async {
    final question = text.trim();
    if (question.isEmpty || sending) return;
    final request = buildRequest(lines, question);
    lines.add(ChatLine(role: 'user', content: question));
    sending = true;
    error = null;
    failure = null;
    notifyListeners();
    try {
      final reply = await api.askChat(request, site: site);
      if (isDisposed) return;
      lines.add(ChatLine(role: 'assistant', content: reply.reply, sources: reply.sources, links: reply.links));
      freeLeft = reply.freeLeft;
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
      failure = chatFailureOf(e.statusCode);
      if (failure == ChatFailure.needKey) freeLeft = 0;
    }
    sending = false;
    notifyListeners();
  }
}
