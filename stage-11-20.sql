-- Run AFTER schema.sql in Supabase SQL Editor.
create table if not exists public.user_blocks(blocker_id uuid references auth.users(id) on delete cascade,blocked_id uuid references auth.users(id) on delete cascade,created_at timestamptz default now(),primary key(blocker_id,blocked_id),check(blocker_id<>blocked_id));
create table if not exists public.call_invitations(id uuid primary key default gen_random_uuid(),caller_id uuid not null references auth.users(id),callee_id uuid not null references auth.users(id),room_name text not null unique,status text not null default 'pending' check(status in('pending','accepted','declined','expired','ended')),created_at timestamptz default now(),expires_at timestamptz default now()+interval '2 minutes');
create table if not exists public.user_presence(user_id uuid primary key references auth.users(id) on delete cascade,last_seen_at timestamptz default now());
alter table public.user_blocks enable row level security; alter table public.call_invitations enable row level security; alter table public.user_presence enable row level security;
drop policy if exists "block owner read" on public.user_blocks; create policy "block owner read" on public.user_blocks for select using(auth.uid()=blocker_id);
drop policy if exists "block owner insert" on public.user_blocks; create policy "block owner insert" on public.user_blocks for insert with check(auth.uid()=blocker_id);
drop policy if exists "block owner delete" on public.user_blocks; create policy "block owner delete" on public.user_blocks for delete using(auth.uid()=blocker_id);
drop policy if exists "call participant read" on public.call_invitations; create policy "call participant read" on public.call_invitations for select using(auth.uid()=caller_id or auth.uid()=callee_id);
drop policy if exists "presence read" on public.user_presence; create policy "presence read" on public.user_presence for select using(true);
drop policy if exists "presence own insert" on public.user_presence; create policy "presence own insert" on public.user_presence for insert with check(auth.uid()=user_id);
drop policy if exists "presence own update" on public.user_presence; create policy "presence own update" on public.user_presence for update using(auth.uid()=user_id) with check(auth.uid()=user_id);
alter table public.call_sessions add column if not exists ended_at timestamptz;
alter table public.user_reports add column if not exists reviewed_by uuid references auth.users(id);
alter table public.user_reports add column if not exists reviewed_at timestamptz;
alter table public.user_reports add column if not exists admin_note text;

-- Trusted cron: each active session is charged 5 tokens per elapsed billing minute.
create or replace function public.bill_due_call_sessions() returns integer language plpgsql security definer set search_path=public as $$
declare s record; billed integer:=0; b integer;
begin
 for s in select * from call_sessions where status='active' and last_billed_at<=now()-interval '60 seconds' for update skip locked loop
  select balance into b from wallets where user_id=s.user_id for update;
  if coalesce(b,0)<5 then update call_sessions set status='stopped',ended_at=now() where id=s.id;
  else
   update wallets set balance=balance-5,updated_at=now() where user_id=s.user_id;
   update call_sessions set last_billed_at=last_billed_at+interval '1 minute' where id=s.id;
   insert into token_transactions(user_id,amount,transaction_type,reference_id) values(s.user_id,-5,'video_debit',s.id::text||':'||extract(epoch from s.last_billed_at)::text);
   billed:=billed+1;
  end if;
 end loop; return billed;
end $$;
revoke all on function public.bill_due_call_sessions() from public,anon,authenticated;
grant execute on function public.bill_due_call_sessions() to service_role;

create or replace function public.end_call_session(p_user_id uuid,p_session_id uuid) returns boolean language plpgsql security definer set search_path=public as $$
begin update call_sessions set status='ended',ended_at=now() where id=p_session_id and user_id=p_user_id and status in('active','stopped'); return found; end $$;
revoke all on function public.end_call_session(uuid,uuid) from public,anon,authenticated;
grant execute on function public.end_call_session(uuid,uuid) to service_role;

create or replace function public.admin_adjust_tokens(p_admin_id uuid,p_target_id uuid,p_amount integer,p_reason text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not exists(select 1 from admin_users where user_id=p_admin_id) then raise exception 'not admin'; end if;
 if p_amount=0 or abs(p_amount)>5000 then raise exception 'invalid amount'; end if;
 insert into wallets(user_id,balance) values(p_target_id,0) on conflict(user_id) do nothing;
 update wallets set balance=balance+p_amount,updated_at=now() where user_id=p_target_id and balance+p_amount>=0;
 if not found then raise exception 'insufficient balance'; end if;
 insert into token_transactions(user_id,amount,transaction_type,reference_id) values(p_target_id,p_amount,'admin_adjustment',left(p_reason,150)||':'||gen_random_uuid()::text);
end $$;
revoke all on function public.admin_adjust_tokens(uuid,uuid,integer,text) from public,anon,authenticated;
grant execute on function public.admin_adjust_tokens(uuid,uuid,integer,text) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('profile-photos','profile-photos',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
drop policy if exists "profile photo public read" on storage.objects; create policy "profile photo public read" on storage.objects for select using(bucket_id='profile-photos');
drop policy if exists "profile photo own upload" on storage.objects; create policy "profile photo own upload" on storage.objects for insert to authenticated with check(bucket_id='profile-photos' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "profile photo own update" on storage.objects; create policy "profile photo own update" on storage.objects for update to authenticated using(bucket_id='profile-photos' and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id='profile-photos' and (storage.foldername(name))[1]=auth.uid()::text);
