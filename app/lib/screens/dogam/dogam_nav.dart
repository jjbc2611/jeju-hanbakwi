// 도감의 여섯 장으로 가는 길. 웹은 주소(/dogam/season …)로, 앱은 화면을 쌓아(Navigator) 갑니다.

import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../dogam_mine.dart';
import 'aragil_screen.dart';
import 'breweries_screen.dart';
import 'drinks_screen.dart';
import 'mine_screen.dart';
import 'season_screen.dart';
import 'table_screen.dart';

Widget dogamScreen(DogamPageId id) => switch (id) {
      DogamPageId.mine => const MineScreen(),
      DogamPageId.aragil => const AragilScreen(),
      DogamPageId.season => const SeasonScreen(),
      DogamPageId.drinks => const DrinksScreen(),
      DogamPageId.breweries => const BreweriesScreen(),
      DogamPageId.table => const TableScreen(),
    };

/// 장 하나를 엽니다. [replace] 면 지금 장을 바꿔 끼워, 뒤로 가기가 늘 도감 홈으로 돌아가게 합니다.
Future<void> openDogamPage(BuildContext context, DogamPageId id, {bool replace = false}) {
  final route = MaterialPageRoute<void>(builder: (_) => dogamScreen(id));
  final nav = Navigator.of(context);
  return replace ? nav.pushReplacement(route) : nav.push(route);
}

/// 나의 제주술을 [way] 갈래로 엽니다(홈 목차의 금빛 단추).
Future<void> openMine(BuildContext context, WayKey way) =>
    Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => MineScreen(way: way)));
