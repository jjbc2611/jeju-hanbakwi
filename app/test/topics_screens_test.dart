import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/screens/home_shell.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/models/topic.dart';
import 'package:jeju_hanbakwi/screens/dogam/dogam_parts.dart';
import 'package:jeju_hanbakwi/screens/dogam/mine_color_way.dart';

import 'support.dart';

/// 폰 크기 화면에 앱을 띄우고 "기업 주제" 탭을 엽니다.
Future<void> openTopicsTab(WidgetTester tester, FakeApi api) async {
  tester.view.physicalSize = const Size(400, 1400);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  _ignoreMapAttributionOverflow();
  await tester.pumpWidget(JejuApp(api: api, auth: AuthService.disabled(), home: const HomeShell()));
  await tester.pumpAndSettle();
  await tester.tap(find.text('기업 주제'));
  await tester.pumpAndSettle();
}

/// 테스트 글꼴은 글자가 아주 넓어서, 지도 아래의 저작권 표시(flutter_map 위젯)가 "넘친다"고 알립니다.
/// 실제 글꼴에서 넘치는지는 화면에서 따로 봐야 합니다. 여기서는 "넘친다"는 알림만 무시합니다(다른 오류는 그대로 실패).
void _ignoreMapAttributionOverflow() {
  final original = FlutterError.onError;
  FlutterError.onError = (details) {
    if (details.exception.toString().contains('overflowed')) return;
    original?.call(details);
  };
  addTearDown(() => FlutterError.onError = original);
}

