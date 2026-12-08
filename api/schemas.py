"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

import datetime as dt  # 필드 이름 date 와 겹치지 않게 dt 로 부릅니다
from typing import Literal

from pydantic import BaseModel, Field


class Spot(BaseModel):
    id: int
    title: str
    category: str
    area: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    image_url: str | None = None
    image_credit: str | None = None       # 사진 출처 표시 (저작자 · 라이선스)
    image_source_url: str | None = None   # 사진 원본 설명 쪽 주소
    overview: str = ""
    one_liner: str = ""
    theme_tags: list[str] = []
    indoor: bool = False


class NearbySpot(Spot):
    """가까운 곳 한 건. 기준이 된 곳에서의 직선 거리가 붙습니다."""
    distance_km: float


class SpotList(BaseModel):
    """관광지 한 묶음. next_cursor 를 다음 요청의 cursor 로 보내면 이어지는 묶음을 받습니다."""
    items: list[Spot]
    next_cursor: int | None = None   # None 이면 끝
    total: int | None = None         # 조건에 맞는 전체 개수. 첫 묶음에서만 셉니다
    size: int


class Meta(BaseModel):
    themes: list[str]
    areas: list[str]
    categories: list[str]
    place_categories: list[str] = []  # 편의 시설 분류(숙소 · 병원 · 약국 …). 골랐을 때만 목록에 나옵니다
    food_categories: list[str] = []   # 추천 식당 분류(한식 · 해산물 …). 골랐을 때만 목록에 나옵니다


class WeatherDay(BaseModel):
    date: dt.date
    label: str
    icon: Literal["sun", "cloud", "rain", "snow", "fog"]
    temp_min: float | None = None
    temp_max: float | None = None
    rain_prob: int | None = None


class WeatherArea(BaseModel):
    area: str
    days: list[WeatherDay]


class Weather(BaseModel):
    rainy_today: bool
    message: str
    areas: list[WeatherArea]


class PlanRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    days: int = Field(default=2, ge=1, le=3)
    companions: str | None = Field(default=None, max_length=20)
    start_date: dt.date | None = None


class PlanItem(BaseModel):
    time: Literal["오전", "점심", "오후", "저녁"]
    spot_id: int
    title: str
    reason: str = ""


class PlanDay(BaseModel):
    day: int
    date: dt.date | None = None
    weather: str | None = None
    items: list[PlanItem]


class SavedTrip(BaseModel):
    """자동 저장된 일정을 가리키는 값."""

    id: int
    title: str


class PlanResponse(BaseModel):
    mode: Literal["ai", "rule"]
    answer: str
    itinerary: list[PlanDay]
    sources: list[Spot]
    # 사용자가 보낸 자기 AI 키로 일정을 받지 못해 다른 방식으로 대신했을 때만 안내 글이 옵니다.
    notice: str | None = None
    # 로그인한 채로 불렀으면 "내 여행"에 자동 저장하고 그 일정의 번호와 제목을 돌려줍니다. 아니면 None.
    saved_trip: SavedTrip | None = None


class KeyCheck(BaseModel):
    """POST /agent/key-check 응답. 키 값은 담지 않습니다."""

    ok: bool
    message: str


class User(BaseModel):
    id: str
    email: str | None = None


class Me(User):
    """GET /me 응답. 화면이 관리자 메뉴와 이용 정지 안내를 보여 줄지 정하는 데 씁니다."""
    is_admin: bool = False
    suspended: bool = False
    consented: bool = False  # 지금 판의 개인정보 동의를 했는지. false 면 화면이 동의창을 띄웁니다
    consent_version: str = ""  # 지금 동의서의 판(날짜). 동의할 때 이 값을 그대로 돌려보냅니다


class ConsentIn(BaseModel):
    """POST /me/consent 본문. agreed 는 화면에서 고른 항목 이름(collect · age · policy)."""
    version: str
    agreed: list[str]


class FavoriteIn(BaseModel):
    spot_id: int


class TripIn(BaseModel):
    title: str = Field(min_length=1, max_length=60)
    itinerary: list[PlanDay] = Field(min_length=1, max_length=3)


class Trip(BaseModel):
    id: int
    title: str
    itinerary: list[PlanDay]
    created_at: str


class FavoritePage(BaseModel):
    items: list[Spot]
    next_cursor: int | None = None


class TripPage(BaseModel):
    items: list[Trip]
    next_cursor: int | None = None


