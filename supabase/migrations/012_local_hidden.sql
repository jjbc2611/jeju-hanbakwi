-- 012_local_hidden.sql — 관리자가 양조장 · 술을 지우지 않고 "숨김"으로 다루기 위한 칸
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)
-- 005 · 008 을 먼저 실행한 뒤에 실행합니다. 실행 전에는 관리자의 숨김 단추가 오류를 냅니다.
--   숨긴 줄은 사용자 화면(GET /topics/local)에서만 빠지고, 관리자 목록에는 남습니다.

alter table public.local_breweries add column if not exists hidden boolean not null default false;
alter table public.local_drinks    add column if not exists hidden boolean not null default false;
