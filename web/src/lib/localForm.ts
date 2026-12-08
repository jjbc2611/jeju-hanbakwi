// 이 파일이 하는 일: 관리자 "양조장 · 제주 술" 폼의 칸 목록과, 폼 입력 ↔ 서버 본문 바꾸기(순수 함수라 화면 없이 테스트합니다).
// 두 종류(양조장 · 술)가 같은 폼 · 표를 쓰도록 칸을 표로 적어 두었습니다. 칸을 더하려면 여기에 한 줄만 더하세요.

export type LocalKind = "breweries" | "drinks";

export type FieldDef = {
  key: string;
  label: string;
  /** area = 제주시 · 서귀포시 고르기, list = 쉼표로 나눈 여러 개, number = 숫자 */
  type: "text" | "textarea" | "number" | "list" | "area";
  required?: boolean;
  max?: number;
  help?: string;
};

export const KIND_LABEL: Record<LocalKind, string> = { breweries: "양조장", drinks: "술" };

const BREWERY_FIELDS: FieldDef[] = [
  { key: "name", label: "이름", type: "text", required: true, max: 40 },
  { key: "area", label: "지역", type: "area", required: true },
  { key: "town", label: "마을", type: "text", max: 40, help: "예: 애월읍 상가리" },
  { key: "lat", label: "위도", type: "number", required: true, help: "제주는 33.1 ~ 33.6 쯤" },
  { key: "lng", label: "경도", type: "number", required: true, help: "제주는 126.1 ~ 126.99 쯤" },
  { key: "drinks", label: "빚는 술", type: "list", help: "쉼표(,)로 나눠 적어요" },
  { key: "products", label: "대표 술", type: "list", help: "쉼표(,)로 나눠 적어요" },
  { key: "note", label: "소개", type: "textarea", max: 300 },
  { key: "address", label: "주소", type: "text", max: 120 },
  { key: "phone", label: "전화", type: "text", max: 30, help: "업체가 공개한 대표 번호만" },
  { key: "url", label: "누리집 · SNS", type: "text", max: 300, help: "https:// 로 시작" },
  { key: "visit", label: "방문 · 체험 안내", type: "textarea", max: 300 },
  { key: "icon", label: "지도 그림 이름", type: "text", max: 20, help: "예: amphora · citrus · wheat" },
];

const DRINK_FIELDS: FieldDef[] = [
  { key: "name", label: "이름", type: "text", required: true, max: 40 },
  { key: "kind", label: "분류", type: "text", required: true, max: 40, help: "예: 맑은 술(약주)" },
  { key: "sool_group", label: "찾기 갈래", type: "text", max: 20, help: "yakju · makgeolli · soju · beer · fruit · flower · etc" },
  { key: "strength", label: "도수", type: "text", max: 60 },
  { key: "taste", label: "맛", type: "text", max: 200 },
  { key: "story", label: "이야기", type: "textarea", max: 500 },
  { key: "pairing", label: "어울리는 안주", type: "list", help: "쉼표(,)로 나눠 적어요" },
  { key: "icon", label: "그림 이름", type: "text", max: 20 },
];

export const FIELDS: Record<LocalKind, FieldDef[]> = { breweries: BREWERY_FIELDS, drinks: DRINK_FIELDS };

export type LocalRow = { id: string; sort: number; name: string; hidden?: boolean } & Record<string, unknown>;

/** GET /admin/breweries · /admin/drinks 의 한 묶음. 보기 필터: "" = 전체, "false" = 보이는 것, "true" = 숨긴 것 */
export type LocalHiddenFilter = "" | "true" | "false";
export type LocalValues = Record<string, string>;

const toText = (value: unknown): string => {
  if (Array.isArray(value)) return value.join(", ");
  return value === undefined || value === null ? "" : String(value);
};

export const emptyValues = (kind: LocalKind): LocalValues =>
  Object.fromEntries(FIELDS[kind].map((field) => [field.key, field.type === "area" ? "제주시" : ""]));

export const rowToValues = (kind: LocalKind, row: LocalRow): LocalValues =>
  Object.fromEntries(FIELDS[kind].map((field) => [field.key, toText(row[field.key])]));

/** 쉼표로 나눈 글 → 목록(빈 칸 · 앞뒤 공백 제거). */
export const splitList = (text: string): string[] =>
  text.split(/[,，、]/).map((item) => item.trim()).filter(Boolean);

function convert(field: FieldDef, text: string): unknown {
  if (field.type === "number") return Number(text);
  if (field.type === "list") return splitList(text);
  return text.trim();
}

/** 보내기 전 점검. 문제가 있으면 한국어 한 줄, 없으면 null. */
export function problemOf(kind: LocalKind, values: LocalValues): string | null {
  for (const field of FIELDS[kind]) {
    const text = (values[field.key] ?? "").trim();
    if (field.required && !text) return `${field.label}을(를) 적어 주세요.`;
    if (field.type === "number" && text && !Number.isFinite(Number(text))) return `${field.label}은(는) 숫자로 적어 주세요.`;
    if (field.max && text.length > field.max) return `${field.label}은(는) ${field.max}자까지 적을 수 있어요.`;
  }
  return null;
}

/** 추가 본문: 비운 칸은 보내지 않아 서버 기본값(빈 글 · 빈 목록)을 씁니다. */
export function createBody(kind: LocalKind, values: LocalValues): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const field of FIELDS[kind]) {
    const text = (values[field.key] ?? "").trim();
    if (text !== "") body[field.key] = convert(field, text);
  }
  return body;
}

/** 수정 본문: 처음 값에서 바뀐 칸만. 비운 글 칸은 "" 로, 비운 목록은 [] 로 보내 지웁니다. */
export function patchBody(kind: LocalKind, original: LocalValues, values: LocalValues): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const field of FIELDS[kind]) {
    const now = (values[field.key] ?? "").trim();
    if (now === (original[field.key] ?? "").trim()) continue;
    body[field.key] = convert(field, now);
  }
  return body;
}

/** 표에 보일 한 줄 요약(이름 아래). */
export function summaryOf(kind: LocalKind, row: LocalRow): string {
  const join = (key: string) => (Array.isArray(row[key]) ? (row[key] as string[]).join(" · ") : "");
  if (kind === "breweries") return [row.area, row.town, join("drinks")].filter(Boolean).join(" · ");
  return [row.kind, join("pairing")].filter(Boolean).join(" · ");
}
