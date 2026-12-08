/// 서비스 이름과 화면 문구. 수강생이 자기 서비스로 바꿀 때 여기만 고치면 됩니다.
class Brand {
  static const String name = '제주 한 바퀴';
  static const String greeting = '어디로 한 바퀴 돌까요?';
  static const String searchHint = '가고 싶은 곳, 하고 싶은 것을 검색해 보세요';
  static const String aiCardTitle = 'AI에게 일정 맡기기';
  static const String aiCardBody = '누구와, 며칠, 어떤 여행인지만 알려 주세요.\n하루하루 코스를 짜 드려요.';
  static const String loginNeedTitle = '로그인이 필요해요';
  static const String loginNeedBody = '찜하기와 일정 저장은 로그인 후에 쓸 수 있어요.\n"내 여행" 탭에서 구글로 로그인해 주세요.';
  static const String loginNotReady = '로그인 설정이 아직 없어요';
}

/// AI 챗봇 문구(웹의 CHAT 과 같은 글).
class ChatText {
  static const String title = '제주 안내 챗봇';
  static const String titleDogam = '제주 술 안내 챗봇';
  static const String helloDogam = '안녕하세요! 제주 술 도감 안내 챗봇이에요. 이 홈페이지의 술 · 양조장 · 음식 짝 · 제철 · 구매처에 대해 궁금한 점을 물어보세요.';
  static const List<String> dogamQuestions = [
    '탐라아라길은 어떤 양조장이에요?',
    '방문하고 체험할 수 있는 양조장은 어디예요?',
    '오메기술에는 어떤 안주가 어울려요?',
    '이번 달에 피는 꽃과 제철 특산품은요?',
    '제주 전통주는 어디서 살 수 있어요?',
  ];
  static const String open = 'AI 챗봇 열기';
  static const String openLabel = '챗봇문의';
  static const String hello = '안녕하세요! 제주 여행에 대해 무엇이든 물어보세요. 비 오는 날 갈 곳, 동쪽 바다 코스 같은 것도 좋아요.';
  static const String placeholder = '제주 여행을 물어보세요';
  static const String placeholderDogam = '도감에 대해 궁금한 점을 물어보세요';
  static const String thinking = '답을 찾고 있어요...';
  static const String noFree = '무료 3번을 모두 썼어요. 내 AI 키를 넣으면 계속 쓸 수 있어요.';
  static const String goSettings = '설정에서 내 키 넣기';
  static const String keyHelp = '무료 이용이 끝나도 내 Google AI 키를 넣으면 계속 쓸 수 있어요. 키는 이 기기에만 보관돼요. (aistudio.google.com/apikey 에서 발급)';
  static const String keyPlaceholder = '내 AI 키 붙여 넣기';
  static const String keySave = '저장하고 계속하기';
  static const String usingOwnKey = '내 AI 키로 이용 중';

  /// 남은 무료 횟수를 보여 줄 글.
  static String freeLeftText(int? freeLeft, {required bool hasOwnKey}) {
    if (hasOwnKey) return usingOwnKey;
    if (freeLeft == null) return '';
    return freeLeft > 0 ? '무료 $freeLeft번 남았어요' : '무료 횟수를 모두 썼어요';
  }
}

/// 제주 술 · 특산품 도감. 기업 주제 탭 안에 있지만 따로 서는 작은 홈페이지처럼 꾸밉니다(웹의 /dogam 과 같은 문구).
class Dogam {
  static const String name = '제주 술 도감 · 탐라아라길';
  static const String mark = '탐라 술 이야기'; // 로고 아래 작은 글. 한자는 쓰지 않습니다(읽기 어렵고 어지러워 보여서)
  static const String seal = '술'; // 로고 도장에 새긴 글자
  static const String tagline = '제주의 계절을, 한 잔에.';
  static const String notice = '학습용 결과물입니다. 공식 안내가 아닙니다. 술은 만 19세부터 살 수 있고, 마신 날에는 운전하지 않습니다.';
  // 이용 문의 — 학습용으로 지어낸 가상의 연락처입니다(실제로 연결되지 않습니다). 웹(brand.ts)도 같은 값.
  static const String phone = '064-700-1234';
  static const String email = 'hello@tamra-aragil.example';
  static const String contactHours = '평일 10:00 ~ 17:00';