# ---------------------------------------------------------------- 관리자

class AdminUser(BaseModel):
    id: str
    email: str | None = None
    suspended: bool
    created_at: str
    favorite_count: int
    trip_count: int


class AdminUserPage(BaseModel):
    items: list[AdminUser]
    next_cursor: int | None = None


class AdminUserPatch(BaseModel):
    suspended: bool


class AdminSpot(Spot):
    hidden: bool = False
    source: str = ""


class AdminSpotPage(BaseModel):
    items: list[AdminSpot]
    next_cursor: int | None = None
    total: int | None = None


# 사진 주소: 바깥 사진(https://...) 이거나, 이 서버의 사진 폴더 안 파일(/photos/S001.jpg)만 받습니다.
# 폴더 이름 칸에 점(.)을 못 쓰게 해서 /photos/../ 처럼 폴더 밖으로 나가는 주소를 막습니다.
PHOTO_URL = r"^(https://\S+|/photos/[\w-]+(/[\w-]+)*\.(jpg|jpeg|png|webp))$"


class SpotCreate(BaseModel):
    title: str = Field(min_length=1, max_length=60)
    category: str
    area: str
    address: str = Field(default="", max_length=120)
    one_liner: str = Field(default="", max_length=120)
    overview: str = Field(default="", max_length=2000)
    theme_tags: list[str] = Field(default=[], max_length=5)
    indoor: bool = False
    lat: float | None = Field(default=None, ge=32.5, le=34.5)    # 제주 근처만
    lng: float | None = Field(default=None, ge=125.5, le=127.5)
    image_url: str | None = Field(default=None, max_length=300, pattern=PHOTO_URL)
    image_credit: str | None = Field(default=None, max_length=200)     # 저작자 · 라이선스
    image_source_url: str | None = Field(default=None, max_length=300, pattern=r"^https://")


class SpotPatch(BaseModel):
    """보낸 칸만 고칩니다. 숨김(hidden)도 여기로 바꿉니다."""
    title: str | None = Field(default=None, min_length=1, max_length=60)
    category: str | None = None
    area: str | None = None
    address: str | None = Field(default=None, max_length=120)
    one_liner: str | None = Field(default=None, max_length=120)
    overview: str | None = Field(default=None, max_length=2000)
    theme_tags: list[str] | None = Field(default=None, max_length=5)
    indoor: bool | None = None
    hidden: bool | None = None
    # 사진도 바꿀 수 있습니다. 여러 곳이 같은 사진을 쓰고 있을 때 한 곳씩 다른 사진으로 고치는 용도입니다.
    image_url: str | None = Field(default=None, max_length=300, pattern=PHOTO_URL)
    # 출처 두 칸은 빈 글자("")로 보내면 지워집니다. 사진을 바꿀 때 옛 사진의 출처가 남지 않게 하려는 것입니다.
    image_credit: str | None = Field(default=None, max_length=200)
    image_source_url: str | None = Field(default=None, max_length=300, pattern=r"^(https://\S+)?$")


class UsageSummary(BaseModel):
    """AI 사용량을 더한 값. server_tokens_total 은 서버 키로 쓴 토큰(서비스가 내는 몫)입니다."""

    requests: int
    ai_requests: int
    rule_requests: int
    user_key_requests: int
    server_key_requests: int
    tokens_in: int
    tokens_out: int
    tokens_total: int
    server_tokens_total: int


class UsageDay(UsageSummary):
    date: str


class UsageUser(UsageSummary):
    user_id: str | None = None   # 로그인하지 않은 요청은 None 한 줄로 묶임
    email: str | None = None


class UsageReport(BaseModel):
    days: int
    total: UsageSummary
    today: UsageSummary
    by_day: list[UsageDay]
    by_user: list[UsageUser] | None = None   # 관리자 주소에만 있음
    truncated: bool = False


class Status(BaseModel):
    """운영 확인용 응답. 키 값은 담지 않고 "있다/없다"만 담습니다."""

    database: Literal["ok", "error"]
    spots: int | None = None
    ai: Literal["ai", "rule"]
    login: Literal["on", "off"]
    photos: int


