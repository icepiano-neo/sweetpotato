-- 글 분류: human(인간), living(생물), other(기타)
alter table public.posts
  add column category text not null default 'other'
  constraint posts_category_check check (category in ('human', 'living', 'other'));

grant select (category) on public.posts to anon, authenticated;
grant insert (category), update (category) on public.posts to authenticated;
