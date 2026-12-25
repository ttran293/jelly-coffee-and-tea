begin;
create table if not exists public.guestbook_stamps (
  id bigint generated always as identity primary key,
  stamp text not null check (stamp in ('🐾','🍵','🌼','🍋','🐶','☕','🍓','🍰','🍒','🍀','🌸','🍮')),
  created_at timestamptz not null default now()
);
create index if not exists guestbook_stamps_created_idx on public.guestbook_stamps (created_at);
alter table public.guestbook_stamps enable row level security;
revoke all on public.guestbook_stamps from public, anon, authenticated, service_role;
grant select on public.guestbook_stamps to service_role;

create or replace function public.leave_guestbook_stamp(mark text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  -- Serialize the burst check across all web server instances.
  perform pg_advisory_xact_lock(62583931);
  if (select count(*) from public.guestbook_stamps where created_at > now() - interval '1 minute') >= 60 then
    return false;
  end if;
  insert into public.guestbook_stamps(stamp) values (mark);
  return true;
end;
$$;
revoke all on function public.leave_guestbook_stamp(text) from public, anon, authenticated;
grant execute on function public.leave_guestbook_stamp(text) to service_role;
commit;
