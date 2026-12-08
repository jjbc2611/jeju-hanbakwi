"use client";

// 이 파일이 하는 일: 관리자 "양조장 · 제주 술" 탭의 데이터(검색 · 추가 · 수정 · 삭제)를 맡는 훅.
// 목록이 작아(스무 줄 안팎) 한 번에 다 받고, 저장 · 삭제 뒤에는 서버에서 다시 받아 순서(sort)까지 맞춥니다.
import { useCallback, useState } from "react";
import { createAdminLocal, deleteAdminLocal, errorMessage, getAdminLocal, updateAdminLocal } from "@/lib/api";
import { createBody, patchBody, rowToValues, type LocalKind, type LocalRow, type LocalValues } from "@/lib/localForm";
import { useAsync } from "./useAsync";

export function useAdminLocal(token: string, kind: LocalKind, q: string) {
  const load = useCallback(() => getAdminLocal(token, kind, q || undefined), [token, kind, q]);
  const list = useAsync(load);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  /** 추가(original 이 null) 또는 수정. 실패하면 오류를 던져 폼이 서버의 detail 을 보여 줍니다. */
  async function save(original: LocalRow | null, values: LocalValues) {
    if (original === null) await createAdminLocal(token, kind, createBody(kind, values));
    else await updateAdminLocal(token, kind, original.id, patchBody(kind, rowToValues(kind, original), values));
    list.reload();
  }

  async function remove(row: LocalRow) {
    setBusyId(row.id);
    setActionError(null);
    try {
      await deleteAdminLocal(token, kind, row.id);
      list.reload();
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  return { list, busyId, actionError, save, remove };
}
