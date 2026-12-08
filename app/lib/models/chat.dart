import 'spot.dart';

/// 챗봇 대화의 한 줄. 서버로 보내는 것은 role · content 뿐입니다(관광지 카드는 화면용).
class ChatLine {
  final String role; // 'user' | 'assistant'
  final String content;
  final List<Spot> sources;

  const ChatLine({required this.role, required this.content, this.sources = const []});

  bool get isUser => role == 'user';

  Map<String, String> toJson() => {'role': role, 'content': content};
}

/// POST /agent/chat 의 응답. [freeLeft] 가 null 이면 내 AI 키로 물은 것입니다.
class ChatReply {
  final String reply;
  final List<Spot> sources;
  final int? freeLeft;

  const ChatReply({required this.reply, required this.sources, required this.freeLeft});

  factory ChatReply.fromJson(Map<String, dynamic> json) => ChatReply(
        reply: json['reply'] as String,
        sources: [for (final s in (json['sources'] ?? []) as List) Spot.fromJson(s as Map<String, dynamic>)],
        freeLeft: json['free_left'] as int?,
      );
}
