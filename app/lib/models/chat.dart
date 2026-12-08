import 'spot.dart';

/// 도감 챗봇이 답에 붙이는 링크. [href] 는 /dogam/… 경로로, 앱에서는 도감의 해당 장을 엽니다.
class ChatLink {
  final String title;
  final String href;

  const ChatLink({required this.title, required this.href});

  factory ChatLink.fromJson(Map<String, dynamic> json) => ChatLink(title: json['title'] as String, href: json['href'] as String);
}

/// 챗봇 대화의 한 줄. 서버로 보내는 것은 role · content 뿐입니다(관광지 카드는 화면용).
class ChatLine {
  final String role; // 'user' | 'assistant'
  final String content;
  final List<Spot> sources;
  final List<ChatLink> links;

  const ChatLine({required this.role, required this.content, this.sources = const [], this.links = const []});

  bool get isUser => role == 'user';

  Map<String, String> toJson() => {'role': role, 'content': content};
}

/// POST /agent/chat 의 응답. [freeLeft] 가 null 이면 내 AI 키로 물은 것입니다.
class ChatReply {
  final String reply;
  final List<Spot> sources;
  final List<ChatLink> links;
  final int? freeLeft;

  const ChatReply({required this.reply, required this.sources, this.links = const [], required this.freeLeft});

  factory ChatReply.fromJson(Map<String, dynamic> json) => ChatReply(
        reply: json['reply'] as String,
        sources: [for (final s in (json['sources'] ?? []) as List) Spot.fromJson(s as Map<String, dynamic>)],
        links: [for (final l in (json['links'] ?? []) as List) ChatLink.fromJson(l as Map<String, dynamic>)],
        freeLeft: json['free_left'] as int?,
      );
}
