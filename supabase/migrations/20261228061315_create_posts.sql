-- 중고 거래글
create table public.posts (
  id bigint generated always as identity primary key,
  -- 글쓴이. 비워 두면 지금 로그인한 사용자가 자동으로 들어갑니다.
  author_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 60),
  -- 0원은 나눔입니다.
  price integer not null check (price between 0 and 1000000000),
  description text not null check (char_length(btrim(description)) between 1 and 2000),
  created_at timestamptz not null default now()
);

comment on table public.posts is 'SweetPotato 중고 거래글';

create index posts_author_id_idx on public.posts (author_id);

-- RLS: 아래 규칙에 맞는 요청만 허용합니다.
alter table public.posts enable row level security;

create policy "누구나 거래글을 볼 수 있다"
  on public.posts for select
  to anon, authenticated
  using (true);

create policy "로그인한 사용자는 자기 이름으로 글을 쓸 수 있다"
  on public.posts for insert
  to authenticated
  with check ((select auth.uid()) = author_id);

create policy "글쓴이만 수정할 수 있다"
  on public.posts for update
  to authenticated
  using ((select auth.uid()) = author_id)
  with check ((select auth.uid()) = author_id);

create policy "글쓴이만 삭제할 수 있다"
  on public.posts for delete
  to authenticated
  using ((select auth.uid()) = author_id);

-- 쓸 수 있는 칸도 제한합니다. 글쓴이와 작성 시각은 바꿀 수 없습니다.
revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert (title, price, description) on public.posts to authenticated;
grant update (title, price, description) on public.posts to authenticated;
grant delete on public.posts to authenticated;
