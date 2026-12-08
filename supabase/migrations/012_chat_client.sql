-- 012_chat_client.sql — 로그인하지 않은 사람의 챗봇 무료 3번을 기기(IP)별로 세기 위한 칸
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)
-- 004 · 011 을 먼저 실행한 뒤에 실행합니다.

-- IP 를 그대로 적지 않고, 소금을 섞어 한 방향으로 바꾼 값(해시)만 적습니다.
alter table public.ai_usage add column if not exists client_hash text;

create index if not exists ai_usage_client_idx on public.ai_usage (client_hash) where mode = 'chat' and key_source = 'server' and user_id is null;

notify pgrst, 'reload schema';
