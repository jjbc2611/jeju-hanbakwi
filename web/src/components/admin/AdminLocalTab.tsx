"use client";

// 이 파일이 하는 일: 관리자 "양조장" · "제주 술" 탭 하나(검색 · 보기 필터 · 목록 · 더 보기 · 추가 · 수정 · 숨김). kind 만 다르고 모양은 같습니다.
// 지우지 않고 숨깁니다. 숨긴 것은 사용자 화면에서만 빠지고, "다시 보이기"로 되돌릴 수 있습니다.
import { useState } from "react";
import { MoreButton } from "@/components/MoreButton";
import { SearchBar } from "@/components/SearchBar";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { btnPrimary, btnSmall, chip } from "@/components/ui";
import { useAdminLocal } from "@/hooks/useAdminLocal";
import { KIND_LABEL, summaryOf, type LocalHiddenFilter, type LocalKind, type LocalRow } from "@/lib/localForm";
import { LocalForm } from "./LocalForm";
import { StatusBadge } from "./StatusBadge";

const HIDDEN_OPTIONS: { label: string; value: LocalHiddenFilter }[] = [
  { label: "전체", value: "" },
  { label: "보이는 것", value: "false" },
  { label: "숨긴 것", value: "true" },
];

export function AdminLocalTab({ token, kind }: { token: string; kind: LocalKind }) {
  const label = KIND_LABEL[kind];
  const [q, setQ] = useState("");
  const [hidden, setHidden] = useState<LocalHiddenFilter>("");
  const [editing, setEditing] = useState<LocalRow | "new" | null>(null); // 폼: null = 닫힘
  const data = useAdminLocal(token, kind, q, hidden);
  const list = data.list;

  return (
    <section className="space-y-4" aria-label={label}>
      <SearchBar initial={q} onSearch={setQ} placeholder={`${label} 이름 · 마을 · 술 이름으로 찾기`} label={`${label} 검색`} />
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-2" role="group" aria-label="보기">
          {HIDDEN_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={hidden === option.value}
              onClick={() => setHidden(option.value)}
              className={chip(hidden === option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setEditing("new")} className={`${btnPrimary} ml-auto`}>
          {label} 추가
        </button>
      </div>

      {list === null ? (
        <Loading />
      ) : list.error && list.items.length === 0 ? (
        <ErrorBox message={list.error} onRetry={data.reload} />
      ) : list.items.length === 0 ? (
        <Empty title={`조건에 맞는 ${label}이(가) 없어요`} hint="검색어나 보기 필터를 바꿔 보세요." />
      ) : (
        <>
          {list.total !== null && (
            <p className="text-sm text-muted">
              {q || hidden ? "찾은 " : "전체 "}
              {list.total}개 · {list.items.length}개를 보여 드려요
            </p>
          )}
          {data.actionError && (
            <p role="alert" className="text-sm text-primary">
              {data.actionError}
            </p>
          )}
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {list.items.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-medium">
                    <span className="truncate">{row.name}</span>
                    <StatusBadge warn={!!row.hidden}>{row.hidden ? "숨김" : "보임"}</StatusBadge>
                  </p>
                  <p className="truncate text-xs text-muted">{summaryOf(kind, row) || "—"}</p>
                </div>
                {/* 폰에서는 버튼 둘을 위아래로 쌓아 폭을 아낍니다 */}
                <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:gap-2">
                  <button type="button" onClick={() => setEditing(row)} className={btnSmall}>
                    수정
                  </button>
                  <button type="button" disabled={data.busyId === row.id} onClick={() => data.setHidden(row, !row.hidden)} className={btnSmall}>
                    {row.hidden ? "다시 보이기" : "숨김"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {list.error && <ErrorBox message={list.error} />}
          <MoreButton hasMore={data.hasMore} busy={data.moreBusy} onMore={data.loadMore} />
        </>
      )}

      {editing !== null && (
        <LocalForm
          key={editing === "new" ? "new" : editing.id} // 다른 줄을 열면 입력값을 새로 채웁니다
          kind={kind}
          row={editing === "new" ? null : editing}
          onSubmit={(values) => data.save(editing === "new" ? null : editing, values)}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  );
}
