// docs/api.md 의 "자료 모양"을 그대로 옮긴 타입입니다.

export type Spot = {
  id: number;
  title: string;
  category: string;
  area: string;
  address: string;
  lat: number | null; // 위치가 없는 곳은 null (지도에 그리지 않음)
  lng: number | null;
  image_url: string | null; // 사진이 없으면 null → 대체 그림
  image_credit: string | null; // 사진 저작자·라이선스. 있으면 상세에서 반드시 표시
  image_source_url: string | null; // 사진 원본 설명 쪽 주소
  overview: string;
  one_liner: string;
  theme_tags: string[];
  indoor: boolean;
};

export type ItineraryItem = {
  time: "오전" | "점심" | "오후" | "저녁";
  spot_id: number;
  title: string;
  reason: string;
};

export type ItineraryDay = {
  day: number;
  date: string | null;
  weather: string | null;
  items: ItineraryItem[];
};

export type Itinerary = ItineraryDay[];

/** place_categories 는 편의 시설 분류(숙소 · 병원 · 약국 …). 골랐을 때만 목록에 나옵니다. 옛 서버에는 없을 수 있어 선택 값입니다. */
export type Meta = {
  themes: string[];
  areas: string[];
  categories: string[];
  place_categories?: string[];
  /** 추천 식당 분류(한식 · 해산물 · 고기구이 · 국수 · 카페). 편의 시설처럼 골랐을 때만 목록에 나옵니다. */
  food_categories?: string[];
};

/** 가까운 곳 한 건. 기준이 된 곳에서의 직선 거리(km, 소수 한 자리)가 붙습니다. */
export type NearbySpot = Spot & { distance_km: number };

/**
 * 커서 방식으로 나눠 받는 목록의 한 묶음(docs/api.md "목록을 나눠 받기").
 * next_cursor 가 null 이면 끝, 숫자면 그 값을 다음 요청의 cursor 로 그대로 돌려보냅니다.
 */
export type CursorPage<T> = { items: T[]; next_cursor: number | null };

/** 목록 주소에 공통으로 붙이는 쿼리. cursor 는 처음에는 보내지 않습니다. */
export type CursorParams = { cursor?: number | null; size?: number };

/** total(전체 개수)은 첫 묶음에서만 숫자이고, 이어지는 묶음에서는 null 입니다. */
export type SpotList = CursorPage<Spot> & { total: number | null; size: number };

export type SpotsParams = CursorParams & {
  q?: string;
  theme?: string;
  area?: string;
  category?: string;
  indoor?: boolean;
};

export type WeatherDay = {
  date: string;
  label: string;
  icon: "sun" | "cloud" | "rain" | "snow" | "fog";
  temp_min: number | null; // 서버가 값을 못 구하면 null
  temp_max: number | null;
  rain_prob: number | null;
};

export type Weather = {
  rainy_today: boolean;
  message: string;
  areas: { area: string; days: WeatherDay[] }[];
};

export type PlanRequest = {
  message: string;
  days?: number;
  companions?: string;
  start_date?: string;
};

/** 플래너 입력칸의 값(화면용). 서버로 보낼 때는 PlanRequest 로 바꿉니다. */
export type PlanInput = {
  message: string;
  days: number;
  companions: string; // "" = 고르지 않음
  startDate: string; // "" = 고르지 않음
};

export type PlanResponse = {
  mode: "ai" | "rule";
  answer: string;
  itinerary: Itinerary;
  sources: Spot[];
  /** 보낸 내 AI 키로 일정을 받지 못해 다른 방식으로 대신했을 때만 오는 안내 글 */
  notice?: string | null;
  /** 로그인한 채로 짰으면 서버가 "내 여행"에 자동 저장하고 그 일정의 번호와 제목을 알려 줍니다. 아니면 null */
  saved_trip?: { id: number; title: string } | null;
};

/** AI 사용량을 더한 값. server_tokens_total 은 서버 키로 쓴 토큰(서비스가 내는 몫) */
export type UsageSummary = {
  requests: number;
  ai_requests: number;
  rule_requests: number;
  user_key_requests: number;
  server_key_requests: number;
  tokens_in: number;
  tokens_out: number;
  tokens_total: number;
  server_tokens_total: number;
};
export type UsageDay = UsageSummary & { date: string };
export type UsageUser = UsageSummary & { user_id: string | null; email: string | null };
/** GET /me/ai-usage · GET /admin/ai-usage 응답. by_user 는 관리자 주소에만 있습니다. */
export type UsageReport = {
  days: number;
  total: UsageSummary;
  today: UsageSummary;
  by_day: UsageDay[];
  by_user?: UsageUser[] | null;
  truncated: boolean;
};

