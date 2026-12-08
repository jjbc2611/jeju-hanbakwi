import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';
import 'package:jeju_hanbakwi/models/chat.dart';

/// /agent/chat 만 흉내 내는 가짜 서버. 무료 3번이 지나면 402 를 냅니다.
class ChatApi extends ApiClient {
  ChatApi({this.free = 3, this.failWith}) : super(baseUrl: 'http://fake');

  int free;
  final ApiException? failWith;
  final List<List<Map<String, String>>> sent = [];
  final List<String> sites = [];

  @override
  Future<ChatReply> askChat(List<ChatLine> messages, {String site = 'main'}) async {
    sent.add([for (final m in messages) m.toJson()]);
    sites.add(site);
    if (failWith != null) throw failWith!;
    if (free <= 0) throw const ApiException('무료 이용 3번을 모두 썼어요.', statusCode: 402);
    free--;
    return ChatReply(reply: '실내 관광지를 추천해요.', sources: const [], freeLeft: free);
  }

  @override
  Future<int> getChatQuota() async => free;
}

void main() {
  dogamTests();
  test('질문을 보내면 답이 대화에 붙고 남은 무료 횟수가 줄어든다', () async {
    final c = ChatController(api: ChatApi());
    await c.loadQuota();
    expect(c.freeLeft, 3);
    await c.send('  비 오는 날 어디 가요?  ');
    expect(c.lines.map((l) => l.role), ['user', 'assistant']);
    expect(c.lines.first.content, '비 오는 날 어디 가요?'); // 앞뒤 빈칸은 뗌
    expect(c.freeLeft, 2);
    expect(c.error, isNull);
  });

  test('빈 질문은 보내지 않는다', () async {
    final api = ChatApi();
    final c = ChatController(api: api);
    await c.send('   ');
    expect(api.sent, isEmpty);
    expect(c.lines, isEmpty);
  });

  test('무료 3번이 지나면 402 → 내 키 필요로 알린다', () async {
    final c = ChatController(api: ChatApi(free: 0));
    await c.send('안녕');
    expect(c.failure, ChatFailure.needKey);
    expect(c.freeLeft, 0);
    expect(c.error, contains('3번'));
    expect(c.sending, isFalse);
  });

  test('오류 번호를 화면이 할 일로 바꾼다', () {
    expect(chatFailureOf(401), ChatFailure.login);
    expect(chatFailureOf(402), ChatFailure.needKey);
    expect(chatFailureOf(429), ChatFailure.busy);
    expect(chatFailureOf(502), ChatFailure.other);
    expect(chatFailureOf(null), ChatFailure.other); // 서버에 닿지 못함
  });

  test('서버에 닿지 못해도 앱이 죽지 않고 오류 문구를 둔다', () async {
    final c = ChatController(api: ChatApi(failWith: const ApiException('서버에 연결할 수 없어요.')));
    await c.send('안녕');
    expect(c.failure, ChatFailure.other);
    expect(c.error, '서버에 연결할 수 없어요.');
  });

  test('보내는 대화는 10개 · 500자 안으로 줄인다', () {
    final history = [for (var i = 0; i < 14; i++) ChatLine(role: 'user', content: '말$i')];
    final sent = ChatController.buildRequest(history, '가' * 900);
    expect(sent, hasLength(ChatController.maxTurns));
    expect(sent.first.content, '말5');
    expect(sent.last.content.length, ChatController.maxLength);
  });

  test('다음 질문에는 앞선 대화와 함께 보낸다 (관광지 카드는 빼고)', () async {
    final api = ChatApi();
    final c = ChatController(api: api);
    await c.send('첫 질문');
    await c.send('둘째 질문');
    expect(api.sent.last.map((m) => m['content']), ['첫 질문', '실내 관광지를 추천해요.', '둘째 질문']);
    expect(api.sent.last.first.keys, ['role', 'content']);
  });

  test('남은 무료 횟수 글', () {
    expect(ChatText.freeLeftText(2, hasOwnKey: true), '내 AI 키로 이용 중');
    expect(ChatText.freeLeftText(2, hasOwnKey: false), '무료 2번 남았어요');
    expect(ChatText.freeLeftText(0, hasOwnKey: false), '무료 횟수를 모두 썼어요');
    expect(ChatText.freeLeftText(null, hasOwnKey: false), '');
  });
}

void dogamTests() {
  test('도감 챗봇은 site 를 dogam 으로 서버에 보낸다', () async {
    final api = ChatApi();
    await ChatController(api: api, site: 'dogam').send('탐라아라길은?');
    await ChatController(api: api).send('폭포 추천');
    expect(api.sites, ['dogam', 'main']);
  });

  test('답의 도감 링크(links)를 읽는다', () {
    final reply = ChatReply.fromJson({
      'reply': '경험하기 장에서 보세요.',
      'sources': [],
      'links': [
        {'title': '제주샘주', 'href': '/dogam/breweries'},
      ],
      'free_left': 2,
    });
    expect(reply.links.single.title, '제주샘주');
    expect(reply.links.single.href, '/dogam/breweries');
    expect(ChatReply.fromJson({'reply': '답', 'sources': [], 'free_left': null}).links, isEmpty); // 링크가 없는 서버 응답
  });
}