# ---------- 기업 주제 (routers/topics.py) ----------
class TopicBrief(BaseModel):
    """기업이 과제 소개에서 내건 조건. 화면은 주제 화면 맨 위에 접어 두고 보여 줍니다."""
    scope: str            # 범위
    target: str           # 대상
    format: str           # 형식
    story: str            # 이 샘플이 담은 제주 이야기
    rules: list[str]      # 만들 때 지킬 것
    present: list[str]    # 발표에서 보여 줄 것(심사에서 보는 것)
    notice: str           # "학습용 결과물" 표시


class Topic(BaseModel):
    """기업이 낸 주제 하나와, 그것을 푼 샘플 기능의 이름."""
    id: Literal["coast", "global", "local"]
    company: str
    field: str
    question: str
    title: str
    summary: str
    brief: TopicBrief


class CoastSpot(Spot):
    kind: Literal["포구 · 항", "해변", "해안 명소"]
    section: Literal["north", "east", "south", "west"]


class CoastSection(BaseModel):
    id: Literal["north", "east", "south", "west"]
    label: str
    count: int


class CoastWord(BaseModel):
    word: str
    meaning: str


class CoastStory(BaseModel):
    """해안 화면이 담은 제주 이야기 — 해녀의 바다 낱말."""
    title: str
    intro: str
    words: list[CoastWord]


class OfficialLink(BaseModel):
    label: str
    what: str     # 그 사이트에서 확인할 것
    url: str


class CoastOfficial(BaseModel):
    """운항 시간 · 요금 · 개방 여부는 적지 않고 공식 안내로 보냅니다."""
    note: str
    links: list[OfficialLink]


class CoastTour(BaseModel):
    """해안 한 바퀴. items 는 북쪽에서 시작해 시계 방향 순서입니다."""
    sections: list[CoastSection]
    kinds: list[str]
    items: list[CoastSpot]
    story: CoastStory
    manners: list[str]        # 보기만 할 곳 안내
    official: CoastOfficial


class GuideText(BaseModel):
    title: str
    body: str


class GuideLang(BaseModel):
    code: str
    label: str


class GuidePick(BaseModel):
    theme: str
    name: str
    blurb: str
    korean: str                # 우리말 이름 — 택시 · 식당에서 보여 줄 수 있게
    seogwipo: bool             # 서귀포시에 있는 곳인지
    maps_url: str | None = None   # 구글 지도에서 여는 주소. 위치를 모르면 None
    spot: Spot | None = None   # DB 에서 같은 이름을 못 찾았으면 None (글만 보여 줍니다)


class MenuCard(BaseModel):
    """번역 앱이 틀리는 제주 음식 한 가지."""
    korean: str
    roman: str
    wrong: str | None = None   # 번역 앱이 내놓는 틀린 이름. 없으면 None
    name: str                  # 그 말로 된 알맞은 이름
    what: str                  # 무엇인지 한두 문장


class GuideLink(BaseModel):
    label: str
    url: str


class QuizOption(BaseModel):
    theme: str
    label: str


class QuizQuestion(BaseModel):
    id: str
    text: str
    options: list[QuizOption]


class GlobalGuide(BaseModel):
    """외국인용 소개 한 벌. 모든 글이 lang 으로 되어 있습니다."""
    lang: str
    langs: list[GuideLang]
    labels: dict[str, str]    # 화면의 제목 · 단추 글자
    hero: GuideText
    reasons: list[GuideText]
    tips: list[GuideText]
    themes: dict[str, str]    # 우리말 테마 → 그 말로 된 이름
    picks: list[GuidePick]
    menu: list[MenuCard]
    links: list[GuideLink]    # 공식 사이트 — 바뀌는 정보는 여기서 확인
    quiz: list[QuizQuestion]


class DrinkProfile(BaseModel):
    """취향 찾기에 쓰는 술의 성격. 화면이 사용자의 답과 견주어 술을 골라 줍니다."""
    strength: int = 2                  # 1 가볍게 · 2 적당히 · 3 진하게
    flavors: list[str] = []            # 달콤 · 새콤 · 깔끔 · 구수
    foods: list[str] = []              # 고기 · 해산물 · 가벼운 안주


class DrinkMaker(BaseModel):
    """제주에서 빚는 술 하나(찾기 화면의 카드). 모르는 칸은 빈 글입니다."""
    name: str
    brewery: str        # breweries 의 name
    strength: str = ""  # 확인한 도수만
    note: str = ""      # 짧은 소개(우리 말로 줄여 씀)
    image: str = ""     # 사진 경로. 없으면 화면이 "이미지 준비 중" 그림을 씁니다
    url: str = ""       # 상세 페이지(더술닷컴 등). 없으면 화면이 양조장 누리집 · 검색으로 잇습니다
    type: str = ""      # 찾기 메뉴의 분류(sool_groups 의 id). 종류를 확인 못 하면 etc


