import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/controllers/consent_controller.dart';

/// /me 와 /me/consent 만 흉내 내는 가짜 서버.
class ConsentApi extends ApiClient {
  ConsentApi({this.consented, this.failConsent = false}) : super(baseUrl: 'http://fake');

  bool? consented; // null 이면 응답에 consented 가 없음(동의 기능 전의 서버)
  final bool failConsent;
  final List<Map<String, Object?>> sent = [];

  Map<String, dynamic> _me() => {
        'id': 'u1',
        'email': 'a@example.com',
        'is_admin': false,
        'suspended': false,
        if (consented != null) 'consented': consented,
        'consent_version': '2026-12-04',
      };

  @override
  Future<Map<String, dynamic>> getMe() async => _me();

  @override
  Future<Map<String, dynamic>> giveConsent(String version, List<String> agreed) async {
    sent.add({'version': version, 'agreed': agreed});
    if (failConsent) throw const ApiException('필수 항목에 모두 동의해야 해요');
    consented = true;
    return _me();
  }
}

void main() {
  test('동의한 사람이면 동의창이 필요 없음', () async {
    final c = ConsentController(api: ConsentApi(consented: true));
    await c.check();
    expect(c.needed, isFalse);
  });

  test('동의 없으면 동의창 → 동의하면 서버에 지금 판으로 보냄', () async {
    final api = ConsentApi(consented: false);
    final c = ConsentController(api: api);
    await c.check();
    expect(c.needed, isTrue);
    await c.send(['collect', 'age', 'policy']);
    expect(api.sent.single, {'version': '2026-12-04', 'agreed': ['collect', 'age', 'policy']});
    expect(c.needed, isFalse);
  });

  test('로그인 전에 고른 동의가 있으면 묻지 않고 바로 보냄', () async {
    final api = ConsentApi(consented: false);
    final c = ConsentController(api: api)..pending = ['collect', 'age', 'policy'];
    await c.check();
    expect(api.sent, hasLength(1));
    expect(c.needed, isFalse);
    expect(c.pending, isEmpty);
  });

  test('빠진 항목이 있는 맡긴 동의는 보내지 않음', () async {
    final api = ConsentApi(consented: false);
    final c = ConsentController(api: api)..pending = ['collect'];
    await c.check();
    expect(api.sent, isEmpty);
    expect(c.needed, isTrue);
  });

  test('서버가 거절하면 문구를 보여 주고 동의창은 그대로', () async {
    final c = ConsentController(api: ConsentApi(consented: false, failConsent: true));
    await c.check();
    await c.send(['collect', 'age', 'policy']);
    expect(c.error, contains('필수'));
    expect(c.needed, isTrue);
    expect(c.sending, isFalse);
  });

  test('동의 기능 전의 서버(consented 없음)면 묻지 않음', () async {
    final c = ConsentController(api: ConsentApi());
    await c.check();
    expect(c.needed, isFalse);
  });

  test('로그아웃하면 상태를 지움', () async {
    final c = ConsentController(api: ConsentApi(consented: false));
    await c.check();
    c.reset();
    expect(c.needed, isFalse);
    expect(c.consented, isNull);
  });
}
