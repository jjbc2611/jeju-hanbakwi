// 기업 주제 샘플 응답 (docs/api.md 의 모양). support.dart 의 FakeApi 와 테스트가 함께 씁니다.
// support.dart 가 이 파일을 내보내므로 테스트는 support.dart 만 가져오면 됩니다.

import 'support.dart';

List<Map<String, dynamic>> topicsJson() => [
  for (final (id, company, field) in [('coast', '트윈쉽스', '관광'), ('global', '함께공', '다문화'), ('local', '탐라아라길', '지역 특산')])
    {
      'id': id,
      'company': company,
      'field': field,
      'question': '$company 의 질문',
      'title': '$id 샘플 기능',
      'summary': '$id 요약',
      'brief': {
        'scope': '$id 범위',
        'target': '$id 대상',
        'format': '$id 형식',
        'story': '$id 제주 이야기',
        'rules': ['$id 규칙 하나', '$id 규칙 둘'],
        'present': ['$id 발표 하나'],
        'notice': '학습용 결과물입니다. 공식 안내가 아닙니다.',
      },
    },
];

Map<String, dynamic> coastJson() => {
  'sections': [
    {'id': 'north', 'label': '북쪽 해안', 'count': 2},
    {'id': 'east', 'label': '동쪽', 'count': 1},
    {'id': 'south', 'label': '남쪽', 'count': 0},
    {'id': 'west', 'label': '서쪽', 'count': 0},
  ],
  'kinds': ['포구 · 항', '해변', '해안 명소'],
  'items': [
    {...spotJson(id: 1, title: '함덕 해변'), 'kind': '해변', 'section': 'north'},
    {...spotJson(id: 2, title: '김녕 포구'), 'kind': '포구 · 항', 'section': 'north'},
    {...spotJson(id: 3, title: '성산 해안'), 'kind': '해안 명소', 'section': 'east'},
  ],
  'story': {
    'title': '해녀의 바다 낱말',
    'intro': '바다에서 쓰는 제주어입니다.',
    'words': [
      {'word': '바당', 'meaning': '바다'},
      {'word': '물질', 'meaning': '해녀의 바다 일'},
    ],
  },
  'manners': ['해녀 작업장은 보기만 합니다.'],
  'official': {
    'note': '운항 시간은 공식 안내를 보세요.',
    'links': [
      {'label': '비짓제주', 'what': '관광지 안내', 'url': 'https://www.visitjeju.net'},
    ],
  },
};

Map<String, dynamic> globalJson({String lang = 'en'}) => {
  'lang': lang,
  'langs': [
    {'code': 'en', 'label': 'English'},
    {'code': 'zh-TW', 'label': '繁體中文'},
    {'code': 'zh', 'label': '简体中文'},
    {'code': 'ja', 'label': '日本語'},
  ],
  'labels': {
    'why': 'Why Jeju',
    'quiz': 'Find your Jeju',
    'quiz_hint': 'Pick one answer each',
    'result': 'Your Jeju is',
    'retry': 'Start over',
    'picks': 'Places to start with',
    'tips': 'Good to know',
    'detail': 'See details',
    'more': 'See more',
    'korean_note': 'Names are shown in Korean on signs.',
    'menu': 'Read the menu',
    'menu_hint': 'Show this to the staff',
    'wrong': 'Apps say',
    'map': 'Open in Google Maps',
    'korean': 'Korean name',
    'seogwipo': 'Seogwipo',
    'links': 'Official sites',
    'learning': 'Student project.',
  },
  'hero': {'title': 'Hello Jeju', 'body': 'An island of sea and hills.'},
  'reasons': [
    {'title': 'Nature', 'body': 'Volcanic scenery.'},
  ],
  'tips': [
    {'title': 'Rent a car', 'body': 'Buses are slow.'},
  ],
  'themes': {'바다': 'Sea', '오름': 'Hills'},
  'picks': [
    {
      'theme': '바다',
      'name': 'Udo Island',
      'blurb': 'A small island.',
      'spot': spotJson(id: 1, title: '우도'),
      'korean': '우도',
      'seogwipo': false,
      'maps_url': 'https://www.google.com/maps/search/?api=1&query=33.5,126.95',
    },
    {
      'theme': '오름',
      'name': 'Saebyeol Oreum',
      'blurb': 'Sunset hill.',
      'spot': null,
      'korean': '새별오름',
      'seogwipo': true,
      'maps_url': null,
    },
  ],
  'menu': [
    {'korean': '몸국', 'roman': 'Momguk', 'wrong': 'Body Soup', 'name': 'Gulfweed and pork soup', 'what': 'A soup of seaweed.'},
    {'korean': '빙떡', 'roman': 'Bingtteok', 'wrong': null, 'name': 'Buckwheat roll', 'what': 'A plain roll.'},
  ],
  'links': [
    {'label': 'Visit Jeju (official tourism site)', 'url': 'https://www.visitjeju.net/en'},
  ],
  'quiz': [
    {
      'id': 'q1',
      'text': 'Pick a morning',
      'options': [
        {'theme': '바다', 'label': 'Beach walk'},
        {'theme': '오름', 'label': 'Hill hike'},
      ],
    },
    {
      'id': 'q2',
      'text': 'Pick a dinner',
      'options': [
        {'theme': '바다', 'label': 'Seafood'},
        {'theme': '오름', 'label': 'Black pork'},
      ],
    },
  ],
};

