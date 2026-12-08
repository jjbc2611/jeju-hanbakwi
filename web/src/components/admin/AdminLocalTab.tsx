"use client";

// 이 파일이 하는 일: 관리자 "양조장" · "제주 술" 탭 하나(검색 · 표 · 추가 · 수정 · 삭제). kind 만 다르고 모양은 같습니다.
// 지우기는 되돌릴 수 없어서 브라우저 확인창으로 한 번 더 묻습니다.
import { useState } from "react";
import { SearchBar } from "@/components/SearchBar";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { btnPrimary, btnSmall } from "@/components/ui";
import { useAdminLocal } from "@/hooks/useAdminLocal";
import { KIND_LABEL, summaryOf, type LocalKind, type LocalRow } from "@/lib/localForm";
import { LocalForm } from "./LocalForm";

export function AdminLocalTab({ token, kind }: { token: string; kind: LocalKind }) {
  const label = KIND_LABEL[kind];
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<LocalRow | "new" | null>(null); // 폼: null = 닫힘
  const { list, busyId, actionError, save, remove } = useAdminLocal(token, kind, q);

  function confirmRemove(row: LocalRow) {
    if (window.confirm(`'${row.name}' ${label}을(를) 지울까요? 지우면 되돌릴 수 없어요.`)) void remove(row);
  }

  return (
    <section className="space-y-4" aria-label={label}>
      <SearchBar initial={q} onSearch={setQ} placeholder={`${label} 이름 · 마을 · 술 이름으로 찾기`} label={`${label} 검색`} />
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted">{list.data ? `${q ? "찾은 " : "전체 "}${list.data.total}곳` : ""}</p>
        <button type="button" onClick={() => setEditing("new")} className={btnPrimary}>
          {label} 추가
        </button>
      </div>

      {list.loading ? (
        <Loading />
      ) : list.error ? (
        <ErrorBox message={list.error} onRetry={list.reload} />
      ) : list.data && list.data.items.length === 0 ? (
        <Empty title={`조건에 맞는 ${label}이(가) 없어요`} hint={q ? "검색어를 바꿔 보세요." : undefined} />
      ) : (
        <>
          {actionError && (
            <p role="alert" className="text-sm text-primary">
              {actionError}
            </p>
          )}
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {list.data?.items.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{row.name}</p>
                  <p className="truncate text-xs text-muted">{summaryOf(kind, row) || "—"}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => setEditing(row)} className={btnSmall}>
                    수정
                  </button>
                  <button type="button" disabled={busyId === row.id} onClick={() => confirmRemove(row)} className={btnSmall}>
                    삭제
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {editing !== null && (
        <LocalForm
          key={editing === "new" ? "new" : editing.id} // 다른 줄을 열면 입력값을 새로 채웁니다
          kind={kind}
          row={editing === "new" ? null : editing}
          onSubmit={(values) => save(editing === "new" ? null : editing, values)}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  );
}
