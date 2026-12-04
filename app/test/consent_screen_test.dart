import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/screens/my_trips_screen.dart';
import 'package:jeju_hanbakwi/screens/privacy_screen.dart';

import 'support.dart';

/// 로그인 설정이 있는(configured) 로그아웃 상태의 내 여행 화면.
Future<void> pumpMyTrips(WidgetTester tester) async {
  tester.view.physicalSize = const Size(400, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    JejuApp(api: FakeApi(), auth: AuthService(configured: true), home: const Scaffold(body: MyTripsScreen())),
  );
  await tester.pumpAndSettle();
}

FilledButton loginButton(WidgetTester tester) =>
    tester.widget<FilledButton>(find.ancestor(of: find.text('동의하고 구글로 로그인'), matching: find.byWidgetPredicate((w) => w is FilledButton)));

void main() {
  testWidgets('내 여행: 필수 동의 셋을 모두 골라야 로그인 단추가 켜진다', (tester) async {
    await pumpMyTrips(tester);
    expect(find.text('[필수] '), findsNWidgets(3));
    expect(loginButton(tester).onPressed, isNull);

    await tester.tap(find.text('만 19세 이상입니다'));
    await tester.pump();
    expect(loginButton(tester).onPressed, isNull);

    await tester.tap(find.text('모두 동의합니다'));
    await tester.pump();
    expect(loginButton(tester).onPressed, isNotNull);
    expect(find.textContaining('수집 항목'), findsOneWidget);

    await tester.tap(find.text('모두 동의합니다')); // 다시 누르면 모두 꺼짐
    await tester.pump();
    expect(loginButton(tester).onPressed, isNull);
  });

  testWidgets('내 여행: "보기"를 누르면 처리방침 화면', (tester) async {
    await pumpMyTrips(tester);
    await tester.tap(find.text('보기').first);
    await tester.pumpAndSettle();
    expect(find.byType(PrivacyScreen), findsOneWidget);
    expect(find.text('2. 만 19세 이상'), findsOneWidget);
  });
}
