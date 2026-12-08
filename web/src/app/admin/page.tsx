"use client";

// 이 파일이 하는 일: 제주 술 도감(/dogam) 관리자 화면 조립. 로그인 · 관리자 여부를 확인한 뒤
// 도감 내용 여섯 탭(양조장 · 제주 술 · 꽃 · 특산품 · 시장 · 음식점)과 운영 두 탭(이용자 · 챗봇 사용량)을 보여 줍니다.
// 화면에서 막는 것은 안내일 뿐이고, 진짜로 막는 일은 서버가 합니다(관리자가 아니면 /admin 주소가 403).
// 데이터는 hooks/useAdminLocal.ts · useAdminUsers.ts, 목록과 폼은 components/admin/ 에 있습니다.
import { useState } from "react";
import Link from "next/link";
import { ExternalLink, ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { LoginPanel } from "@/components/LoginPanel";
import { MoreButton } from "@/components/MoreButton";
import { SearchBar } from "@/components/SearchBar";
import { UsageView } from "@/components/UsageView";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { AdminLocalTab } from "@/components/admin/AdminLocalTab";
import { AdminUserTable } from "@/components/admin/AdminUserTable";
import { chip } from "@/components/ui";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { KINDS, KIND_LABEL, type LocalKind } from "@/lib/localForm";

type Tab = LocalKind | "users" | "usage";

export default function AdminPage() {
  const { loading, token, me, meLoading, meError, reloadMe } = useAuth();

  if (loading || meLoading) return <Loading />;

  if (!token) {
    return (
      <Notice title="도감 관리자" text="관리자 화면을 보려면 먼저 로그인해 주세요.">
        <LoginPanel next="/admin" />
      </Notice>
    );
  }
  // 로그인은 했는데 /me 를 못 받았으면(서버가 꺼짐 등) 관리자인지 알 수 없으므로 다시 시도를 보여 줍니다.
  if (!me) return <ErrorBox message={meError ?? "내 정보를 불러오지 못했어요."} onRetry={reloadMe} />;
  if (!me.is_admin) return <Notice title="도감 관리자" text="관리자만 볼 수 있는 화면입니다." />;

  return <AdminContent token={token} myId={me.id} />;
}

function Notice({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md space-y-4 py-10 text-center">
      <ShieldAlert size={32} className="mx-auto text-primary" aria-hidden="true" />
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <p className="text-muted">{text}</p>
      {children && <div className="flex justify-center">{children}</div>}
    </div>
  );
}

function AdminContent({ token, myId }: { token: string; myId: string }) {
  const [tab, setTab] = useState<Tab>("breweries");

  const tabButton = (id: Tab, label: string) => (
    <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={chip(tab === id)}>
      {label}
    </button>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold">도감 관리자</h1>
          <p className="text-sm text-muted">제주 술 도감 · 탐라아라길의 내용을 직접 고칩니다. 지우지 않고 숨기면 언제든 되돌릴 수 있어요.</p>
        </div>
        <Link href="/dogam" className="inline-flex items-center gap-1 text-sm font-semibold text-primary" target="_blank" rel="noreferrer">
          도감 보기
          <ExternalLink size={14} aria-hidden="true" />
        </Link>
      </div>

      {/* 도감 내용(여섯 종류)과 운영(이용자 · 챗봇)을 두 줄로 나눠 보여 줍니다 */}
      <div className="space-y-2" role="tablist" aria-label="관리 보기">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-14 shrink-0 text-xs font-semibold text-muted">도감 내용</span>
          {KINDS.map((kind) => tabButton(kind, KIND_LABEL[kind]))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-14 shrink-0 text-xs font-semibold text-muted">운영</span>
          {tabButton("users", "이용자")}
          {tabButton("usage", "챗봇 사용량")}
        </div>
      </div>

      {/* 탭을 열 때만 데이터를 불러오도록 탭마다 따로 그립니다. key: 종류를 바꾸면 검색어 · 필터를 새로 시작합니다. */}
      {tab === "users" ? (
        <UsersTab token={token} myId={myId} />
      ) : tab === "usage" ? (
        <section aria-label="챗봇 사용량">
          <UsageView scope="admin" token={token} />
        </section>
      ) : (
        <AdminLocalTab key={tab} token={token} kind={tab} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 이용자 탭

function UsersTab({ token, myId }: { token: string; myId: string }) {
  const [q, setQ] = useState("");
  const users = useAdminUsers(token, q);
  const list = users.list;

  return (
    <section className="space-y-4" aria-label="이용자">
      <SearchBar initial={q} onSearch={setQ} placeholder="이메일 일부로 찾기" label="이용자 이메일 검색" />
      {list === null ? (
        <Loading />
      ) : list.error && list.items.length === 0 ? (
        <ErrorBox message={list.error} onRetry={users.reload} />
      ) : list.items.length === 0 ? (
        <Empty title="조건에 맞는 이용자가 없어요" hint={q ? "검색어를 바꿔 보세요." : undefined} />
      ) : (
        <>
          {users.actionError && (
            <p role="alert" className="text-sm text-primary">
              {users.actionError}
            </p>
          )}
          <AdminUserTable users={list.items} myId={myId} busyId={users.busyId} onSuspend={users.setSuspended} />
          {list.error && <ErrorBox message={list.error} />}
          <MoreButton hasMore={users.hasMore} busy={users.moreBusy} onMore={users.loadMore} />
        </>
      )}
    </section>
  );
}
