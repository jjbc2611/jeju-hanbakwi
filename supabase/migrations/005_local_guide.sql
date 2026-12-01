-- 005_local_guide.sql — 제주 술 · 특산품 도감(탐라아라길) 표
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)
-- 001 ~ 004 를 먼저 실행한 뒤에 실행합니다. 표를 만든 뒤 샘플 자료는
--   python -m tools.sync_local
-- 로 넣습니다(api/data/topic_local.json 의 목록을 이 표들로 옮깁니다).
--
-- 다섯 표 모두 같은 모양을 따릅니다.
--   id   : 글자로 된 이름표(예: 'omegi'). 같은 id 를 다시 넣으면 덮어씁니다.
--   sort : 화면에 보일 차례. 작은 수가 앞입니다.
-- 술을 더할 때는 local_drinks 에 한 줄만 넣으면 화면(찾기 · 제주 술 도감)에 바로 나옵니다.

-- 1) 달마다 피는 꽃 ----------------------------------------------------------
create table if not exists public.local_flowers (
  id      text primary key,
  sort    int  not null default 0,
  name    text not null,
  months  int[] not null default '{}',     -- 피는 달(1~12)
  aragil  text,                            -- 이 꽃으로 빚은 탐라아라길 꽃술의 이름(없으면 null)
  story   text not null default ''
);

-- 2) 제주 술 ---------------------------------------------------------------
create table if not exists public.local_drinks (
  id        text primary key,
  sort      int  not null default 0,
  name      text not null,
  kind      text not null,                 -- 분류(탁주 · 약주 · 과실주 …). 화면의 분류 단추가 됩니다
  icon      text not null default '',      -- 화면이 고를 그림 이름(amphora · still · citrus …)
  strength  text not null default '',      -- 도수(글로. 예: "13~16도 안팎")
  story     text not null default '',
  taste     text not null default '',
  pairing   text[] not null default '{}'   -- 어울리는 음식
);

-- 3) 제철 특산품 ------------------------------------------------------------
create table if not exists public.local_products (
  id      text primary key,
  sort    int  not null default 0,
  name    text not null,
  kind    text not null,                   -- 과일 · 수산물 …  시장(local_shops.kinds)과 이 값으로 짝지어집니다
  area    text not null default '',
  months  int[] not null default '{}',     -- 제철 달
  note    text not null default ''
);

-- 4) 특산품을 파는 시장 ------------------------------------------------------
create table if not exists public.local_shops (
  id     text primary key,
  sort   int  not null default 0,
  name   text not null,
  area   text not null default '',
  town   text not null default '',
  lat    double precision not null,
  lng    double precision not null,
  days   text not null default '',         -- "매일" 또는 오일장의 날짜 끝자리("2 · 7일")
  kinds  text[] not null default '{}',     -- 주로 파는 특산품 종류
  note   text not null default ''
);

-- 5) 양조장 ---------------------------------------------------------------
create table if not exists public.local_breweries (
  id      text primary key,
  sort    int  not null default 0,
  name    text not null,
  area    text not null default '',
  town    text not null default '',
  lat     double precision not null,
  lng     double precision not null,
  drinks  text[] not null default '{}',    -- 빚는 술(local_drinks.name)
  icon    text not null default '',        -- 지도 위에 올릴 그림 이름
  note    text not null default ''
);

-- 6) 보안 -----------------------------------------------------------------
-- 다른 표와 같습니다. 화면은 이 표를 직접 읽지 못하고, 서버(service_role)만 읽고 씁니다.
alter table public.local_flowers   enable row level security;
alter table public.local_drinks    enable row level security;
alter table public.local_products  enable row level security;
alter table public.local_shops     enable row level security;
alter table public.local_breweries enable row level security;

revoke all on public.local_flowers, public.local_drinks, public.local_products, public.local_shops, public.local_breweries
  from anon, authenticated;
grant  all on public.local_flowers, public.local_drinks, public.local_products, public.local_shops, public.local_breweries
  to service_role;

-- PostgREST(Supabase 의 API)가 새 표를 바로 알아보게 합니다.
notify pgrst, 'reload schema';
