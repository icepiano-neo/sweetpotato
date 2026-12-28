-- 조회수. insert/update 권한을 주지 않으므로 글쓴이도 직접 고칠 수 없습니다.
alter table public.posts
  add column views bigint not null default 0;

-- 조회수를 1 올리는 일만 하는 함수입니다.
-- 로그인하지 않은 사람도 조회수를 올릴 수 있도록 함수 주인의 권한으로 실행합니다.
create function public.increment_post_views(post_id bigint)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.posts set views = views + 1 where id = post_id;
$$;

revoke execute on function public.increment_post_views(bigint) from public;
grant execute on function public.increment_post_views(bigint) to anon, authenticated;
