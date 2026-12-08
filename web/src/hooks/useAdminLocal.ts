"use client";

// 이 파일이 하는 일: 관리자 "양조장 · 제주 술" 탭의 데이터(검색 · 보기 필터 · 더 보기 · 숨김 · 추가 · 수정)를 맡는 훅.
// 나눠 받기는 다른 목록과 같은 useCursorList 를 씁니다. 지우지 않고 숨기므로 언제든 되돌릴 수 있습니다.
import { useCallback, useState } from "react";
import { createAdminLocal, errorMessage, getAdminLocal, updateAdminLocal } from "@/lib/api";
import { buildQuery } from "@/lib/format";
import {
  createBody,
  patchBody,
  rowToValues,
  type LocalHiddenFilter,
  type LocalKind,
  type LocalRow,
  type LocalValues,
} from "@/lib/localForm";
import { useCursorList } from "./useCursorList";

const PAGE_SIZE = 20;

export function useAdminLocal(token: string, kind: LocalKind, q: string, hidden: LocalHiddenFilter) {
  const fetchPage = useCallback(
    (cursor: number | null) =>
      getAdminLocal(token, kind, {
        q: q || undefined,
        hidden: hidden === "" ? undefined : hidden === "true",
        cursor,
        size: PAGE_SIZE,
      }),
    [token, kind, q, hidden],
  );
  const { list, hasMore, moreBusy, loadMore, reload, replace } = useCursorList(buildQuery({ kind, q, hidden }), fetchPage);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  /** 숨기기 / 다시 보이기. 그 줄만 응답으로 바꿉니다(필터에서 빠져도 줄이 바로 사라지지 않아 잘못 눌러도 되돌릴 수 있음). */
  async function setHidden(row: LocalRow, nextHidden: boolean) {
    setBusyId(row.id);
    setActionError(null);
    try {
      replace(await updateAdminLocal(token, kind, row.id, { hidden: nextHidden }));
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  /** 추가(original 이 null) 또는 수정. 실패하면 오류를 던져 폼이 서버의 detail 을 보여 줍니다. */
  async function save(original: LocalRow | null, values: LocalValues) {
    if (original === null) {
      await createAdminLocal(token, kind, createBody(kind, values));
      reload(); // 새 줄은 맨 뒤(차례 끝)에 붙으므로 처음부터 다시 받아 자리를 맞춥니다
    } else {
      replace(await updateAdminLocal(token, kind, original.id, patchBody(kind, rowToValues(kind, original), values)));
    }
  }

  return { list, hasMore, moreBusy, loadMore, reload, busyId, actionError, setHidden, save };
}
