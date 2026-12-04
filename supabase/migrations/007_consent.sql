-- 007_consent.sql — 개인정보 수집 · 이용 동의 기록
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)
-- 003_admin.sql(profiles 표)을 먼저 실행한 뒤에 실행합니다.

-- 누가 어느 판(날짜)의 동의서에 언제 동의했는지 적습니다.
-- 판을 적는 까닭: 처리방침을 고치면 판을 올리고, 옛 판에 동의한 사람에게 다시 묻기 위해서입니다.
alter table public.profiles add column if not exists consent_version text;
alter table public.profiles add column if not exists consented_at   timestamptz;

