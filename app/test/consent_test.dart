import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/consent.dart';

void main() {
  test('필수 셋을 모두 골라야 통과', () {
    expect(consentIds, ['collect', 'age', 'policy']);
    expect(allAgreed([]), isFalse);
    expect(allAgreed(['collect', 'policy']), isFalse);
    expect(allAgreed(['policy', 'age', 'collect']), isTrue);
  });

  test('하나씩 켜고 끄면 화면 차례대로 정리됨', () {
    expect(toggleConsent(['policy'], 'collect'), ['collect', 'policy']);
    expect(toggleConsent(['collect', 'policy'], 'collect'), ['policy']);
  });

  test('모두 동의: 다 골라져 있으면 모두 끄고, 아니면 모두 켬', () {
    expect(toggleAllConsent(['age']), ['collect', 'age', 'policy']);
    expect(toggleAllConsent(['collect', 'age', 'policy']), isEmpty);
  });
}
