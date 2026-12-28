-- 조회수를 113부터 시작합니다. 실제 조회수는 (views - 113)입니다.
alter table public.posts alter column views set default 113;
update public.posts set views = views + 113;
