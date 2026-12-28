-- 글마다 사진 경로를 최대 5개까지 순서대로 저장합니다. 경로 모양: 사용자ID/파일ID.jpg
alter table public.posts
  add column photos text[] not null default '{}'
    constraint posts_photos_check check (
      cardinality(photos) <= 5
      and array_position(photos, null) is null
      and array_to_string(photos, ',') ~ '^([0-9a-f-]{36}/[0-9a-f-]{36}\.jpg(,|$))*$'
    ),
  -- 사진이 없을 때 제목을 보고 AI가 만든 그림의 경로입니다.
  add column ai_image text
    constraint posts_ai_image_check check (ai_image ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$');

grant insert (photos, ai_image) on public.posts to authenticated;
grant update (photos, ai_image) on public.posts to authenticated;

-- 사진 파일을 담는 공간(버킷). 5MB 이하의 JPG만 받습니다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-images', 'post-images', true, 5242880, array['image/jpeg']);

-- 파일은 자기 사용자ID 폴더에만 올리고, 자기 폴더의 것만 지울 수 있습니다.
create policy "자기 폴더에만 사진을 올릴 수 있다"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

-- 삭제하려면 파일을 찾을 수 있어야 하므로 조회 규칙도 필요합니다.
-- (사진 보기는 공개 주소로 하므로 이 규칙과 상관없이 누구나 됩니다.)
create policy "자기 폴더의 사진 목록을 볼 수 있다"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "자기 폴더의 사진만 지울 수 있다"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

-- AI 그림은 만들 때마다 비용이 들어서, 한 사람이 하루에 만들 수 있는 수를 셉니다.
create table public.ai_image_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index ai_image_requests_user_id_created_at_idx
  on public.ai_image_requests (user_id, created_at);

alter table public.ai_image_requests enable row level security;

create policy "자기 사용 기록만 볼 수 있다"
  on public.ai_image_requests for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "자기 사용 기록만 남길 수 있다"
  on public.ai_image_requests for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 수정과 삭제 권한은 주지 않습니다. 기록을 지워 제한을 피할 수 없습니다.
revoke all on public.ai_image_requests from anon, authenticated;
grant select on public.ai_image_requests to authenticated;
grant insert (user_id) on public.ai_image_requests to authenticated;
