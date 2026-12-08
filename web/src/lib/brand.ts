// 서비스 이름과 문구를 한 곳에 모았습니다. 브랜드를 바꾸려면 여기만 고치세요.
export const BRAND = {
  name: "제주 한 바퀴",
  tagline: "AI와 함께 짜는 나만의 제주 여행",
  description:
    "날씨와 취향에 맞는 제주 관광지를 찾고, AI가 일자별 여행 일정을 짜 드려요.",
  greeting: "어디로 한 바퀴 돌까요?",
};

// 기업 주제 화면 맨 위에 늘 보이는 표시. 서버(brief.notice)가 같은 글을 주지만, 서버를 못 불러와도 보여야 해서 여기에도 둡니다.
export const LEARNING_NOTICE = "학습용 결과물입니다. 공식 안내가 아닙니다.";

// AI 챗봇(오른쪽 아래 말풍선) 문구
export const CHAT = {
  title: "제주 안내 챗봇",
  titleDogam: "제주 술 안내 챗봇",
  helloDogam: "안녕하세요! 제주 술 도감 안내 챗봇이에요. 이 홈페이지의 술 · 양조장 · 음식 짝 · 제철 · 구매처에 대해 궁금한 점을 물어보세요.",
  faqTitle: "자주 묻는 질문",
  dogamQuestions: [
    "탐라아라길은 어떤 양조장이에요?",
    "방문하고 체험할 수 있는 양조장은 어디예요?",
    "오메기술에는 어떤 안주가 어울려요?",
    "이번 달에 피는 꽃과 제철 특산품은요?",
    "제주 전통주는 어디서 살 수 있어요?",
  ],
  open: "AI 챗봇 열기",
  openLabel: "챗봇문의",
  close: "챗봇 닫기",
  hello: "안녕하세요! 제주 여행에 대해 무엇이든 물어보세요. 비 오는 날 갈 곳, 동쪽 바다 코스 같은 것도 좋아요.",
  placeholder: "제주 여행을 물어보세요",
  placeholderDogam: "도감에 대해 궁금한 점을 물어보세요",
  send: "보내기",
  thinking: "답을 찾고 있어요...",
  noFree: "무료 3번을 모두 썼어요. 내 AI 키를 넣으면 계속 쓸 수 있어요.",
  goSettings: "설정에서 내 키 넣기",
  keyHelp: "무료 이용이 끝나도 내 Google AI 키를 넣으면 계속 쓸 수 있어요. 키는 이 기기에만 보관돼요.",
  keyGet: "키 발급받기",
  keyPlaceholder: "내 AI 키 붙여 넣기",
  keySave: "저장하고 계속하기",
} as const;

// 상단 메뉴·하단 탭에서 함께 쓰는 메뉴 목록
export const NAV_ITEMS = [
  { href: "/", label: "홈", icon: "home" },
  { href: "/explore", label: "탐색", icon: "compass" },
  { href: "/planner", label: "AI 플래너", icon: "sparkles" },
  { href: "/topics", label: "기업 주제", icon: "building" },
  { href: "/my", label: "내 여행", icon: "heart" },
] as const;

// 관리자(/me 의 is_admin)에게만 메뉴 끝에 더해 보이는 항목. 숨기는 것은 편의일 뿐, 막는 일은 서버가 합니다.
export const ADMIN_NAV_ITEM = { href: "/admin", label: "관리자", icon: "shield" } as const;

// ---------- 제주 술 · 특산품 도감 ----------
// 제주 한 바퀴 안에 있지만 따로 서는 홈페이지(/dogam)입니다. 머리 · 바닥글 · 메뉴가 제주 한 바퀴와 다릅니다.
export const DOGAM = {
  name: "제주 술 도감 · 탐라아라길",
  mark: "탐라 술 이야기", // 로고 아래 작은 글. 한자는 쓰지 않습니다(읽기 어렵고 어지러워 보여서)
  seal: "술", // 로고 도장에 새긴 글자
  tagline: "제주의 계절을, 한 잔에.",
  description:
    "꽃이 피는 달을 따라 빚은 제주의 술과 그 곁에 놓일 제철의 맛. 탐라아라길 양조장과 섬의 술 · 특산품을 알고, 찾고, 경험하는 도감입니다. (학습용 샘플)",
  notice: "학습용 결과물입니다. 공식 안내가 아닙니다. 술은 만 19세부터 살 수 있고, 마신 날에는 운전하지 않습니다.",
  // 이용 문의 — 학습용으로 지어낸 가상의 연락처입니다(실제로 연결되지 않습니다). 앱(brand.dart)도 같은 값.
  contact: { phone: "064-700-1234", email: "hello@tamra-aragil.example", hours: "평일 10:00 ~ 17:00" },
};

