create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- Emails that become admins on first sign-in. Server-only.
create table public.admin_emails (
  email text primary key,
  created_at timestamptz not null default now()
);
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;

create or replace function public.grant_admin_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is not null and exists (
    select 1 from public.admin_emails where lower(email) = lower(new.email)
  ) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
exception when others then
  return new;
end;
$$;
revoke execute on function public.grant_admin_on_signup() from public, anon, authenticated;

create trigger on_auth_user_created_grant_admin
  after insert on auth.users
  for each row execute function public.grant_admin_on_signup();

create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  service_id text not null,
  service_name text not null,
  appointment_date date not null,
  appointment_time text not null,
  customer_name text not null,
  phone text not null,
  email text,
  notes text,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled'))
);
create unique index booking_requests_active_slot_idx
  on public.booking_requests (appointment_date, appointment_time)
  where status <> 'cancelled';
create index booking_requests_created_at_idx on public.booking_requests (created_at desc);
grant select, update, delete on public.booking_requests to authenticated;
grant all on public.booking_requests to service_role;
alter table public.booking_requests enable row level security;
create policy "Admins can read bookings" on public.booking_requests
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update bookings" on public.booking_requests
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete bookings" on public.booking_requests
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  handled boolean not null default false
);
create index contact_messages_created_at_idx on public.contact_messages (created_at desc);
grant select, update, delete on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "Admins can read messages" on public.contact_messages
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update messages" on public.contact_messages
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete messages" on public.contact_messages
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));