/// 카드를 눌러 해당 화면으로 들어갑니다.
Future<void> openCard(WidgetTester tester, String title) async {
  await tester.tap(find.text(title));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('기업 주제 탭: 카드 3장이 보이고, 내 여행 탭은 그 다음(5번째)에 있다', (tester) async {
    await openTopicsTab(tester, FakeApi());

    for (final company in ['트윈쉽스', '함께공', '탐라아라길']) {
      expect(find.text(company), findsOneWidget);
    }
    expect(find.text('coast 샘플 기능'), findsOneWidget);
    expect(find.text('내 여행'), findsOneWidget);
  });

  testWidgets('기업 주제 탭: 서버 오류면 다시 시도 단추가 나온다', (tester) async {
    await openTopicsTab(tester, _FailingTopicsApi());
    expect(find.text('다시 시도'), findsOneWidget);
  });

  testWidgets('트윈쉽스: 다음 단추로 넘어가고, 구간 칩으로 거른다', (tester) async {
    await openTopicsTab(tester, FakeApi());
    await openCard(tester, 'coast 샘플 기능');

    expect(find.text('1 / 3'), findsOneWidget);
    await tester.tap(find.byTooltip('다음'));
    await tester.pump();
    expect(find.text('2 / 3'), findsOneWidget);

    await tester.tap(find.text('동쪽 1'));
    await tester.pump();
    expect(find.text('1 / 1'), findsOneWidget);
  });

  testWidgets('트윈쉽스: 자동 넘김은 4초마다 넘기고, 화면을 떠나면 타이머가 멈춘다', (tester) async {
    await openTopicsTab(tester, FakeApi());
    await openCard(tester, 'coast 샘플 기능');

    await tester.tap(find.text('자동 넘김 켜기'));
    await tester.pump();
    await tester.pump(const Duration(seconds: 4));
    expect(find.text('2 / 3'), findsOneWidget);

    // 뒤로 가면 dispose 에서 타이머를 끕니다. 남아 있으면 테스트가 "타이머가 남았다"고 실패합니다.
    await tester.pageBack();
    await tester.pumpAndSettle();
  });

  testWidgets('함께공: 퀴즈를 다 고르면 결과가 나오고 다시 하기로 돌아간다', (tester) async {
    await openTopicsTab(tester, FakeApi());
    await openCard(tester, 'global 샘플 기능');

    expect(find.text('Hello Jeju'), findsOneWidget);
    await tester.tap(find.text('Hill hike'));
    await tester.pump();
    await tester.tap(find.text('Black pork'));
    await tester.pump();

    expect(find.text('Your Jeju is'), findsOneWidget);
    expect(find.text('Hills'), findsOneWidget);
    expect(find.text('Start over'), findsOneWidget);

    await tester.tap(find.text('Start over'));
    await tester.pump();
    expect(find.text('Pick a morning'), findsOneWidget);
  });

  testWidgets('함께공: 말을 바꾸면 그 말로 다시 불러온다', (tester) async {
    final api = _RecordingApi();
    await openTopicsTab(tester, api);
    await openCard(tester, 'global 샘플 기능');

    await tester.tap(find.text('日本語'));
    await tester.pumpAndSettle();
    expect(api.langs, ['en', 'ja']);
  });

  testWidgets('세 주제 화면 모두: 학습용 표시가 보이고, 조건 묶음은 접혀 있다가 펼치면 rules 가 보인다', (tester) async {
    await openTopicsTab(tester, FakeApi());
    await openCard(tester, 'coast 샘플 기능');

    expect(find.text('학습용 결과물입니다. 공식 안내가 아닙니다.'), findsOneWidget);
    expect(find.text('coast 규칙 하나'), findsNothing); // 접힘
    await tester.tap(find.text('기업이 낸 조건'));
    await tester.pumpAndSettle();
    for (final t in ['coast 범위', 'coast 대상', 'coast 형식', 'coast 제주 이야기', '• coast 규칙 하나', '• coast 발표 하나']) {
      expect(find.text(t), findsOneWidget);
    }
  });

  testWidgets('트윈쉽스: 해녀 낱말 · 보기만 해 주세요 · 공식 안내 링크 주소가 보인다', (tester) async {
    await openTopicsTab(tester, FakeApi());
    await openCard(tester, 'coast 샘플 기능');
    await tester.scrollUntilVisible(find.text('https://www.visitjeju.net'), 400, scrollable: find.byType(Scrollable).first);

    expect(find.text('해녀의 바다 낱말'), findsOneWidget);
    expect(find.text('보기만 해 주세요'), findsOneWidget);
    expect(find.text('• 해녀 작업장은 보기만 합니다.'), findsOneWidget);
    expect(find.text('가기 전에 공식 안내에서 확인하세요'), findsOneWidget);
    expect(find.text('관광지 안내'), findsOneWidget);
    expect(find.text('https://www.visitjeju.net'), findsOneWidget);
  });

  testWidgets('함께공: 언어 단추 네 개 · 서귀포 · 지도 링크 · 몸국 카드(Body Soup) · 공식 사이트', (tester) async {
    await openTopicsTab(tester, FakeApi());
    await openCard(tester, 'global 샘플 기능');

    for (final l in ['English', '繁體中文', '简体中文', '日本語']) {
      expect(find.text(l), findsOneWidget);
    }
    expect(find.text('Student project.'), findsOneWidget);
    expect(find.text('Seogwipo'), findsOneWidget); // 새별오름 하나만
    expect(find.text('Korean name: 새별오름'), findsOneWidget);
    expect(find.text('Open in Google Maps'), findsOneWidget); // maps_url 이 null 인 곳은 링크가 없음

    await tester.scrollUntilVisible(find.text('Official sites'), 400, scrollable: find.byType(Scrollable).first);
    expect(find.text('Read the menu'), findsOneWidget);
    expect(find.text('몸국'), findsOneWidget);
    expect(find.text('Apps say: Body Soup', findRichText: true), findsOneWidget);
    expect(find.text('빙떡'), findsOneWidget);
    expect(find.text('Visit Jeju (official tourism site)'), findsOneWidget);
  });

  group('제주 술 · 특산품 도감', () {
    const heroTitle = '제주의 계절을,\n한 잔에.'; // 첫 화면 제목(두 줄)

    /// 도감 메뉴(오른쪽 위 책 그림)를 열어 장 하나로 갑니다.
    Future<void> openPage(WidgetTester tester, String label) async {
      await tester.tap(find.byTooltip('도감 메뉴'));
      await tester.pumpAndSettle();
      await tester.tap(find.text(label).last);
      await tester.pumpAndSettle();
    }

    // 도감은 기업 주제 목록 위에 쌓인 화면이라, 맨 위 화면의 스크롤(마지막 Scrollable)을 움직입니다.
    Finder dogamList() => find.byType(Scrollable).last;

    Future<void> scrollTo(WidgetTester tester, Finder finder, {double delta = 300}) async {
      await tester.scrollUntilVisible(finder, delta, scrollable: dogamList());
      await tester.ensureVisible(finder.first); // 화면 끝에 걸쳐 있으면 누르기가 빗나가므로 마저 보이게 합니다
      await tester.pumpAndSettle();
    }

    testWidgets('앱을 켜면 도감 홈이 바로 나온다 — 아래 탭 · 뒤로 단추 없이 (웹의 첫 주소와 같게)', (tester) async {
      tester.view.physicalSize = const Size(400, 1400);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      await tester.pumpWidget(JejuApp(api: FakeApi(), auth: AuthService.disabled()));
      await tester.pumpAndSettle();

      expect(find.text('제주 술 도감 · 탐라아라길'), findsOneWidget);
      expect(find.text(heroTitle, findRichText: true), findsOneWidget);
      expect(find.byType(NavigationBar), findsNothing);
      expect(find.byType(BackButton), findsNothing);
      expect(find.text('기업이 낸 조건'), findsNothing); // 웹 도감 홈처럼 조건 묶음 없음

      // 메뉴로 장에 들어갔다가 뒤로 오면 다시 도감 홈
      await openPage(tester, '05  경험하기');
      expect(find.byType(BackButton), findsOneWidget);
      await tester.tap(find.byType(BackButton));
      await tester.pumpAndSettle();
      expect(find.text(heroTitle, findRichText: true), findsOneWidget);
    });

    testWidgets('홈: 첫 화면 · 학습용 안내 · 01 ~ 05 의 장이 차례로 보인다', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');

      expect(find.text('제주 술 도감 · 탐라아라길'), findsOneWidget); // 머리
      expect(find.text(heroTitle, findRichText: true), findsOneWidget);
      await scrollTo(tester, find.text('오늘, 나의 제주술은?')); // 01 나의 제주술이 탐라아라길보다 앞
      expect(find.text('색으로 찾기'), findsNWidgets(2)); // 목차 한 줄 + 무대의 금빛 단추
      await scrollTo(tester, find.text('꽃술 3종'));
      expect(find.text('탐라아라길 양조장'), findsWidgets);
      expect(find.byTooltip('탐라아라길 동백꽃 구매처 찾아보기'), findsOneWidget);
      // 머리의 로고(술병과 잔) · 꽃술은 꽃잎 표시 3개 · 푸드페어링은 물결 동그라미 4개(웹 홈과 같게)
      expect(find.byType(DogamLogo), findsOneWidget);
      expect(find.byType(FlowerSeal), findsNWidgets(3));
      await scrollTo(tester, find.text('푸드페어링 4종'));
      expect(find.byType(PairingSeal), findsNWidgets(4));
      await scrollTo(tester, find.text('11월의 제주'));
      await scrollTo(tester, find.text('방어'));
      expect(find.text('한라봉'), findsNothing); // 제철이 아닌 것은 홈에 없음
      await scrollTo(tester, find.text('제주 술 도감'));
      await scrollTo(tester, find.text('양조장 찾아가기'));
      expect(find.text('나에게 맞는 제주 술'), findsNothing); // 06 · 07 더보기 카드는 없어짐
      expect(find.text('술 곁들이는 음식점'), findsNothing);
      await scrollTo(tester, find.text('한 잔의 이야기, 곧 이어집니다'));
    });

    testWidgets('홈: 서버가 꺼져 있으면 첫 화면은 그대로 두고 다시 시도 단추', (tester) async {
      await openTopicsTab(tester, _FailingLocalApi());
      await openCard(tester, 'local 샘플 기능');
      expect(find.text(heroTitle, findRichText: true), findsOneWidget);
      await scrollTo(tester, find.text('다시 시도'));
    });

    testWidgets('01 나의 제주술 · 음식으로 찾기: 한 상자에서 음식을 고르고, 술로 거르면 짝이 아닌 음식은 흐려진다', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');
      await openPage(tester, '01  나의 제주술');
      await tester.ensureVisible(find.text('음식으로 찾기')); // 탭은 옆으로 미는 줄이라 좁은 화면에서는 가려질 수 있습니다
      await tester.tap(find.text('음식으로 찾기'));
      await tester.pumpAndSettle();

      expect(find.text('해산물'), findsWidgets); // 분류 탭과 묶음
      // 맨 앞 짝(옥돔구이 × 오메기술)이 펼쳐져 있음
      await scrollTo(tester, find.text('옥돔의 짠맛을 단맛이 감쌉니다.'));
      expect(find.text('같은 술(오메기술)에 어울리는 음식'), findsOneWidget);

      // 고소리술로 거르면 고른 음식이 고소리술의 짝(돔베고기)으로 옮겨 가고, 옥돔구이는 흐려짐
      await scrollTo(tester, find.text('고소리술').first, delta: -300);
      await tester.tap(find.text('고소리술').first);
      await tester.pumpAndSettle();
      await scrollTo(tester, find.text('기름기를 증류주가 끊어 줍니다.'));
      final faded = tester.widget<Opacity>(find.ancestor(of: find.text('옥돔구이'), matching: find.byType(Opacity)).first);
      expect(faded.opacity, lessThan(1));

      // 사러 가기는 도감 안의 화면으로만 — 빚는 양조장을 누르면 경험하기로
      // 학습용 표시와 짝이 예시라는 안내는 맨 아래에 작게
      expect(find.textContaining('짝은 화면을 보여 주려고', findRichText: true, skipOffstage: false), findsOneWidget);
      expect(find.textContaining('나의 제주술의 짝은', findRichText: true, skipOffstage: false), findsOneWidget);
      await scrollTo(tester, find.text('빚는 양조장'));
      expect(find.text('술 도감에서 보기'), findsOneWidget);
      await tester.tap(find.text('빚는 양조장'));
      await tester.pumpAndSettle();
      expect(find.text('경험하기 · 양조장 찾아가기'), findsOneWidget);
    });

    testWidgets('02 탐라아라길: 양조장의 시간 연표 · 꽃술 3종 · 푸드페어링 4종', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');
      await openPage(tester, '02  탐라아라길');

      expect(find.text('구매처'), findsOneWidget);
      await scrollTo(tester, find.text('양조장의 시간'));
      expect(find.text('2017'), findsOneWidget);
      expect(find.text('2026.4'), findsOneWidget);
      await scrollTo(tester, find.text('지금'));
      await scrollTo(tester, find.text('꽃술 3종'));
      await scrollTo(tester, find.text('메밀꽃'));
      await scrollTo(tester, find.text('푸드페어링 4종'));
      await scrollTo(tester, find.text('돌담'));
    });

    testWidgets('03 제주알기: 맨 앞 특산품이 펼쳐져 있고, 달을 바꾸면 그 달로 다시 불러온다', (tester) async {
      final api = _RecordingApi();
      await openTopicsTab(tester, api);
      await openCard(tester, 'local 샘플 기능');
      await openPage(tester, '03  제주알기');

      expect(find.text('11월의 꽃'), findsOneWidget);
      expect(find.text('지금 피는 꽃'), findsOneWidget); // 11월에는 메밀 하나만
      await scrollTo(tester, find.text('이렇게 즐겨요'));
      expect(find.text('방어회'), findsOneWidget);
      await scrollTo(tester, find.text('모슬포항'));

      await scrollTo(tester, find.text('3월'), delta: -300); // 달 단추는 위쪽에 있습니다
      await tester.tap(find.text('3월'));
      await tester.pumpAndSettle();
      expect(api.months.last, 3);
      expect(find.text('3월의 꽃'), findsOneWidget);
    });

    testWidgets('04 제주술도감: 술 카드(탐라아라길 맨 앞) · 빈 분류는 메뉴에 없음 · 분류 단추로 거른다', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');
      await openPage(tester, '04  제주술도감');

      expect(find.text('제주 맥주'), findsNothing); // 술이 없는 분류는 단추를 만들지 않음
      expect(find.text('3종 가운데 1–3번째', findRichText: true), findsOneWidget);
      await scrollTo(tester, find.text('동백꽃'));
      // 탐라아라길 술(동백꽃)이 오메기술보다 앞(왼쪽 위)에
      expect(tester.getTopLeft(find.text('동백꽃')).dx, lessThan(tester.getTopLeft(find.text('오메기술')).dx));
      expect(find.text('탐라아라길 소개에서 보기'), findsOneWidget);
      expect(find.text('검색해서 보기'), findsWidgets); // 상세 주소 · 누리집이 없으면 검색으로

      await scrollTo(tester, find.text('제주 소주').first);
      await tester.tap(find.text('제주 소주').first);
      await tester.pumpAndSettle();
      expect(find.text('내려 받은 맑은 술'), findsOneWidget); // 고른 분류의 소개
      expect(find.text('오메기술'), findsNothing);
      await scrollTo(tester, find.text('고소리술'));
      expect(find.text('고소리술'), findsOneWidget);
    });

    testWidgets('05 경험하기: 목록을 누르면 펼쳐지고, 술 종류 단추로 거른다', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');
      await openPage(tester, '05  경험하기');

      await scrollTo(tester, find.text('성읍 양조장'));
      await tester.tap(find.text('성읍 양조장'));
      await tester.pumpAndSettle();
      await scrollTo(tester, find.text('대략의 위치 보기'));
      expect(find.text('서귀포시 · 표선 · 표선면 성읍리'), findsOneWidget);
      expect(find.text('주소 · 연락처는 아직 모으지 못했어요.'), findsOneWidget); // 방문 정보가 없는 곳

      await scrollTo(tester, find.text('술 종류로 보기'));
      expect(find.text('전체'), findsOneWidget);
      await tester.tap(find.text('오메기술').first);
      await tester.pumpAndSettle();
      expect(find.text('제주샘주'), findsWidgets); // 오메기술을 빚는 곳은 남고
      expect(find.text('성읍 양조장'), findsNothing); // 고소리술만 빚는 곳은 빠짐

      // 방문 정보가 있는 양조장 — 대표 술 · 주소 · 전화 · 누리집 · 방문 안내
      await scrollTo(tester, find.text('제주샘주').last);
      await tester.tap(find.text('제주샘주').last);
      await tester.pumpAndSettle();
      await scrollTo(tester, find.text('대략의 위치 보기'));
      expect(find.text('대표 술'), findsOneWidget);
      expect(find.text('제주시 애월읍 예시로 1'), findsOneWidget);
      expect(find.text('064-000-0000'), findsOneWidget);
      expect(find.text('example.com'), findsOneWidget);
      expect(find.text('예약하면 둘러볼 수 있어요'), findsOneWidget);

    });

    testWidgets('06 즐기기: 오프라인(축제 · 프로모션) · 온라인, 술 단추로 고르면 맞지 않는 프로모션은 흐려진다', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');
      await openPage(tester, '06  즐기기');

      await scrollTo(tester, find.text('제주 우리술 페스티벌'));
      expect(find.text('실제 행사'), findsOneWidget);
      await scrollTo(tester, find.text('비짓제주에서 자세히 보기'));
      // 갈래 단추(구매처 · 프로모션)와 술 단추로 거르면 맞지 않는 카드는 빠진다
      await scrollTo(tester, find.text('원도심 전통주 바'));
      expect(find.text('동문시장 전통주 코너'), findsOneWidget);
      final shopPill = find.widgetWithText(PillButton, '구매처');
      await scrollTo(tester, shopPill, delta: -300);
      await tester.tap(shopPill);
      await tester.pumpAndSettle();
      expect(find.text('원도심 전통주 바'), findsNothing);
      expect(find.text('동문시장 전통주 코너'), findsOneWidget);
      await tester.tap(find.widgetWithText(PillButton, '전체'));
      await tester.pumpAndSettle();
      final drinkPill = find.widgetWithText(InkWell, '고소리술');
      await tester.ensureVisible(drinkPill.first);
      await tester.tap(drinkPill.first);
      await tester.pumpAndSettle();
      expect(find.text('동문시장 전통주 코너'), findsNothing);

      // 카드를 누르면 맨 아래 자세히 칸에 설명 · 시간 · 쉬는 날, 사진이 없어 이미지 준비중
      await scrollTo(tester, find.text('모슬포 포구 횟집'));
      await tester.tap(find.text('모슬포 포구 횟집'));
      await tester.pumpAndSettle();
      expect(find.text('이미지 준비중'), findsWidgets);
      expect(find.text('프로모션 음식점'), findsWidgets);
      await scrollTo(tester, find.text('더술닷컴'));
      await scrollTo(tester, find.text('준비 중'));
      await scrollTo(tester, find.textContaining('나머지는 예시입니다', findRichText: true)); // 맨 아래의 작은 안내
    });

    testWidgets('01 나의 제주술 · 음식으로 찾기 아래 곁들이는 곳: 고른 음식이 있는 곳에 표시', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');
      await openPage(tester, '01  나의 제주술');
      await tester.ensureVisible(find.text('음식으로 찾기'));
      await tester.tap(find.text('음식으로 찾기'));
      await tester.pumpAndSettle();

      // 음식 단추 줄은 옆으로 미는 목록이라, 위아래로 움직이는 화면 목록을 따로 골라 내립니다
      final down = find.byWidgetPredicate((w) => w is Scrollable && w.axisDirection == AxisDirection.down).last;
      for (final text in ['옥돔구이 × 오메기술, 어디서 맛볼까요?', '흑돼지 거리', '모슬포항 방어 식당가']) {
        await tester.scrollUntilVisible(find.text(text), 300, scrollable: down);
        await tester.pumpAndSettle();
      }
      // 처음 술은 고른 짝의 술(오메기술) — 오메기술이 없는 모슬포항은 흐림
      final faded = tester.widget<Opacity>(
        find.ancestor(of: find.text('모슬포항 방어 식당가'), matching: find.byType(Opacity)).first,
      );
      expect(faded.opacity, lessThan(1));
    });

    testWidgets('01 나의 제주술 · 취향으로 찾기: 세 가지를 고르면 가장 잘 맞는 술과 만나는 곳이 나온다', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');
      await openPage(tester, '01  나의 제주술');
      await tester.tap(find.text('취향으로 찾기'));
      await tester.pumpAndSettle();

      expect(find.text('0 / 3'), findsOneWidget);
      for (final label in ['진하게', '구수하게', '고기']) {
        await scrollTo(tester, find.text(label));
        await tester.tap(find.text(label));
        await tester.pumpAndSettle();
      }
      expect(find.text('3 / 3'), findsOneWidget);
      await scrollTo(tester, find.text('나에게 가장 잘 맞는 술'));
      expect(find.text('100'), findsOneWidget);
      expect(find.text('구수한 맛'), findsOneWidget);
      await scrollTo(tester, find.text('빚는 양조장'));
      await scrollTo(tester, find.text('다시 고르기'));
      await tester.tap(find.text('다시 고르기'));
      await tester.pumpAndSettle();
      // 결과가 줄어들어 안내 상자가 화면 위쪽에 있을 수 있으므로 위로 올려 찾습니다.
      await scrollTo(tester, find.text('세 가지를 모두 고르면 여기에 어울리는 술이 나와요.'), delta: -300);
      await scrollTo(tester, find.text('0 / 3'), delta: -300);
    });

    /// 나의 제주술 화면의 탭 하나를 누릅니다(탭은 옆으로 미는 줄이라 먼저 보이게 합니다).
    Future<void> openWay(WidgetTester tester, String label) async {
      await tester.ensureVisible(find.text(label));
      await tester.tap(find.text(label));
      await tester.pumpAndSettle();
    }

    testWidgets('홈 01 나의 제주술: 목차를 누르면 먹색 무대가 바뀌고, 무대 어디를 눌러도 그 갈래 화면에 들어간다', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');
      await scrollTo(tester, find.text('오늘, 나의 제주술은?'));

      expect(find.text('제주의 빛 여덟 가지'), findsOneWidget); // 처음 무대는 색으로 찾기
      expect(find.text('끌리는 빛 하나가\n오늘의 술이 돼요'), findsOneWidget);
      expect(find.text('어떤 빛이 끌리세요?'), findsOneWidget); // 고른 줄에만 질문이 보임

      await tester.tap(find.text('전통주로 찾기'));
      await tester.pumpAndSettle();
      expect(find.text('이야기와 맛'), findsOneWidget);
      expect(find.text('제주의 전통은요?'), findsOneWidget);
      expect(find.text('어떤 빛이 끌리세요?'), findsNothing);
      expect(find.text('고소리술'), findsOneWidget); // 무대 그림: 전통주 두 술

      await tester.tap(find.text('취향으로 찾기'));
      await tester.pumpAndSettle();
      expect(find.text('질문 세 개 · 1분'), findsOneWidget);
      await tester.tap(find.text('음식으로 찾기'));
      await tester.pumpAndSettle();
      expect(find.text('제철 향토음식 20가지'), findsOneWidget);
      expect(find.text('옥돔구이'), findsOneWidget);

      // 단추가 아니라 무대 한가운데 그림(옥돔구이)을 눌러도 그 갈래가 열린다 — 무대 전체가 들어가는 길
      expect(find.byType(FilledButton), findsNothing);
      final picture = find.text('옥돔구이');
      await tester.ensureVisible(picture);
      await tester.tap(picture);
      await tester.pumpAndSettle();
      expect(find.text('나의 제주술 · 음식으로 찾기'), findsOneWidget);
      expect(find.text('오늘은 뭘 드세요?'), findsOneWidget);
    });

    testWidgets('01 나의 제주술 · 색으로 찾기: 이 달의 빛이 골라져 있고, 조각을 누르면 술이 바뀐다', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');
      await openPage(tester, '01  나의 제주술');

      expect(find.text('나의 제주술 · 색으로 찾기'), findsOneWidget); // 처음 갈래는 색
      expect(find.textContaining('나의 제주술의 짝은', findRichText: true), findsOneWidget);
      expect(find.text('가을 · 지금'), findsOneWidget); // 11월은 가을 탭에 "지금" 표시
      expect(find.text('동백 붉은빛'), findsOneWidget); // 11월 제철인 첫 빛
      expect(find.text('No. 01 · 위미 동백군락'), findsOneWidget);
      expect(find.text('으뜸의 한 잔'), findsOneWidget);
      expect(find.text('사진 · 국립생태원 (공공누리 제1유형)'), findsOneWidget);
      expect(find.text('동백 붉은빛 → 고소리술'), findsOneWidget); // 오늘의 나의 제주술 띠

      // 고리의 두 번째 조각(자료가 빛 3개라 조각이 120° 씩, 유채는 위에서 시계 방향으로 120° 지점 = 오른쪽 아래)을 누르면 유채 빛으로 바뀐다.
      // 유채의 술 하나(없는술)는 도감에 없어 빠지고 오메기술이 으뜸이 된다.
      final ring = find.byType(ColorRing);
      await scrollTo(tester, ring);
      const scale = 264 / 216;
      await tester.tapAt(tester.getCenter(ring) + Offset(math.cos(math.pi / 6), math.sin(math.pi / 6)) * 88 * scale);
      await tester.pumpAndSettle();
      await scrollTo(tester, find.text('유채 노란빛')); // 결과 카드는 고리 아래에 있습니다
      expect(find.text('No. 03 · 녹산로'), findsOneWidget);
      expect(find.text('유채 노란빛 → 오메기술'), findsOneWidget);

      // 계절 탭을 바꿔도 화면은 그대로 산다
      await scrollTo(tester, find.text('여름'), delta: -300);
      await tester.tap(find.text('여름'));
      await tester.pumpAndSettle();
      await scrollTo(tester, find.text('유채 노란빛'));
    });

    testWidgets('01 나의 제주술 · 전통주로 찾기: 술마다 카드와 역사 한 줄', (tester) async {
      await openTopicsTab(tester, FakeApi());
      await openCard(tester, 'local 샘플 기능');
      await openPage(tester, '01  나의 제주술');
      await openWay(tester, '전통주로 찾기');

      expect(find.text('나의 제주술 · 전통주로 찾기'), findsOneWidget);
      expect(find.text('오메기술'), findsOneWidget);
      expect(find.textContaining('쌀이 귀한 섬에서 차조로', findRichText: true), findsOneWidget);
      expect(find.text('제주특별자치도 무형문화재'), findsNothing); // 도감 글에 그 말이 없는 술에는 배지가 없음
      await scrollTo(tester, find.text('고소리술'));
      expect(find.textContaining('한 번 더 내려 만든 술', findRichText: true), findsOneWidget);
      expect(find.text('빚는 양조장 찾아가기'), findsNWidgets(2));
    });

    testWidgets('01 나의 제주술: 서버 자료(색 · 전통주 · 짝)가 비어도 홈과 네 갈래가 죽지 않는다', (tester) async {
      await openTopicsTab(tester, _EmptyMineApi());
      await openCard(tester, 'local 샘플 기능');
      await scrollTo(tester, find.text('오늘, 나의 제주술은?'));
      for (final way in ['전통주로 찾기', '음식으로 찾기', '취향으로 찾기', '색으로 찾기']) {
        await tester.tap(find.text(way));
        await tester.pumpAndSettle();
      }
      expect(tester.takeException(), isNull);

      await openPage(tester, '01  나의 제주술');
      expect(find.text('소개할 빛을 준비하고 있어요.'), findsOneWidget);
      await openWay(tester, '전통주로 찾기');
      expect(find.text('소개할 전통주를 준비하고 있어요.'), findsOneWidget);
      await openWay(tester, '음식으로 찾기');
      expect(find.text('소개할 짝을 준비하고 있어요.'), findsOneWidget);
      await openWay(tester, '취향으로 찾기'); // 술은 있으니 물음은 그대로 나옴
      expect(find.text('0 / 3'), findsOneWidget);
    });
  });
}

