// 동의 체크 상자의 계산(모두 동의 · 필수 확인). 화면 없이 테스트하려고 순수 함수로 뺐습니다(웹 lib/consent.ts 와 같음).
import 'brand.dart';

final List<String> consentIds = [for (final item in ConsentText.items) item.$1];

/// 셋 모두 [필수]라, 다 골라야 로그인 · 동의 단추가 켜집니다.
bool allAgreed(List<String> agreed) => consentIds.every(agreed.contains);

/// 한 항목을 켜고 끕니다. 순서는 화면의 차례대로 맞춥니다(서버로 보낼 때 늘 같은 모양).
List<String> toggleConsent(List<String> agreed, String id) {
  final next = agreed.contains(id) ? agreed.where((a) => a != id).toList() : [...agreed, id];
  return consentIds.where(next.contains).toList();
}

/// "모두 동의"를 누르면: 다 골라져 있으면 모두 끄고, 아니면 모두 켭니다.
List<String> toggleAllConsent(List<String> agreed) => allAgreed(agreed) ? [] : [...consentIds];