  /// 도감의 여섯 장. [mark] 는 장 머리에 크게 쓰는 차례 번호입니다(한자 대신 숫자).
  static const List<DogamPage> pages = [
    DogamPage(DogamPageId.mine, '01', '나의 제주술', '색 · 맛 · 음식 · 전통으로 찾기'),
    DogamPage(DogamPageId.aragil, '02', '탐라아라길', '꽃술 3종 · 푸드페어링 4종'),
    DogamPage(DogamPageId.season, '03', '제주알기', '달마다 피는 꽃과 제철 특산품'),
    DogamPage(DogamPageId.drinks, '04', '제주술도감', '제주 술 갈래별로 보기'),
    DogamPage(DogamPageId.breweries, '05', '경험하기', '양조장 찾아가기'),
    DogamPage(DogamPageId.table, '06', '즐기기', '축제 · 프로모션 · 온라인 구매'),
  ];

  static DogamPage page(DogamPageId id) => pages.firstWhere((p) => p.id == id);
}

enum DogamPageId { mine, aragil, season, drinks, breweries, table }

class DogamPage {
  const DogamPage(this.id, this.mark, this.label, this.line);
  final DogamPageId id;
  final String mark;
  final String label;
  final String line;
}

/// 개인정보 동의 · 처리방침. 웹 brand.ts 의 CONSENT · PRIVACY_POLICY 와 같은 글입니다.
/// 항목 id 는 서버(POST /me/consent 의 agreed)와 같은 이름. 글을 고치면 서버 services/consent.py 의 VERSION 도 올립니다.
class ConsentText {
  static const String intro = '처음 로그인하면 회원으로 가입돼요. 아래 내용에 동의해 주세요.';
  static const String all = '모두 동의합니다';
  static const List<(String id, String label, bool link)> items = [
    ('collect', '개인정보 수집 · 이용 동의', true),
    ('age', '만 19세 이상입니다', false),
    ('policy', '개인정보 처리방침 확인', true),
  ];
  static const List<String> summary = [
    '수집 항목: 이메일 · 이름(구글 계정) · 찜 · 저장한 일정',
    '목적: 로그인과 찜 · 일정 저장  |  보관: 탈퇴할 때까지',
    '동의하지 않으면 로그인 없이 둘러보기만 할 수 있어요.',
  ];
  static const String needAll = '필수 항목에 모두 동의해야 로그인할 수 있어요.';
  static const String login = '동의하고 구글로 로그인';
  static const String gateTitle = '개인정보 수집 · 이용 동의가 필요해요';
  static const String gateIntro = '찜하고 일정을 저장하려면 아래 내용에 동의해 주세요. 처리방침이 바뀌었으면 다시 여쭤봐요.';
  static const String gateAgree = '동의하고 계속';
  static const String gateDecline = '동의하지 않음 (로그아웃)';
}

class PrivacyPolicy {
  static const String title = '개인정보 처리방침';
  static const String effective = '시행 2026-12-04 · 학습용 결과물(공식 서비스가 아닙니다)';
  static const List<(String item, String purpose, String keep)> consentTable = [
    ('이메일, 이름(구글 계정)', '로그인 · 회원 확인', '탈퇴할 때까지'),
    ('찜, 저장한 일정', '내 여행 기능', '탈퇴할 때까지'),
    ('AI 사용 기록(횟수 · 토큰 수)', '사용량 한도 관리', '탈퇴하면 사용자와의 연결을 끊음'),
    ('접속 주소(IP)를 바꾼 해시값 — 로그인 없이 챗봇을 쓸 때만, 원래 주소는 저장 안 함', '챗봇 무료 3번 · 하루 한도 관리', 'AI 사용 기록과 같이 보관'),
  ];
  static const List<(String title, String body)> sections = [
    ('1. 수집 · 이용 동의서', '위 표의 항목을 적힌 목적으로만 쓰고, 보관 기간이 지나거나 탈퇴하면 지웁니다. 동의하지 않을 수 있으며, 그때는 로그인 없이 둘러보기만 할 수 있습니다.'),
    ('2. 만 19세 이상', '이 서비스는 술을 다루므로 만 19세 이상만 회원으로 가입할 수 있습니다.'),
    ('3. 맡기는 곳(처리 위탁)', 'Supabase(로그인 · 데이터베이스), Vercel(서버 운영), Google(구글 로그인). 그 밖의 곳에 개인정보를 주지 않습니다.'),
    ('4. 내 권리', '언제든 내 정보의 열람 · 정정 · 삭제와 동의 철회를 요청할 수 있습니다. 철회하면 로그인이 필요한 기능을 쓸 수 없습니다.'),
    ('5. 지키는 방법', '모든 통신은 암호화(HTTPS)하고, 비밀 키는 서버에만 둡니다. 각 사용자는 자기 데이터만 볼 수 있습니다.'),
    ('6. 연락처', '개인정보 보호 담당: 저장소의 GitHub 이슈(github.com/jjbc2611/jeju-hanbakwi/issues)로 알려 주세요.'),
  ];
}
