-- 006_local_more.sql — 도감 넓히기: 특산품의 산지 · 쓰임 · 다루는 곳, 술의 취향 정보, 술 곁들이는 음식점
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)
-- 005 를 먼저 실행한 뒤에 실행합니다. 자료는 python -m tools.sync_local 로 다시 넣습니다.

-- 1) 특산품: 나는 지역 · 쓰임 · 다루는 곳 ------------------------------------
alter table public.local_products add column if not exists regions text[] not null default '{}';  -- 지도의 지역 이름(빈 목록이면 제주 전역)
alter table public.local_products add column if not exists uses    jsonb  not null default '[]';  -- [{name, note}] 이 특산품으로 만드는 음식 · 제품
alter table public.local_products add column if not exists places  jsonb  not null default '[]';  -- [{name, kind, town, note}] 이 특산품을 다루는 곳

-- 2) 술: 취향 찾기에 쓰는 정보 -----------------------------------------------
-- {strength: 1~3(가볍게 · 적당히 · 진하게), flavors: ["달콤" …], foods: ["고기" …]}
alter table public.local_drinks add column if not exists profile jsonb not null default '{"strength": 2, "flavors": [], "foods": []}';

-- 3) 술을 곁들이는 음식점 -----------------------------------------------------
-- 가게 하나하나가 아니라 음식점 거리 · 시장 · 포구 단위로 소개합니다(가게 이름은 확인한 뒤에 더합니다).
create table if not exists public.local_restaurants (
  id      text primary key,
  sort    int  not null default 0,
  name    text not null,
  kind    text not null default '',        -- 음식점 거리 · 시장 · 마을 식당
  area    text not null default '',        -- 제주시 · 서귀포시
  region  text not null default '',        -- 지도의 지역 이름(애월 · 제주 시내 …)
  town    text not null default '',
  lat     double precision not null,
  lng     double precision not null,
  dishes  text[] not null default '{}',    -- 대표 음식
  drinks  text[] not null default '{}',    -- 어울리는 술(local_drinks.name)
  note    text not null default ''
);

alter table public.local_restaurants enable row level security;
revoke all on public.local_restaurants from anon, authenticated;
grant  all on public.local_restaurants to service_role;

notify pgrst, 'reload schema';
