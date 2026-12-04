import 'package:flutter/material.dart';

import '../brand.dart';
import '../theme.dart';

/// 개인정보 처리방침 · 수집 이용 동의서. 웹 /privacy 와 같은 글(brand.dart 의 PrivacyPolicy).
class PrivacyScreen extends StatelessWidget {
  const PrivacyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final (firstTitle, firstBody) = PrivacyPolicy.sections.first;
    const cell = EdgeInsets.all(8);
    const small = TextStyle(fontSize: 12);
    return Scaffold(
      appBar: AppBar(title: const Text(PrivacyPolicy.title)),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Text(PrivacyPolicy.effective, style: TextStyle(color: AppColors.muted)),
          const SizedBox(height: 16),
          Text(firstTitle, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
          const SizedBox(height: 8),
          Table(
            border: TableBorder.all(color: AppColors.line),
            children: [
              const TableRow(
                decoration: BoxDecoration(color: AppColors.sand),
                children: [
                  Padding(padding: cell, child: Text('항목', style: small)),
                  Padding(padding: cell, child: Text('목적', style: small)),
                  Padding(padding: cell, child: Text('보관 기간', style: small)),
                ],
              ),
              for (final (item, purpose, keep) in PrivacyPolicy.consentTable)
                TableRow(children: [
                  Padding(padding: cell, child: Text(item, style: small)),
                  Padding(padding: cell, child: Text(purpose, style: small)),
                  Padding(padding: cell, child: Text(keep, style: small)),
                ]),
            ],
          ),
          const SizedBox(height: 8),
          Text(firstBody, style: const TextStyle(height: 1.6)),
          for (final (title, body) in PrivacyPolicy.sections.skip(1)) ...[
            const SizedBox(height: 18),
            Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
            const SizedBox(height: 4),
            Text(body, style: const TextStyle(height: 1.6)),
          ],
        ],
      ),
    );
  }
}
