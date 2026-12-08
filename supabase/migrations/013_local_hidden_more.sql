-- 013_local_hidden_more.sql — 관리자가 꽃 · 특산품 · 시장 · 음식점도 지우지 않고 "숨김"으로 다루기 위한 칸
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)
-- 005 · 006 · 012 를 먼저 실행한 뒤에 실행합니다. 실행 전에는 이 네 종류의 숨김 단추가 오류를 냅니다.

alter table public.local_flowers     add column if not exists hidden boolean not null default false;
alter table public.local_products    add column if not exists hidden boolean not null default false;
alter table public.local_shops       add column if not exists hidden boolean not null default false;
alter table public.local_restaurants add column if not exists hidden boolean not null default false;

notify pgrst, 'reload schema';
