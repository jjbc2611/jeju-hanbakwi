-- 010_drink_sool_group.sql — 분류 표: 술 아홉 갈래마다 찾기 메뉴의 갈래(sool_group) 하나
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전) 009 를 먼저 실행한 뒤에 실행합니다.
-- 홈 · 경험하기 · 나의 제주술 · 곁들일 곳 · 즐기기가 술 이름에서 이 값을 찾아 찾기의 그 갈래로 잇습니다.
-- api/data/topic_local.json 과 같은 내용입니다.

alter table public.local_drinks add column if not exists sool_group text not null default '';

update public.local_drinks set sool_group = 'yakju'     where id = 'omegi';
update public.local_drinks set sool_group = 'soju'      where id = 'gosori';
update public.local_drinks set sool_group = 'yakju'     where id = 'yakju';
update public.local_drinks set sool_group = 'fruit'     where id = 'citrus-wine';
update public.local_drinks set sool_group = 'flower'    where id = 'flower';
update public.local_drinks set sool_group = 'makgeolli' where id = 'makgeolli';
update public.local_drinks set sool_group = 'beer'      where id = 'craft-beer';
update public.local_drinks set sool_group = 'soju'      where id = 'soju';
update public.local_drinks set sool_group = 'etc'       where id = 'etc';