/** POST /agent/key-check 응답 */
export type KeyCheck = { ok: boolean; message: string };

export type Me = {
  id: string;
  email: string | null;
  is_admin: boolean; // 관리자 메뉴를 보일지 정할 때만 씁니다(막는 일은 서버가 합니다)
  suspended: boolean; // 이용 정지된 계정이면 찜·일정 주소가 403
  consented: boolean; // 지금 판의 개인정보 동의를 했는지. false 면 동의창(ConsentGate)을 띄움
  consent_version: string; // 지금 동의서의 판(날짜). 동의할 때 그대로 돌려보냄
};

export type Trip = {
  id: number;
  title: string;
  itinerary: Itinerary;
  created_at: string;
};

// ---------- 관리자 화면 (docs/api.md "관리자 주소") ----------

export type AdminUser = {
  id: string;
  email: string | null;
  suspended: boolean;
  created_at: string;
  favorite_count: number;
  trip_count: number;
};

export type AdminUsersParams = CursorParams & { q?: string };

/** Spot 에 숨김 여부와 출처(sample · tourapi · admin)가 더해진 모양. */
export type AdminSpot = Spot & { hidden: boolean; source: string };

export type AdminSpotPage = CursorPage<AdminSpot> & { total: number | null };

export type AdminSpotsParams = CursorParams & { q?: string; hidden?: boolean };

/** POST /admin/spots 본문. 필수는 title · category · area. */
export type SpotCreate = {
  title: string;
  category: string;
  area: string;
  address?: string;
  one_liner?: string;
  overview?: string;
  theme_tags?: string[];
  indoor?: boolean;
  lat?: number;
  lng?: number;
  image_url?: string;
  image_credit?: string;
  image_source_url?: string;
};

/** PATCH /admin/spots/{id} 본문. 보낸 칸만 고칩니다(위치는 고치지 않음). 출처 두 칸은 "" 로 보내면 지워집니다. */
export type SpotPatch = Partial<
  Pick<
    SpotCreate,
    "title" | "category" | "area" | "address" | "one_liner" | "overview" | "theme_tags" | "indoor" | "image_url" | "image_credit" | "image_source_url"
  >
> & { hidden?: boolean };

// ---------- 기업 주제 (docs/api.md "기업 주제") ----------
export type TopicId = "coast" | "global" | "local";

/** 기업이 과제 소개에서 내건 조건: 범위 · 대상 · 형식, 만들 때 지킬 것(rules), 발표에서 보여 줄 것(present). */
export type TopicBrief = {
  scope: string;
  target: string;
  format: string;
  story: string; // 이 샘플이 담은 제주 이야기
  rules: string[];
  present: string[];
  notice: string; // "학습용 결과물" 표시
};

/** 기업이 낸 주제 하나와, 그것을 푼 샘플 기능의 이름. */
export type Topic = {
  id: TopicId;
  company: string;
  field: string;
  question: string;
  title: string;
  summary: string;
  brief: TopicBrief;
};

export type CoastSectionId = "north" | "east" | "south" | "west";
export type CoastSpot = Spot & { kind: string; section: CoastSectionId };
/** 해안 한 바퀴. items 는 북쪽에서 시작해 시계 방향 순서입니다. */
export type CoastTour = {
  sections: { id: CoastSectionId; label: string; count: number }[];
  kinds: string[];
  items: CoastSpot[];
  story: { title: string; intro: string; words: { word: string; meaning: string }[] }; // 해녀의 바다 낱말
  manners: string[]; // 보기만 할 곳 안내
  official: { note: string; links: { label: string; what: string; url: string }[] }; // 운항 · 요금은 공식 안내로
};

