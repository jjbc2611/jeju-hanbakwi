import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../consent.dart';
import 'safe_notifier.dart';

/// 개인정보 동의 상태. 로그인하면 서버(/me)에 동의했는지 묻고, 안 했으면 "내 여행"이 동의창을 보여 줍니다.
/// 로그인 전에 고른 동의([pending])가 있으면 묻지 않고 바로 서버에 보냅니다(구글에 다녀오는 동안 맡겨 둔 것).
class ConsentController extends ChangeNotifier with SafeNotifier {
  ConsentController({required this.api});

  final ApiClient api;

  /// 로그인 전 화면에서 고른 동의. 구글 로그인을 시작할 때 채웁니다.
  List<String> pending = [];

  /// null: 아직 모름(로그아웃 · 확인 중). false 면 동의창을 띄웁니다.
  bool? consented;
  String version = '';
  bool sending = false;
  String? error;

  bool get needed => consented == false;

  /// 로그인한 뒤 부릅니다.
  Future<void> check() async {
    error = null;
    try {
      final me = await api.getMe();
      if (isDisposed) return;
      // consented 가 아예 없으면(동의 기능 전의 서버) 묻지 않습니다. 서버가 막지도 않기 때문입니다.
      consented = me['consented'] != false || me['suspended'] == true;
      version = (me['consent_version'] as String?) ?? '';
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
    }
    notifyListeners();
    if (needed && allAgreed(pending)) {
      final agreed = pending;
      pending = [];
      await send(agreed);
    }
  }

  /// "동의하고 계속". 실패하면 [error] 에 서버 문구가 들어갑니다.
  Future<void> send(List<String> agreed) async {
    sending = true;
    error = null;
    notifyListeners();
    try {
      final me = await api.giveConsent(version, agreed);
      if (isDisposed) return;
      consented = me['consented'] == true;
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
    }
    sending = false;
    notifyListeners();
  }

  /// 로그아웃하면 앞사람의 상태를 지웁니다.
  void reset() {
    consented = null;
    version = '';
    error = null;
    notifyListeners();
  }
}