class SoolGroup(BaseModel):
    """찾기 화면의 분류 하나."""
    id: str
    name: str
    icon: str       # 화면이 고를 그림 이름. 모르는 이름이면 화면이 기본 그림을 씁니다
    note: str = ""


class LocalDrink(BaseModel):
    id: str
    name: str
    kind: str
    icon: str       # 화면이 고를 그림 이름. 모르는 이름이면 화면이 기본 그림을 씁니다
    sool_group: str = ""  # 찾기 메뉴의 갈래(sool_groups 의 id) — 다른 메뉴가 이 술을 찾기와 잇는 분류 표
    strength: str
    story: str
    taste: str
    pairing: list[str]
    profile: DrinkProfile = DrinkProfile()
    makers: list["DrinkMaker"] = []   # 이 분류로 제주에서 빚는 술(찾기 카드의 "제주에서 빚는 술")


class ProductUse(BaseModel):
    name: str
    note: str


class ProductPlace(BaseModel):
    name: str
    kind: str       # 시장 · 음식점 거리 · 가게 · 축제 · 체험 · 구경
    town: str
    note: str


class LocalProduct(BaseModel):
    id: str
    name: str
    kind: str
    area: str
    months: list[int]
    note: str
    in_season: bool
    shops: list[str]    # 이 특산품을 파는 시장(LocalShop 의 id)
    regions: list[str] = []            # 나는 지역(지도의 지역 이름). 빈 목록이면 제주 전역
    uses: list[ProductUse] = []      # 이 특산품으로 만드는 음식 · 제품
    places: list[ProductPlace] = []  # 이 특산품을 다루는 곳(시장 · 음식점 거리 · 축제 …)


class LocalRestaurant(BaseModel):
    """술을 곁들이는 음식점. 가게 하나가 아니라 음식점 거리 · 시장 단위입니다. 위치는 대략 값입니다."""
    id: str
    name: str
    kind: str
    area: str       # 제주시 · 서귀포시
    region: str     # 지도의 지역 이름
    town: str
    lat: float
    lng: float
    dishes: list[str]
    drinks: list[str]   # 어울리는 술(LocalDrink 의 name)
    note: str


class Brewery(BaseModel):
    id: str
    name: str
    area: str
    town: str
    lat: float
    lng: float
    drinks: list[str]
    icon: str       # 양조장의 특징을 보여 줄 그림 이름(지도 위 표시)
    note: str
    # 공개 자료로 모은 방문 정보. 모르는 칸은 빈 글(화면은 빈 칸을 숨기고 "가기 전에 확인" 안내를 보여 줍니다)
    address: str = ""
    phone: str = ""
    url: str = ""
    products: list[str] = []    # 대표 술 이름
    visit: str = ""             # 방문 · 체험 안내(확인된 것만)


class LocalShop(BaseModel):
    """특산품을 살 수 있는 시장. 위치는 마을 수준의 대략 값입니다."""
    id: str
    name: str
    area: str
    town: str
    lat: float
    lng: float
    days: str           # 여는 날 — "매일" 또는 오일장의 날짜 끝자리("2 · 7일")
    kinds: list[str]    # 주로 파는 특산품 종류
    note: str


class LocalLineup(BaseModel):
    group: str
    items: list[str]


class LocalCompany(BaseModel):
    """주제를 낸 양조장 소개. 과제 소개 영상에 나온 것만 담습니다."""
    name: str
    where: str
    name_story: str
    history: list[str]
    lineup: list[LocalLineup]
    shop_url: str = ""   # 회사가 알려 준 공식 구매처. 확인 전이면 빈 글자
    source: str
    confirm: str    # 여기 적지 않은 것(도수 · 원료 · 판매처)은 회사에 확인하라는 안내


class LocalFlower(BaseModel):
    id: str
    name: str
    months: list[int]
    story: str
    aragil: str | None = None   # 이 꽃으로 빚은 탐라아라길 꽃술의 이름
    in_bloom: bool