export type GuideText = { title: string; body: string };
/** spot 은 DB 에서 같은 이름을 못 찾았으면 null (글만 보여 줍니다). maps_url 도 위치를 모르면 null. */
export type GuidePick = {
  theme: string;
  name: string;
  blurb: string;
  korean: string; // 우리말 이름 — 택시 · 식당에서 보여 주는 용도
  seogwipo: boolean;
  maps_url: string | null;
  spot: Spot | null;
};
/** 번역 앱이 틀리는 제주 음식 한 가지. wrong 은 앱이 내놓는 틀린 이름(없으면 null). */
export type MenuCard = { korean: string; roman: string; wrong: string | null; name: string; what: string };
export type QuizQuestion = { id: string; text: string; options: { theme: string; label: string }[] };
/** 외국인용 소개 한 벌. 모든 글이 lang 으로 되어 있습니다. */
export type GlobalGuide = {
  lang: string;
  langs: { code: string; label: string }[];
  labels: Record<string, string>;
  hero: GuideText;
  reasons: GuideText[];
  tips: GuideText[];
  themes: Record<string, string>;
  picks: GuidePick[];
  menu: MenuCard[];
  links: { label: string; url: string }[];
  quiz: QuizQuestion[];
};

/** icon 은 화면이 고를 그림 이름(amphora · still · citrus …). 모르는 이름이면 기본 그림을 씁니다. */
export type LocalDrink = {
  id: string;
  name: string;
  kind: string;
  icon: string;
  sool_group?: string; // 찾기 메뉴의 갈래(sool_groups 의 id) — 다른 메뉴가 찾기와 잇는 분류 표
  strength: string;
  story: string;
  taste: string;
  pairing: string[];
  profile: DrinkProfile;
  /** 이 분류로 제주에서 빚는 술. strength 는 확인한 도수만(모르면 ""). */
  makers: DrinkMaker[];
};
/** 제주에서 빚는 술 하나(찾기의 술 카드). brewery 는 Brewery 의 name. image · url 은 없으면 "". */
export type DrinkMaker = {
  name: string;
  brewery: string;
  strength: string;
  note: string;
  image: string;
  url: string;
  /** 찾기 메뉴의 분류(sool_groups 의 id). 종류를 확인 못 하면 "etc" */
  type: string;
};
/** 찾기 화면의 분류 하나. icon 은 그림 이름(모르면 기본 그림). */
export type SoolGroup = { id: string; name: string; icon: string; note: string };
/** 취향 찾기에 쓰는 술의 성격. strength 1 가볍게 · 2 적당히 · 3 진하게. */
export type DrinkProfile = { strength: number; flavors: string[]; foods: string[] };
/** 특산품으로 만드는 음식 · 제품, 그리고 그 특산품을 다루는 곳(시장 · 음식점 거리 · 축제 …). */
export type ProductUse = { name: string; note: string };
export type ProductPlace = { name: string; kind: string; town: string; note: string };
/** shops 는 이 특산품을 파는 시장(LocalShop 의 id). regions 는 나는 지역(지도의 지역 이름, 빈 목록이면 제주 전역). */
export type LocalProduct = {
  id: string;
  name: string;
  kind: string;
  area: string;
  months: number[];
  note: string;
  in_season: boolean;
  shops: string[];
  regions: string[];
  uses: ProductUse[];
  places: ProductPlace[];
};
/** 술을 곁들이는 음식점 거리 · 시장. drinks 는 어울리는 술(LocalDrink 의 name), region 은 지도의 지역 이름. */
export type LocalRestaurant = {
  id: string;
  name: string;
  kind: string;
  area: string;
  region: string;
  town: string;
  lat: number;
  lng: number;
  dishes: string[];
  drinks: string[];
  note: string;
};
/** 특산품을 살 수 있는 시장. days 는 "매일" 또는 오일장의 날짜 끝자리("2 · 7일"). */
export type LocalShop = {
  id: string;
  name: string;
  area: string;
  town: string;
  lat: number;
  lng: number;
  days: string;
  kinds: string[];
  note: string;
};
export type Brewery = {
  id: string;
  name: string;
  area: string;
  town: string;
  lat: number;
  lng: number;
  drinks: string[];
  icon: string;
  note: string;
  /** 공개 자료로 모은 방문 정보. 모르는 칸은 ""(또는 빈 목록) — 화면은 빈 칸을 숨깁니다. */
  address: string;
  phone: string;
  url: string;
  products: string[];
  visit: string;
};
/** 주제를 낸 양조장 소개. 과제 소개 영상에 나온 것만 담습니다(도수 · 원료는 없음). shop_url 은 확인 전이면 "". */
export type LocalCompany = {
  name: string;
  where: string;
  name_story: string;
  history: string[];
  lineup: { group: string; items: string[] }[];
  shop_url: string;
  source: string;
  confirm: string;
};
/** aragil 은 이 꽃으로 빚은 탐라아라길 꽃술의 이름(없으면 null). */
export type LocalFlower = { id: string; name: string; months: number[]; story: string; aragil: string | null; in_bloom: boolean };
/** products 는 month 에 제철인 것이 앞에 옵니다. */
export type LocalGuide = {
  month: number;
  notice: string;
  company: LocalCompany;
  flowers: LocalFlower[];
  drinks: LocalDrink[];
  sool_groups: SoolGroup[];
  products: LocalProduct[];
  shops: LocalShop[];
  breweries: Brewery[];
  restaurants: LocalRestaurant[];
  pairing_notice?: string;
  pairings?: LocalPairing[];
  mine_notice?: string;
  colors?: LocalColor[];
  heritage?: LocalHeritage[];
  enjoy?: EnjoyGuide;
};
type Credit = { author: string; license: string };
/** 즐기기 · 오프라인 축제 · 행사. dummy 면 예시, 아니면 source_url 에서 확인한 실제 행사. image 는 웹의 사진 주소. */
export type EnjoyFestival = {
  id: string; name: string; when: string; place: string; region: string; lat: number; lng: number;
  summary: string; programs: string[]; source: string; source_url: string; status: string; image: string; credit: Credit | null; dummy: boolean;
};
/** 즐기기 · 오프라인 — 구매처(kind 가 "구매처") 또는 프로모션을 하는 음식점(술집 · 식당). 지금은 예시. image 가 비면 화면이 "이미지 준비중". */
export type EnjoyPromotion = {
  id: string; name: string; kind: string; region: string; area: string; town: string; lat: number; lng: number;
  offer: string; period: string; hours: string; closed: string; detail: string; drinks: string[]; image: string; credit: Credit | null; dummy: boolean;
};
/** 즐기기 · 온라인 — 제주 술을 사거나 찾아보는 곳. url 이 비면 아직 잇지 않은 예시. */
export type EnjoyOnline = { id: string; name: string; kind: string; url: string; note: string; drinks: string[]; dummy: boolean };
export type EnjoyGuide = { notice: string; festivals: EnjoyFestival[]; promotions: EnjoyPromotion[]; online: EnjoyOnline[] };
/** 나의 제주술 · 색으로 찾기 — 제주의 빛 하나. drinks 는 LocalDrink 의 name(앞이 으뜸), 사진은 /mine/<id>.jpg. 짝은 지금 예시. */
export type LocalColor = {
  id: string;
  no: string;
  name: string;
  en: string;
  hex: string;
  place: string;
  line: string;
  notes: string[];
  drinks: string[];
  food: string[];
  months: number[];
  credit: { author: string; license: string };
};
/** 나의 제주술 · 전통주로 찾기 — 술 이름마다 역사 한 줄. */
export type LocalHeritage = { drink: string; history: string };
/** 짝 맞추기 — 제주 향토 음식과 어울리는 제주 술 한 쌍. drink 는 LocalDrink 의 name, motif 는 음식 그림 이름. 지금은 예시(dummy). */
export type LocalPairing = {
  id: string;
  food: string;
  food_group: string;
  drink: string;
  motif: string;
  months: number[];
  season: string;
  tags: string[];
  reason: string;
  dummy: boolean;
  /** 닭강정 · 초밥 같은 대중 음식 — 무리마다 향토 음식 아래에 따로 보여 줍니다(없으면 향토 음식). */
  popular?: boolean;
  /** 짝의 출처(예: 더술닷컴 「니모메」 어울리는 음식). 비면 지은 예시. */
  source?: string;
};

// ---------- AI 챗봇 ----------
export type ChatTurn = { role: "user" | "assistant"; content: string };

/** 도감 챗봇이 답에 붙이는 링크(도감의 어느 장으로 가는지) */
export type ChatLink = { title: string; href: string };

/** 챗봇이 어느 홈페이지용인지. main: 제주 한 바퀴(관광지) · dogam: 제주 술 도감 */
export type ChatSite = "main" | "dogam";

export type ChatResponse = {
  reply: string;
  /** 답에 이름이 나온 관광지(서버가 DB 에서 찾은 것만) */
  sources: Spot[];
  /** 답에 이름이 나온 도감 항목으로 가는 링크(도감 챗봇만) */
  links?: ChatLink[];
  /** 남은 무료 횟수. 내 AI 키로 물었으면 null */
  free_left: number | null;
};

export type ChatQuota = { free_total: number; free_left: number };
