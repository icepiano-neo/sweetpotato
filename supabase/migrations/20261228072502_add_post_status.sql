-- 판매 상태: selling(판매중), reserved(예약중), sold(거래완료)
-- 새 글은 판매중으로 시작합니다. 수정은 기존 규칙대로 글쓴이만 할 수 있습니다.
alter table public.posts
  add column status text not null default 'selling'
  constraint posts_status_check check (status in ('selling', 'reserved', 'sold'));

grant select (status) on public.posts to anon, authenticated;
grant update (status) on public.posts to authenticated;
