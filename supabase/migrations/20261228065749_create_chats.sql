-- 채팅방: 물품 하나에 질문자마다 하나씩 생깁니다.
create table public.chats (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts (id) on delete cascade,
  seller_id uuid not null references auth.users (id) on delete cascade,
  buyer_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- 이메일을 보여주지 않으려고 "질문자 1"처럼 부를 때 쓰는 물품 안의 번호
  buyer_number integer not null,
  last_message text,
  last_sender_id uuid,
  last_message_at timestamptz,
  -- 마지막으로 말한 사람이 질문자이면 등록자의 답변이 필요합니다.
  needs_reply boolean generated always as (last_sender_id is not distinct from buyer_id) stored,
  created_at timestamptz not null default now(),
  constraint chats_one_per_buyer unique (post_id, buyer_id),
  constraint chats_unique_number unique (post_id, buyer_number),
  constraint chats_not_own_post check (buyer_id <> seller_id)
);

create index chats_seller_id_idx on public.chats (seller_id, last_message_at desc);
create index chats_buyer_id_idx on public.chats (buyer_id, last_message_at desc);

create table public.messages (
  id bigint generated always as identity primary key,
  chat_id bigint not null references public.chats (id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null constraint messages_body_check
    check (char_length(body) <= 1000 and body ~ '\S'),
  created_at timestamptz not null default now()
);

create index messages_chat_id_idx on public.messages (chat_id, id);
create index messages_sender_id_idx on public.messages (sender_id);

-- 새 채팅방의 등록자와 번호는 브라우저가 아니라 DB가 정합니다.
create function public.fill_new_chat()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- 동시에 여러 명이 문의해도 번호가 겹치지 않게 물품을 잠시 잠급니다.
  select author_id into new.seller_id
  from public.posts where id = new.post_id for update;
  if new.seller_id is null then
    raise exception '없는 물품입니다.' using errcode = 'foreign_key_violation';
  end if;

  select coalesce(max(buyer_number), 0) + 1 into new.buyer_number
  from public.chats where post_id = new.post_id;
  return new;
end;
$$;

create trigger fill_new_chat before insert on public.chats
  for each row execute function public.fill_new_chat();

-- 메시지가 오면 채팅방의 마지막 메시지와 시간을 고칩니다.
create function public.update_chat_last_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.chats
  set last_message = new.body,
      last_sender_id = new.sender_id,
      last_message_at = new.created_at
  where id = new.chat_id;
  return null;
end;
$$;

create trigger update_chat_last_message after insert on public.messages
  for each row execute function public.update_chat_last_message();

revoke execute on function public.fill_new_chat() from public, anon, authenticated;
revoke execute on function public.update_chat_last_message() from public, anon, authenticated;

alter table public.chats enable row level security;
alter table public.messages enable row level security;

create policy "질문자와 등록자만 채팅방을 볼 수 있다"
  on public.chats for select
  to authenticated
  using ((select auth.uid()) in (buyer_id, seller_id));

create policy "자기 이름으로만 문의할 수 있다"
  on public.chats for insert
  to authenticated
  with check ((select auth.uid()) = buyer_id);

-- 아래 두 규칙은 chats의 조회 규칙을 거치므로, 내가 볼 수 있는 채팅방에만 적용됩니다.
create policy "질문자와 등록자만 메시지를 볼 수 있다"
  on public.messages for select
  to authenticated
  using (chat_id in (select id from public.chats));

create policy "질문자와 등록자만 메시지를 보낼 수 있다"
  on public.messages for insert
  to authenticated
  with check (
    (select auth.uid()) = sender_id
    and chat_id in (select id from public.chats)
  );

-- 꼭 필요한 칸만 쓸 수 있고, 보낸 메시지는 고치거나 지울 수 없습니다.
revoke all on public.chats, public.messages from anon, authenticated;
grant select on public.chats, public.messages to authenticated;
grant insert (post_id) on public.chats to authenticated;
grant insert (chat_id, body) on public.messages to authenticated;

-- 첫 문의: 채팅방 만들기와 첫 메시지를 한 번에 처리해 빈 채팅방이 남지 않습니다.
create function public.start_chat(p_post_id bigint, p_body text)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_chat_id bigint;
begin
  insert into public.chats (post_id) values (p_post_id)
  on conflict (post_id, buyer_id) do nothing;

  select id into strict v_chat_id
  from public.chats
  where post_id = p_post_id and buyer_id = (select auth.uid());

  insert into public.messages (chat_id, body) values (v_chat_id, p_body);
  return v_chat_id;
end;
$$;

revoke execute on function public.start_chat(bigint, text) from public, anon;
grant execute on function public.start_chat(bigint, text) to authenticated;