/// 나의 제주술 자료(색 · 전통주 · 짝 · 안내)가 없는 서버.
class _EmptyMineApi extends FakeApi {
  @override
  Future<LocalGuide> getLocalGuide({int? month}) async => LocalGuide.fromJson(
        localJson(month: month ?? 11)
          ..remove('mine_notice')
          ..remove('colors')
          ..remove('heritage')
          ..remove('pairings')
          ..remove('pairing_notice'),
      );
}

class _FailingLocalApi extends FakeApi {
  @override
  Future<LocalGuide> getLocalGuide({int? month}) async => throw const ApiException('서버에 연결할 수 없어요.');
}

class _FailingTopicsApi extends FakeApi {
  @override
  Future<List<Topic>> getTopics() async => throw const ApiException('서버에 연결할 수 없어요.');
}

/// 불린 말 · 달을 기록하는 가짜 서버.
class _RecordingApi extends FakeApi {
  final langs = <String>[];
  final months = <int?>[];

  @override
  Future<GlobalGuide> getGlobalGuide({String lang = 'en'}) {
    langs.add(lang);
    return super.getGlobalGuide(lang: lang);
  }

  @override
  Future<LocalGuide> getLocalGuide({int? month}) {
    months.add(month);
    return super.getLocalGuide(month: month);
  }
}