class LocalPairing(BaseModel):
    """짝 맞추기 — 제주 향토 음식과 어울리는 제주 술 한 쌍. 조합을 담은 공공데이터가 없어 지금은 예시(dummy)입니다."""
    id: str
    food: str
    food_group: str     # 해산물 · 고기 · 가벼운 안주 — 취향 찾기(profile.foods)와 같은 말
    drink: str          # 어울리는 술(LocalDrink 의 name)
    motif: str          # 화면이 그릴 음식 그림의 이름. 모르는 이름이면 기본 그림
    months: list[int]
    season: str
    tags: list[str]     # 맛 꼬리표
    reason: str
    dummy: bool = False
    popular: bool = False  # 닭강정 · 초밥 같은 대중 음식 — 화면이 향토 음식과 나눠 아래에 보여 줍니다
    source: str = ""       # 짝의 출처(예: 더술닷컴 「니모메」 어울리는 음식). 비면 지은 예시(dummy)


class LocalColorCredit(BaseModel):
    author: str
    license: str


class LocalColor(BaseModel):
    """나의 제주술 · 색으로 찾기 — 제주의 계절과 자연의 빛 하나와 어울리는 술 · 음식. 짝은 지금 예시입니다."""
    id: str             # 사진 파일 이름과 같음(web/public/mine/<id>.jpg)
    no: str
    name: str
    en: str
    hex: str
    place: str
    line: str
    notes: list[str]
    drinks: list[str]   # 어울리는 술(LocalDrink 의 name) — 앞이 으뜸
    food: list[str]
    months: list[int]   # 이 빛이 제철인 달
    credit: LocalColorCredit


class LocalHeritage(BaseModel):
    """나의 제주술 · 전통주로 찾기 — 술 이름(LocalDrink 의 name)마다 역사 한 줄."""
    drink: str
    history: str


class EnjoyFestival(BaseModel):
    """즐기기 · 오프라인 — 제주 술을 맛볼 수 있는 축제 · 행사. dummy 면 예시, 아니면 source_url 에서 확인한 실제 행사."""
    id: str
    name: str
    when: str
    place: str
    region: str          # 그림 지도의 지역 이름
    lat: float
    lng: float
    summary: str
    programs: list[str]
    source: str = ""
    source_url: str = ""
    status: str = ""     # 지난 행사 · 예시 …
    image: str = ""      # 웹의 사진 주소(/enjoy/….jpg)
    credit: LocalColorCredit | None = None
    dummy: bool = False


class EnjoyPromotion(BaseModel):
    """즐기기 · 오프라인 — 제주 전통주 구매처(kind 가 \"구매처\") · 프로모션을 하는 음식점(술집 · 식당). 지금은 모두 예시."""
    id: str
    name: str
    kind: str
    region: str
    area: str  # 제주시 · 서귀포시 — 음식점처럼 시 별로 묶어 보여 주려고
    town: str
    lat: float
    lng: float
    offer: str
    period: str
    hours: str = ""  # 영업 시간 — 자세히 칸에서만 보임
    closed: str = ""  # 쉬는 날
    detail: str = ""  # 자세히 칸의 설명 문단
    drinks: list[str]
    image: str = ""  # 비면 화면이 "이미지 준비중"을 보임
    credit: LocalColorCredit | None = None
    dummy: bool = False


class EnjoyOnline(BaseModel):
    """즐기기 · 온라인 — 제주 술을 사거나 찾아보는 사이트. url 이 비면 아직 잇지 않은 예시."""
    id: str
    name: str
    kind: str
    url: str = ""
    note: str
    drinks: list[str] = []
    dummy: bool = False


class EnjoyGuide(BaseModel):
    notice: str = ""
    festivals: list[EnjoyFestival] = []
    promotions: list[EnjoyPromotion] = []
    online: list[EnjoyOnline] = []


class LocalGuide(BaseModel):
    month: int
    notice: str
    company: LocalCompany
    flowers: list[LocalFlower]
    drinks: list[LocalDrink]
    sool_groups: list[SoolGroup] = []
    products: list[LocalProduct]   # 제철인 것이 앞에 옵니다
    shops: list[LocalShop]
    breweries: list[Brewery]
    restaurants: list[LocalRestaurant] = []
    pairing_notice: str = ""
    pairings: list[LocalPairing] = []
    mine_notice: str = ""
    colors: list[LocalColor] = []
    heritage: list[LocalHeritage] = []
    enjoy: EnjoyGuide = EnjoyGuide()


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=500)


