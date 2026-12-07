// 취향 찾기 — 세 가지 물음에 답하면 도감의 술 가운데 잘 맞는 차례로 골라 줍니다. 화면 없이 테스트할 수 있게 순수 함수로 뺐습니다.
// 술의 성격(profile)은 서버가 주고(GET /topics/local 의 drinks[].profile), 견주는 계산만 여기서 합니다.
import type { LocalDrink } from "./types";

/** "선택 안 함" — 답은 했지만 그 물음은 따지지 않습니다(null 은 아직 안 고름). */
export const SKIP = "skip";

export type MatchAnswers = { strength: number | typeof SKIP | null; flavor: string | null; food: string | null };

export const EMPTY_ANSWERS: MatchAnswers = { strength: null, flavor: null, food: null };

/** 물음과 고를 거리. value 는 서버의 profile 값과 같은 말입니다(food 의 "" 는 "술만 즐겨요"). 물음마다 맨 끝은 "선택 안 함"(SKIP). */
const SKIP_OPTION = { value: SKIP, label: "선택 안 함", hint: "상관없어요" } as const;

export const QUESTIONS = [
  {
    key: "strength",
    title: "얼마나 진하게 마시고 싶나요?",
    options: [
      { value: 1, label: "가볍게", hint: "맥주 · 막걸리처럼 순하게" },
      { value: 2, label: "적당히", hint: "와인 · 약주 정도로" },
      { value: 3, label: "진하게", hint: "증류주처럼 한 모금 깊게" },
      SKIP_OPTION,
    ],
  },
  {
    key: "flavor",
    title: "어떤 맛이 끌리나요?",
    options: [
      { value: "달콤", label: "달콤하게", hint: "은은한 단맛" },
      { value: "새콤", label: "새콤 · 과일 향", hint: "감귤처럼 산뜻하게" },
      { value: "깔끔", label: "깔끔하게", hint: "뒤가 짧고 개운하게" },
      { value: "구수", label: "구수하게", hint: "곡물 향이 진하게" },
      SKIP_OPTION,
    ],
  },
  {
    key: "food",
    title: "무엇과 함께하나요?",
    options: [
      { value: "고기", label: "고기", hint: "흑돼지 · 돔베고기" },
      { value: "해산물", label: "해산물", hint: "회 · 물회 · 생선구이" },
      { value: "가벼운 안주", label: "가벼운 안주", hint: "떡 · 전 · 과일" },
      { value: "", label: "술만 즐겨요", hint: "한 잔 그대로" },
      SKIP_OPTION,
    ],
  },
] as const;

export type MatchResult = { drink: LocalDrink; score: number; percent: number; reasons: string[] };

// 점수표: 도수가 꼭 맞으면 4점(한 칸 어긋나면 1.5점), 맛이 맞으면 3점, 음식이 맞으면 3점. 가장 높은 점수는 10점입니다.
const STRENGTH_WORDS = ["", "가볍게", "적당히", "진하게"];

/** 세 물음에 모두 답했는지("선택 안 함"도 답입니다). */
export function isComplete(answers: MatchAnswers): boolean {
  return answers.strength !== null && answers.flavor !== null && answers.food !== null;
}

/** 술 하나와 답을 견준 점수 · 맞춤 정도(%) · 맞는 까닭. */
export function scoreDrink(drink: LocalDrink, answers: MatchAnswers): MatchResult {
  const p = drink.profile;
  const reasons: string[] = [];
  let score = 0;
  let max = 0;
  // "선택 안 함"(SKIP)은 그 물음을 점수에도 셈에도 넣지 않습니다
  if (typeof answers.strength === "number") {
    max += 4;
    const gap = Math.abs(p.strength - answers.strength);
    if (gap === 0) {
      score += 4;
      reasons.push(`${STRENGTH_WORDS[answers.strength]} 마시기 좋은 도수`);
    } else if (gap === 1) {
      score += 1.5;
    }
  }
  if (answers.flavor !== null && answers.flavor !== SKIP) {
    max += 3;
    if (p.flavors.includes(answers.flavor)) {
      score += 3;
      reasons.push(`${answers.flavor}한 맛`);
    }
  }
  // "술만 즐겨요"("")는 음식을 따지지 않으므로 점수에도 셈에도 넣지 않습니다
  if (answers.food && answers.food !== SKIP) {
    max += 3;
    if (p.foods.includes(answers.food)) {
      score += 3;
      reasons.push(`${answers.food}와 잘 어울림`);
    }
  }
  const percent = max === 0 ? 0 : Math.round((score / max) * 100);
  return { drink, score, percent, reasons };
}

/** 따질 조건이 하나라도 있는지. 모두 "선택 안 함"(또는 술만 즐겨요)이면 맞춤 정도를 보이지 않습니다. */
export function hasCriteria(answers: MatchAnswers): boolean {
  return typeof answers.strength === "number" || (answers.flavor !== null && answers.flavor !== SKIP) || (!!answers.food && answers.food !== SKIP);
}

/** 잘 맞는 차례로. 점수가 같으면 도감에 적힌 차례 그대로입니다. */
export function matchDrinks(drinks: LocalDrink[], answers: MatchAnswers): MatchResult[] {
  return drinks
    // 맛이 아직 정해지지 않은 분류(꽃술 · 기타)는 견줄 수 없어 뺍니다
    .filter((drink) => drink.profile.flavors.length > 0)
    .map((drink, index) => ({ result: scoreDrink(drink, answers), index }))
    .sort((a, b) => b.result.score - a.result.score || a.index - b.index)
    .map(({ result }) => result);
}