Map<String, dynamic> localJson({int month = 11}) => {
  'month': month,
  'notice': '수업용 샘플 자료입니다.',
  'company': {
    'name': '탐라아라길 양조장',
    'where': '제주시 구좌읍',
    'name_story': '아라는 바다를 뜻합니다.',
    'history': ['2017년부터 술을 빚었습니다.', '2026년 4월, 꽃술을 내놓았습니다.', '지금은 푸드페어링을 준비합니다.'],
    'lineup': [
      {'group': '꽃술 3종', 'items': ['동백꽃', '유채꽃', '메밀꽃']},
      {'group': '푸드페어링 4종', 'items': ['한라', '오름', '바당', '돌담']},
    ],
    'shop_url': '',
    'source': '과제 소개 영상',
    'confirm': '도수와 원료는 회사에 확인하세요.',
  },
  'flowers': [
    {'id': 'camellia', 'name': '동백', 'months': [12, 1, 2, 3], 'story': '겨울에 핍니다.', 'aragil': '동백꽃', 'in_bloom': month == 12},
    {'id': 'canola', 'name': '유채', 'months': [3, 4], 'story': '봄에 핍니다.', 'aragil': '유채꽃', 'in_bloom': month == 3},
    {'id': 'buckwheat', 'name': '메밀', 'months': [9, 10, 11], 'story': '가을에 핍니다.', 'aragil': '메밀꽃', 'in_bloom': month == 11},
  ],
  'drinks': [
    {
      'id': 'omegi',
      'name': '오메기술',
      'kind': '맑은 술(약주)',
      'icon': 'amphora',
      'strength': '13~16도',
      'story': '조로 빚습니다.',
      'taste': '은은한 단맛',
      'pairing': ['옥돔구이', '빙떡'],
      'profile': {'strength': 2, 'flavors': ['달콤', '새콤'], 'foods': ['해산물', '가벼운 안주']},
      'makers': [
        {'name': '오메기술', 'brewery': '제주샘주', 'strength': '13도', 'note': '오메기떡으로 빚은 약주', 'image': '', 'url': '', 'type': 'yakju'},
        {'name': '동백꽃', 'brewery': '탐라아라길 양조장', 'note': '동백꽃을 담은 꽃술', 'url': '/dogam/aragil', 'type': 'flower'},
      ],
    },
    {
      'id': 'gosori',
      'name': '고소리술',
      'kind': '증류주',
      'icon': 'still',
      'strength': '40도 안팎',
      'story': '오메기술을 내립니다.',
      'taste': '깔끔하고 구수함',
      'pairing': ['돔베고기'],
      'profile': {'strength': 3, 'flavors': ['깔끔', '구수'], 'foods': ['고기']},
      'makers': [
        {'name': '고소리술', 'brewery': '성읍 양조장', 'strength': '40도', 'note': '옛 방식으로 내린 술', 'type': 'soju'},
      ],
    },
  ],
  'sool_groups': [
    {'id': 'yakju', 'name': '제주 약주 · 청주', 'icon': 'glass', 'note': '맑게 걸러 낸 술'},
    {'id': 'beer', 'name': '제주 맥주', 'icon': 'beer', 'note': '술이 없는 분류'},
    {'id': 'soju', 'name': '제주 소주', 'icon': 'still', 'note': '내려 받은 맑은 술'},
    {'id': 'flower', 'name': '제주 꽃술', 'icon': 'flower', 'note': '꽃을 담은 술'},
  ],
  'products': [
    {
      'id': 'bangeo',
      'name': '방어',
      'kind': '수산물',
      'area': '모슬포',
      'months': [11, 12, 1, 2],
      'note': '겨울 방어',
      'in_season': month == 11,
      'shops': ['dongmun'],
      'regions': ['대정'],
      'uses': [
        {'name': '방어회', 'note': '두툼하게 썰어 먹습니다.'},
      ],
      'places': [
        {'name': '모슬포항', 'kind': '음식점 거리', 'town': '서귀포시 대정읍 하모리', 'note': '방어 식당이 모여 있습니다.'},
      ],
    },
    {'id': 'gam', 'name': '한라봉', 'kind': '과일', 'area': '서귀포', 'months': [1, 2], 'note': '새콤달콤', 'in_season': false, 'shops': []},
  ],
  'shops': [
    {
      'id': 'dongmun',
      'name': '동문재래시장',
      'area': '제주시',
      'town': '이도1동',
      'lat': 33.512,
      'lng': 126.528,
      'days': '매일',
      'kinds': ['수산물'],
      'note': '제주시의 큰 시장',
    },
  ],
  'breweries': [
    {'id': 'saemju', 'name': '제주샘주', 'area': '제주시', 'town': '애월읍', 'lat': 33.433, 'lng': 126, 'drinks': ['오메기술', '고소리술'], 'icon': 'amphora', 'note': '마을 양조장',
     'address': '제주시 애월읍 예시로 1', 'phone': '064-000-0000', 'url': 'https://www.example.com/', 'products': ['오메기술', '고소리술'], 'visit': '예약하면 둘러볼 수 있어요'},
    {'id': 'seongeup', 'name': '성읍 양조장', 'area': '서귀포시', 'town': '표선면 성읍리', 'lat': 33.39, 'lng': 126.8, 'drinks': ['고소리술'], 'icon': 'still', 'note': '민속마을 양조장'},
  ],
  'restaurants': [
    {
      'id': 'moseulpo',
      'name': '모슬포항 방어 식당가',
      'kind': '음식점 거리',
      'area': '서귀포시',
      'region': '대정',
      'town': '대정읍 하모리',
      'lat': 33.216,
      'lng': 126.251,
      'dishes': ['방어회'],
      'drinks': ['고소리술'],
      'note': '겨울에 붐빕니다.',
    },
    {
      'id': 'heukdwaeji',
      'name': '흑돼지 거리',
      'kind': '음식점 거리',
      'area': '제주시',
      'region': '제주 시내',
      'town': '건입동',
      'lat': 33.51,
      'lng': 126.53,
      'dishes': ['흑돼지구이'],
      'drinks': ['오메기술', '고소리술'],
      'note': '고기 굽는 거리',
    },
  ],
  'pairing_notice': '짝은 화면을 보여 주려고 지은 예시입니다.',
  'pairings': [
    {'id': 'okdom-omegi', 'food': '옥돔구이', 'food_group': '해산물', 'drink': '오메기술', 'motif': 'fish', 'months': [10, 11], 'season': '가을', 'tags': ['짭짤'], 'reason': '옥돔의 짠맛을 단맛이 감쌉니다.', 'dummy': true},
    {'id': 'dombae-gosori', 'food': '돔베고기', 'food_group': '고기', 'drink': '고소리술', 'motif': 'board', 'months': [1], 'season': '사철', 'tags': ['기름진'], 'reason': '기름기를 증류주가 끊어 줍니다.', 'dummy': true},
    {'id': 'bingtteok-omegi', 'food': '빙떡', 'food_group': '가벼운 안주', 'drink': '오메기술', 'motif': 'roll', 'months': [12], 'season': '겨울', 'tags': ['담백'], 'reason': '메밀의 담백함.', 'dummy': true},
  ],
  'mine_notice': '나의 제주술의 짝은 예시입니다.',
  'colors': [
    {'id': 'camellia', 'no': '01', 'name': '동백 붉은빛', 'en': 'Camellia Red', 'hex': '#A3202C', 'place': '위미 동백군락', 'line': '속을 천천히 데우는 한 잔', 'notes': ['묵직함', '구수'], 'drinks': ['고소리술', '오메기술'], 'food': ['흑돼지 수육', '방어회'], 'months': [11, 12, 1, 2, 3], 'credit': {'author': '국립생태원', 'license': '공공누리 제1유형'}},
    {'id': 'canola', 'no': '03', 'name': '유채 노란빛', 'en': 'Canola Yellow', 'hex': '#D9B92C', 'place': '녹산로', 'line': '봄 들판처럼 달큰한 한 사발', 'notes': ['달콤'], 'drinks': ['없는술', '오메기술'], 'food': ['빙떡'], 'months': [3, 4, 5], 'credit': {'author': 'Nas2', 'license': 'CC0'}},
    {'id': 'jade', 'no': '06', 'name': '바다 옥빛', 'en': 'Jade Sea', 'hex': '#2F8F9A', 'place': '협재 바다', 'line': '얕은 바다처럼 시원한 거품', 'notes': ['청량'], 'drinks': ['오메기술'], 'food': ['한치 물회'], 'months': [6, 7, 8], 'credit': {'author': 'lumoplank', 'license': 'CC0'}},
  ],
  'heritage': [
    {'drink': '오메기술', 'history': '쌀이 귀한 섬에서 차조로 빚어 온 술.'},
    {'drink': '고소리술', 'history': '오메기술을 한 번 더 내려 만든 술.'},
  ],
  'enjoy': {
    'notice': '축제 한 곳만 실제 행사이고 나머지는 예시입니다.',
    'festivals': [
      {'id': 'jesulpe', 'name': '제주 우리술 페스티벌', 'when': '10월', 'place': '제주시', 'region': '제주 시내', 'lat': 33.5, 'lng': 126.5, 'summary': '우리술 축제', 'programs': ['시음'], 'source': '비짓제주', 'source_url': 'https://www.visitjeju.net/', 'status': '지난 행사', 'image': '/enjoy/festival.jpg', 'credit': {'author': 'jinho kim', 'license': 'CC0'}, 'dummy': false},
      {'id': 'gosori-demo', 'name': '고소리술 내림 시연 (예시)', 'when': '겨울', 'place': '표선', 'region': '표선', 'lat': 33.39, 'lng': 126.8, 'summary': '시연', 'programs': [], 'source': '', 'source_url': '', 'status': '예시', 'image': '/enjoy/gosori-still.jpg', 'credit': null, 'dummy': true},
    ],
    'promotions': [
      {'id': 'promo-a', 'name': '원도심 전통주 바 (예시)', 'kind': '술집', 'region': '제주 시내', 'area': '제주시', 'town': '원도심', 'lat': 33.51, 'lng': 126.52, 'offer': '석 잔 세트 10% 할인', 'period': '12월', 'hours': '17:00 ~ 24:00', 'closed': '일요일', 'detail': '골목 안의 작은 바예요.', 'drinks': ['오메기술', '고소리술'], 'image': '', 'credit': null, 'dummy': true},
      {'id': 'promo-shop', 'name': '동문시장 전통주 코너 (예시)', 'kind': '구매처', 'region': '제주 시내', 'area': '제주시', 'town': '동문시장', 'lat': 33.512, 'lng': 126.528, 'offer': '다섯 종을 한자리에서', 'period': '매일', 'drinks': ['오메기술'], 'image': '', 'credit': null, 'dummy': true},
      {'id': 'promo-b', 'name': '모슬포 포구 횟집 (예시)', 'kind': '식당', 'region': '대정', 'area': '서귀포시', 'town': '하모리', 'lat': 33.22, 'lng': 126.25, 'offer': '방어회 주문 시 한 병', 'period': '겨울', 'drinks': ['고소리술'], 'image': '', 'credit': null, 'dummy': true},
    ],
    'online': [
      {'id': 'thesool', 'name': '더술닷컴', 'kind': '전통주 안내 포털', 'url': 'https://thesool.com', 'note': '우리술 안내', 'drinks': [], 'dummy': false},
      {'id': 'shop', 'name': '제주 술 온라인 상점 (예시)', 'kind': '온라인 상점', 'url': '', 'note': '예시', 'drinks': ['오메기술'], 'dummy': true},
    ],
  },
};