class ChatRequest(BaseModel):
    # 앞선 대화 + 새 질문. 길이를 막아 한 번에 비싼 요청을 보내지 못하게 합니다.
    messages: list[ChatMessage] = Field(min_length=1, max_length=10)
    # 어느 홈페이지의 챗봇인지. main: 제주 한 바퀴(관광지 안내) · dogam: 제주 술 도감(도감 안내)
    site: Literal["main", "dogam"] = "main"


class ChatLink(BaseModel):
    """도감 챗봇이 답에 붙이는 링크. 도감의 어느 장으로 가는지(href 는 /dogam/… 경로)."""
    title: str
    href: str


class ChatResponse(BaseModel):
    reply: str
    sources: list[Spot] = []
    links: list[ChatLink] = []
    free_left: int | None = None   # 남은 무료 횟수. 내 키로 물었으면 None


class ChatQuota(BaseModel):
    free_total: int
    free_left: int


# ---------------------------------------------------------------- 관리자: 양조장 · 제주 술 (도감 표)

AREA2 = r"^(제주시|서귀포시)$"
OPT_URL = r"^(https?://.*)?$"


class AdminBrewery(Brewery):
    sort: int = 0           # 화면에 보일 차례(작은 수가 앞). 이 값이 목록의 커서입니다
    hidden: bool = False    # 숨김: 사용자 화면에서만 빠지고 관리자 목록에는 남습니다


class BreweryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    area: str = Field(pattern=AREA2)
    town: str = Field(default="", max_length=40)
    lat: float = Field(ge=32.5, le=34.5)    # 제주 근처만
    lng: float = Field(ge=125.5, le=127.5)
    drinks: list[str] = Field(default=[], max_length=20)
    icon: str = Field(default="", max_length=20)
    note: str = Field(default="", max_length=300)
    address: str = Field(default="", max_length=120)
    phone: str = Field(default="", max_length=30)
    url: str = Field(default="", max_length=300, pattern=OPT_URL)
    products: list[str] = Field(default=[], max_length=20)
    visit: str = Field(default="", max_length=300)


class BreweryPatch(BaseModel):
    """보낸 칸만 고칩니다."""
    name: str | None = Field(default=None, min_length=1, max_length=40)
    area: str | None = Field(default=None, pattern=AREA2)
    town: str | None = Field(default=None, max_length=40)
    lat: float | None = Field(default=None, ge=32.5, le=34.5)
    lng: float | None = Field(default=None, ge=125.5, le=127.5)
    drinks: list[str] | None = Field(default=None, max_length=20)
    icon: str | None = Field(default=None, max_length=20)
    note: str | None = Field(default=None, max_length=300)
    address: str | None = Field(default=None, max_length=120)
    phone: str | None = Field(default=None, max_length=30)
    url: str | None = Field(default=None, max_length=300, pattern=OPT_URL)
    products: list[str] | None = Field(default=None, max_length=20)
    visit: str | None = Field(default=None, max_length=300)
    hidden: bool | None = None


class AdminBreweryPage(BaseModel):
    items: list[AdminBrewery]
    next_cursor: int | None = None
    total: int


class AdminDrink(LocalDrink):
    sort: int = 0
    hidden: bool = False


class DrinkCreate(BaseModel):
    """술의 기본 칸. 취향 프로필(profile)과 만드는 곳 카드(makers)는 파일 자료로 관리하므로 여기서 고치지 않습니다."""
    name: str = Field(min_length=1, max_length=40)
    kind: str = Field(min_length=1, max_length=40)
    icon: str = Field(default="", max_length=20)
    sool_group: str = Field(default="", max_length=20)
    strength: str = Field(default="", max_length=60)
    story: str = Field(default="", max_length=500)
    taste: str = Field(default="", max_length=200)
    pairing: list[str] = Field(default=[], max_length=20)


class DrinkPatch(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=40)
    kind: str | None = Field(default=None, min_length=1, max_length=40)
    icon: str | None = Field(default=None, max_length=20)
    sool_group: str | None = Field(default=None, max_length=20)
    strength: str | None = Field(default=None, max_length=60)
    story: str | None = Field(default=None, max_length=500)
    taste: str | None = Field(default=None, max_length=200)
    pairing: list[str] | None = Field(default=None, max_length=20)
    hidden: bool | None = None


class AdminDrinkPage(BaseModel):
    items: list[AdminDrink]
    next_cursor: int | None = None
    total: int
