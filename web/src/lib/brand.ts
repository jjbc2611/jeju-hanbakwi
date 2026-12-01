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
  name: "제주 술 · 특산품 도감",
  mark: "耽羅酒譜", // 탐라주보 — "탐라의 술을 적은 책"
  seal: "酒",
  tagline: "제주의 계절을, 한 잔에.",
  description:
    "꽃이 피는 달을 따라 빚은 제주의 술과 그 곁에 놓일 제철의 맛. 탐라아라길 양조장과 섬의 술 · 특산품을 알고, 찾고, 경험하는 도감입니다. (학습용 샘플)",
  notice: "학습용 결과물입니다. 공식 안내가 아닙니다. 술은 만 19세부터 살 수 있고, 마신 날에는 운전하지 않습니다.",
};

// 도감의 메뉴. mark 는 옛 책의 차례처럼 쓰는 한자(主 · 壹 · 貳 · 參)입니다.
export const DOGAM_PAGES = [
  { href: "/dogam/aragil", mark: "主", label: "탐라아라길", line: "꽃술 3종 · 푸드페어링 4종" },
  { href: "/dogam/season", mark: "壹", label: "알기", line: "달마다 피는 꽃과 제철 특산품" },
  { href: "/dogam/drinks", mark: "貳", label: "찾기", line: "제주 술 도감" },
  { href: "/dogam/breweries", mark: "參", label: "경험하기", line: "양조장 찾아가기" },
] as const;
