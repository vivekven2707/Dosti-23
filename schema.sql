-- Run this whole file in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default 'Friend',bio text default '',avatar_url text,
 is_visible boolean not null default true,created_at timestamptz not null default now()
);
create table if not exists public.wallets(user_id uuid primary key references auth.users(id) on delete cascade,balance integer not null default 0 check(balance>=0),updated_at timestamptz not null default now());
create table if not exists public.token_transactions(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),amount integer not null,transaction_type text not null,reference_id text unique,created_at timestamptz not null default now());
create table if not exists public.payment_orders(order_id text primary key,user_id uuid not null references auth.users(id),payment_id text unique,amount_rupees integer not null,tokens integer not null,status text not null default 'created',created_at timestamptz not null default now());
create table if not exists public.chat_messages(id uuid primary key default gen_random_uuid(),sender_id uuid not null references auth.users(id),receiver_id uuid not null references auth.users(id),body text not null check(char_length(body) between 1 and 4000),created_at timestamptz not null default now());
create table if not exists public.call_sessions(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),room_name text not null,started_at timestamptz not null default now(),last_billed_at timestamptz not null default now(),status text not null default 'active',created_at timestamptz not null default now());
create table if not exists public.admin_users(user_id uuid primary key references auth.users(id));
create table if not exists public.user_reports(id uuid primary key default gen_random_uuid(),reporter_id uuid not null references auth.users(id),reported_user_id uuid not null references auth.users(id),reason text not null,created_at timestamptz not null default now(),status text not null default 'open');
alter table public.profiles enable row level security;alter table public.wallets enable row level security;alter table public.token_transactions enable row level security;alter table public.payment_orders enable row level security;alter table public.chat_messages enable row level security;alter table public.call_sessions enable row level security;alter table public.admin_users enable row level security;alter table public.user_reports enable row level security;
drop policy if exists "profiles read" on public.profiles;create policy "profiles read" on public.profiles for select using(is_visible=true or auth.uid()=id);
drop policy if exists "profile owner insert" on public.profiles;create policy "profile owner insert" on public.profiles for insert with check(auth.uid()=id);
drop policy if exists "profile owner update" on public.profiles;create policy "profile owner update" on public.profiles for update using(auth.uid()=id) with check(auth.uid()=id);
drop policy if exists "wallet own read" on public.wallets;create policy "wallet own read" on public.wallets for select using(auth.uid()=user_id);
drop policy if exists "transaction own read" on public.token_transactions;create policy "transaction own read" on public.token_transactions for select using(auth.uid()=user_id);
drop policy if exists "chat participant read" on public.chat_messages;create policy "chat participant read" on public.chat_messages for select using(auth.uid()=sender_id or auth.uid()=receiver_id);
drop policy if exists "chat sender insert" on public.chat_messages;create policy "chat sender insert" on public.chat_messages for insert with check(auth.uid()=sender_id);
drop policy if exists "reporter insert" on public.user_reports;create policy "reporter insert" on public.user_reports for insert with check(auth.uid()=reporter_id and reporter_id<>reported_user_id);
-- Wallets, payment_orders, call_sessions and admin_users have no client write policies.
create or replace function public.credit_tokens_for_payment(p_user_id uuid,p_order_id text,p_payment_id text,p_tokens integer,p_amount_rupees integer)
returns void language plpgsql security definer set search_path=public as $$
begin
 if p_tokens not in (100,260,540,1100) or p_amount_rupees not in (100,250,500,1000) then raise exception 'invalid package'; end if;
 insert into payment_orders(order_id,user_id,payment_id,amount_rupees,tokens,status)
 values(p_order_id,p_user_id,p_payment_id,p_amount_rupees,p_tokens,'paid')
 on conflict(order_id) do nothing;
 if not found then return; end if;
 insert into wallets(user_id,balance) values(p_user_id,p_tokens)
 on conflict(user_id) do update set balance=wallets.balance+excluded.balance,updated_at=now();
 insert into token_transactions(user_id,amount,transaction_type,reference_id)
 values(p_user_id,p_tokens,'purchase',p_payment_id);
end $$;
create or replace function public.start_call_session(p_user_id uuid,p_room_name text)
returns table(session_id uuid) language plpgsql security definer set search_path=public as $$
declare b integer; sid uuid;
begin
 select balance into b from wallets where user_id=p_user_id for update;
 if coalesce(b,0)<5 then raise exception 'insufficient tokens'; end if;
 insert into call_sessions(user_id,room_name) values(p_user_id,p_room_name) returning id into sid;
 return query select sid;
end $$;
create or replace function public.bill_call_minute(p_user_id uuid,p_session_id uuid)
returns table(ok boolean,remaining integer,charged integer,session_status text)
language plpgsql security definer set search_path=public as $$
declare s call_sessions%rowtype; mins integer; b integer; charge integer;
begin
 select * into s from call_sessions where id=p_session_id and user_id=p_user_id and status='active' for update;
 if not found then return query select false,0,0,'closed'::text; return; end if;
 mins:=greatest(0,floor(extract(epoch from (now()-s.last_billed_at))/60)::integer);
 if mins<1 then select balance into b from wallets where user_id=p_user_id; return query select true,coalesce(b,0),0,'active'::text; return; end if;
 charge:=mins*5;
 select balance into b from wallets where user_id=p_user_id for update;
 if coalesce(b,0)<charge then
   update call_sessions set status='stopped' where id=p_session_id;
   return query select false,coalesce(b,0),0,'stopped'::text; return;
 end if;
 update wallets set balance=balance-charge,updated_at=now() where user_id=p_user_id returning balance into b;
 update call_sessions set last_billed_at=last_billed_at+(mins||' minutes')::interval where id=p_session_id;
 insert into token_transactions(user_id,amount,transaction_type,reference_id)
 values(p_user_id,-charge,'video_debit',p_session_id::text||':'||extract(epoch from now())::text);
 return query select true,b,charge,'active'::text;
end $$;
revoke all on function public.credit_tokens_for_payment(uuid,text,text,integer,integer) from public,anon,authenticated;
revoke all on function public.start_call_session(uuid,text) from public,anon,authenticated;
revoke all on function public.bill_call_minute(uuid,uuid) from public,anon,authenticated;
grant execute on function public.credit_tokens_for_payment(uuid,text,text,integer,integer) to service_role;
grant execute on function public.start_call_session(uuid,text) to service_role;
grant execute on function public.bill_call_minute(uuid,uuid) to service_role;
-- After signing up, create admin access manually:
-- insert into public.admin_users(user_id) values ('YOUR_AUTH_USER_UUID');
-- Enable Realtime for chat_messages in Supabase Database > Replication.