// 도감의 메뉴. mark 는 장 머리에 크게 쓰는 차례 번호입니다(한자 대신 숫자).
export const DOGAM_PAGES = [
  { href: "/dogam/mine", mark: "01", label: "나의 제주술", line: "색 · 맛 · 음식 · 전통으로 찾기" },
  { href: "/dogam/aragil", mark: "02", label: "탐라아라길", line: "꽃술 3종 · 푸드페어링 4종" },
  { href: "/dogam/season", mark: "03", label: "제주알기", line: "달마다 피는 꽃과 제철 특산품" },
  { href: "/dogam/drinks", mark: "04", label: "제주술도감", line: "제주 술 갈래별로 보기" },
  { href: "/dogam/breweries", mark: "05", label: "경험하기", line: "양조장 찾아가기" },
  { href: "/dogam/table", mark: "06", label: "즐기기", line: "축제 · 프로모션 · 온라인 구매" },
] as const;

// ---------------------------------------------------------------- 개인정보 동의 · 처리방침
// 로그인(처음이면 회원 가입) 전에 받는 동의. 항목 id 는 서버(POST /me/consent 의 agreed)와 같은 이름입니다.
// 글을 고치면 서버의 services/consent.py 의 VERSION 도 올려 모두에게 다시 묻습니다. 앱(brand.dart)도 같은 글.
export const CONSENT = {
  intro: "처음 로그인하면 회원으로 가입돼요. 아래 내용에 동의해 주세요.",
  all: "모두 동의합니다",
  items: [
    { id: "collect", label: "개인정보 수집 · 이용 동의", link: true },
    { id: "age", label: "만 19세 이상입니다", link: false },
    { id: "policy", label: "개인정보 처리방침 확인", link: true },
  ],
  summary: [
    "수집 항목: 이메일 · 이름(구글 계정) · 찜 · 저장한 일정",
    "목적: 로그인과 찜 · 일정 저장  |  보관: 탈퇴할 때까지",
    "동의하지 않으면 로그인 없이 둘러보기만 할 수 있어요.",
  ],
  needAll: "필수 항목에 모두 동의해야 로그인할 수 있어요.",
  login: "동의하고 구글로 로그인",
  gateTitle: "개인정보 수집 · 이용 동의가 필요해요",
  gateIntro: "찜하고 일정을 저장하려면 아래 내용에 동의해 주세요. 처리방침이 바뀌었으면 다시 여쭤봐요.",
  gateAgree: "동의하고 계속",
  gateDecline: "동의하지 않음 (로그아웃)",
} as const;

export const PRIVACY_POLICY = {
  title: "개인정보 처리방침",
  effective: "시행 2026-12-04 · 학습용 결과물(공식 서비스가 아닙니다)",
  consentTable: [
    { item: "이메일, 이름(구글 계정)", purpose: "로그인 · 회원 확인", keep: "탈퇴할 때까지" },
    { item: "찜, 저장한 일정", purpose: "내 여행 기능", keep: "탈퇴할 때까지" },
    { item: "AI 사용 기록(횟수 · 토큰 수)", purpose: "사용량 한도 관리", keep: "탈퇴하면 사용자와의 연결을 끊음" },
    { item: "접속 주소(IP)를 바꾼 해시값 — 로그인 없이 챗봇을 쓸 때만, 원래 주소는 저장 안 함", purpose: "챗봇 무료 3번 · 하루 한도 관리", keep: "AI 사용 기록과 같이 보관" },
  ],
  sections: [
    { title: "1. 수집 · 이용 동의서", body: "위 표의 항목을 적힌 목적으로만 쓰고, 보관 기간이 지나거나 탈퇴하면 지웁니다. 동의하지 않을 수 있으며, 그때는 로그인 없이 둘러보기만 할 수 있습니다." },
    { title: "2. 만 19세 이상", body: "이 서비스는 술을 다루므로 만 19세 이상만 회원으로 가입할 수 있습니다." },
    { title: "3. 맡기는 곳(처리 위탁)", body: "Supabase(로그인 · 데이터베이스), Vercel(서버 운영), Google(구글 로그인). 그 밖의 곳에 개인정보를 주지 않습니다." },
    { title: "4. 내 권리", body: "언제든 내 정보의 열람 · 정정 · 삭제와 동의 철회를 요청할 수 있습니다. 철회하면 로그인이 필요한 기능을 쓸 수 없습니다." },
    { title: "5. 지키는 방법", body: "모든 통신은 암호화(HTTPS)하고, 비밀 키는 서버에만 둡니다. 각 사용자는 자기 데이터만 볼 수 있습니다." },
    { title: "6. 연락처", body: "개인정보 보호 담당: 저장소의 GitHub 이슈(github.com/jjbc2611/jeju-hanbakwi/issues)로 알려 주세요." },
  ],
} as const;
