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

/// 제주 술 · 특산품 도감. 기업 주제 탭 안에 있지만 따로 서는 작은 홈페이지처럼 꾸밉니다(웹의 /dogam 과 같은 문구).
class Dogam {
  static const String name = '제주 술 · 특산품 도감';
  static const String mark = '탐라 술 이야기'; // 로고 아래 작은 글. 한자는 쓰지 않습니다(읽기 어렵고 어지러워 보여서)
  static const String seal = '술'; // 로고 도장에 새긴 글자
  static const String tagline = '제주의 계절을, 한 잔에.';
  static const String notice = '학습용 결과물입니다. 공식 안내가 아닙니다. 술은 만 19세부터 살 수 있고, 마신 날에는 운전하지 않습니다.';

  /// 도감의 일곱 장. [mark] 는 장 머리에 크게 쓰는 차례 번호입니다(한자 대신 숫자).
  static const List<DogamPage> pages = [
    DogamPage(DogamPageId.pairing, '01', '짝 맞추기', '제주 음식과 어울리는 술'),
    DogamPage(DogamPageId.aragil, '02', '탐라아라길', '꽃술 3종 · 푸드페어링 4종'),
    DogamPage(DogamPageId.season, '03', '알기', '달마다 피는 꽃과 제철 특산품'),
    DogamPage(DogamPageId.drinks, '04', '찾기', '제주 술 도감'),
    DogamPage(DogamPageId.breweries, '05', '경험하기', '양조장 찾아가기'),
    DogamPage(DogamPageId.table, '06', '즐기기', '술 곁들이는 음식점'),
    DogamPage(DogamPageId.match, '07', '취향 찾기', '나에게 맞는 제주 술'),
  ];

  static DogamPage page(DogamPageId id) => pages.firstWhere((p) => p.id == id);
}

enum DogamPageId { pairing, aragil, season, drinks, breweries, table, match }

class DogamPage {
  const DogamPage(this.id, this.mark, this.label, this.line);
  final DogamPageId id;
  final String mark;
  final String label;
  final String line;
}
