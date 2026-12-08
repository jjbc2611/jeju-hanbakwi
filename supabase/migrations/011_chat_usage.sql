-- 011_chat_usage.sql — AI 챗봇 사용량도 ai_usage 표에 적습니다
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)
-- 004 를 먼저 실행한 뒤에 실행합니다.

-- mode 에 'chat'(챗봇 질문 한 번)을 더합니다.
alter table public.ai_usage drop constraint if exists ai_usage_mode_check;
alter table public.ai_usage add constraint ai_usage_mode_check check (mode in ('ai', 'rule', 'chat'));

-- "이 사람이 서버 키로 챗봇을 몇 번 썼나"(무료 3회 확인)를 빨리 세게 합니다.
create index if not exists ai_usage_chat_idx on public.ai_usage (user_id) where mode = 'chat' and key_source = 'server';

notify pgrst, 'reload schema';
