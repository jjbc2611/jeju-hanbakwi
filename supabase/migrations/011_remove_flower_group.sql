-- 011_remove_flower_group.sql — 제주술도감 메뉴에서 '제주 꽃술' 분류를 빼고, 꽃술 3종(탐라아라길)을 '제주 이색주'(etc)에 둡니다.
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전) 009 · 010 을 먼저 실행한 뒤에 실행합니다.
-- api/data/topic_local.json 과 같은 내용입니다(분류 표 sool_groups 는 파일에서만 읽으므로 여기서는 술 쪽만 맞춥니다).

update public.local_drinks set sool_group = 'etc' where id = 'flower';

update public.local_drinks
set makers = (
  select coalesce(jsonb_agg(case when m->>'type' = 'flower' then jsonb_set(m, '{type}', '"etc"') else m end), '[]'::jsonb)
  from jsonb_array_elements(makers) as m
)
where id = 'flower';
