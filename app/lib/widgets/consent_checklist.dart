import 'package:flutter/material.dart';

import '../brand.dart';
import '../consent.dart';
import '../screens/privacy_screen.dart';
import '../theme.dart';

/// 개인정보 동의 체크 상자 묶음(모두 동의 + [필수] 셋 + 요약). 웹 ConsentChecklist 와 같은 모양.
/// 고른 상태는 부모가 쥐고([agreed]), 계산은 consent.dart 의 순수 함수가 합니다.
class ConsentChecklist extends StatelessWidget {
  const ConsentChecklist({super.key, required this.agreed, required this.onChanged});

  final List<String> agreed;
  final ValueChanged<List<String>> onChanged;

  @override
  Widget build(BuildContext context) {
    final all = allAgreed(agreed);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Material(
          color: AppColors.primary.withValues(alpha: 0.05),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppRadius.card),
            side: const BorderSide(color: AppColors.primary, width: 1.5),
          ),
          child: InkWell(
            borderRadius: BorderRadius.circular(AppRadius.card),
            onTap: () => onChanged(toggleAllConsent(agreed)),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              child: Row(children: [
                _Box(on: all),
                const SizedBox(width: 10),
                const Text(ConsentText.all, style: TextStyle(fontWeight: FontWeight.w700)),
              ]),
            ),
          ),
        ),
        for (final (id, label, link) in ConsentText.items)
          Container(
            decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.line))),
            child: Row(children: [
              Expanded(
                child: InkWell(
                  onTap: () => onChanged(toggleConsent(agreed, id)),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 12),
                    child: Row(children: [
                      _Box(on: agreed.contains(id)),
                      const SizedBox(width: 10),
                      const Text('[필수] ',
                          style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w700, fontSize: 12)),
                      Flexible(child: Text(label)),
                    ]),
                  ),
                ),
              ),
              if (link)
                TextButton(
                  onPressed: () =>
                      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const PrivacyScreen())),
                  child: const Text('보기',
                      style: TextStyle(color: AppColors.secondary, decoration: TextDecoration.underline, fontSize: 12)),
                ),
            ]),
          ),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          decoration: BoxDecoration(color: AppColors.sand, borderRadius: BorderRadius.circular(10)),
          child: Text(
            (all ? ConsentText.summary : const [ConsentText.needAll]).join('\n'),
            style: const TextStyle(color: AppColors.muted, fontSize: 12, height: 1.6),
          ),
        ),
      ],
    );
  }
}

class _Box extends StatelessWidget {
  const _Box({required this.on});
  final bool on;

  @override
  Widget build(BuildContext context) => Container(
        width: 20,
        height: 20,
        decoration: BoxDecoration(
          color: on ? AppColors.primary : AppColors.surface,
          borderRadius: BorderRadius.circular(6),
          border: Border.all(color: on ? AppColors.primary : AppColors.line, width: 2),
        ),
        child: on ? const Icon(Icons.check, size: 14, color: Colors.white) : null,
      );
}
