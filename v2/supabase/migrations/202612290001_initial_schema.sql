-- SSSFN V2 initial schema
-- Mutations are intended to pass through authenticated Cloudflare Workers.
-- Do not expose Supabase service-role keys to the browser.

create extension if not exists pgcrypto;

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  student_code text unique,
  display_name text not null,
  email text not null,
  avatar_url text,
  status text not null default 'active' check (status in ('active','inactive','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  role text not null check (role in ('Leader','Deputy','Treasurer','ActivityManager','DocumentManager','Student','Auditor')),
  room_id uuid references public.rooms(id) on delete cascade,
  granted_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now(),
  unique(user_id, role, room_id)
);

create table if not exists public.room_memberships (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  member_since date not null default current_date,
  member_until date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(room_id, user_id, member_since)
);

create table if not exists public.finance_accounts (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id),
  account_type text not null check (account_type in ('central_fund','student_deposit')),
  owner_user_id uuid references public.user_profiles(id),
  currency text not null default 'THB',
  created_at timestamptz not null default now(),
  check ((account_type = 'central_fund' and owner_user_id is null) or
         (account_type = 'student_deposit' and owner_user_id is not null))
);

create table if not exists public.bill_rounds (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id),
  title text not null,
  amount numeric(12,2) not null check (amount >= 0),
  due_date date,
  allow_pay_with_old_debt boolean not null default false,
  status text not null default 'open' check (status in ('draft','open','closed','cancelled')),
  created_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.student_bills (
  id uuid primary key default gen_random_uuid(),
  bill_round_id uuid not null references public.bill_rounds(id),
  user_id uuid not null references public.user_profiles(id),
  amount_due numeric(12,2) not null check (amount_due >= 0),
  amount_paid numeric(12,2) not null default 0 check (amount_paid >= 0),
  status text not null default 'ยังไม่ชำระ',
  created_at timestamptz not null default now(),
  unique(bill_round_id, user_id)
);

create table if not exists public.finance_transactions (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text not null unique,
  room_id uuid not null references public.rooms(id),
  account_id uuid not null references public.finance_accounts(id),
  user_id uuid references public.user_profiles(id),
  bill_round_id uuid references public.bill_rounds(id),
  transaction_type text not null check (transaction_type in ('charge','payment','deposit','deposit_applied','refund','adjustment','expense','reversal')),
  amount numeric(12,2) not null check (amount > 0),
  direction text not null check (direction in ('debit','credit')),
  status text not null default 'posted' check (status in ('pending','posted','reversed','rejected')),
  source text not null,
  description text,
  related_transaction_id uuid references public.finance_transactions(id),
  actor_user_id uuid references public.user_profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.payment_slips (
  id uuid primary key default gen_random_uuid(),
  uploader_user_id uuid references public.user_profiles(id),
  room_id uuid references public.rooms(id),
  object_key text not null unique,
  original_file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  sha256 text not null,
  expected_amount numeric(12,2),
  detected_amount numeric(12,2),
  status text not null default 'pending_review' check (status in ('pending_review','matched','approved','rejected','unmatched','error')),
  review_note text,
  reviewed_by uuid references public.user_profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.slip_bill_allocations (
  id uuid primary key default gen_random_uuid(),
  slip_id uuid not null references public.payment_slips(id),
  student_bill_id uuid not null references public.student_bills(id),
  allocated_amount numeric(12,2) not null check (allocated_amount > 0),
  created_at timestamptz not null default now(),
  unique(slip_id, student_bill_id)
);

create table if not exists public.classroom_activity_expenses (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id),
  title text not null,
  description text,
  activity_date date not null,
  total_amount numeric(12,2) not null check (total_amount > 0),
  member_count_snapshot integer not null check (member_count_snapshot > 0),
  per_member_amount numeric(12,2) not null check (per_member_amount >= 0),
  status text not null default 'pending' check (status in ('pending','approved','rejected','reversed')),
  recorded_by uuid not null references public.user_profiles(id),
  approved_by uuid references public.user_profiles(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  check (approved_by is null or approved_by <> recorded_by)
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references public.rooms(id),
  title text not null,
  description text,
  starts_at timestamptz,
  ends_at timestamptz,
  location_label text,
  latitude numeric(10,7),
  longitude numeric(10,7),
  geofence_radius_m integer,
  approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected')),
  is_visible boolean not null default false,
  registration_open boolean not null default false,
  checkin_open boolean not null default false,
  created_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.event_attendance (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id),
  user_id uuid not null references public.user_profiles(id),
  checked_in_at timestamptz not null default now(),
  checkin_method text not null check (checkin_method in ('qr','geofence','admin_scan','manual')),
  round_key text,
  verified_by uuid references public.user_profiles(id),
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  unique(event_id, user_id, round_key)
);

create table if not exists public.points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id),
  points integer not null check (points <> 0),
  entry_type text not null check (entry_type in ('earn','hold','release','redeem','admin_grant','adjustment','reversal')),
  status text not null default 'posted' check (status in ('pending','posted','reversed')),
  reference_id uuid,
  description text,
  actor_user_id uuid references public.user_profiles(id),
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.point_shop_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  points_cost integer not null check (points_cost >= 0),
  item_type text not null default 'digital' check (item_type = 'digital'),
  inventory_count integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.point_shop_requests (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.point_shop_items(id),
  user_id uuid not null references public.user_profiles(id),
  points_held integer not null check (points_held >= 0),
  status text not null default 'pending' check (status in ('pending','approved','fulfilled','student_pending','cancelled','rejected')),
  manager_user_id uuid references public.user_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  course_code text not null,
  course_name text not null,
  teacher_name text,
  semester text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.course_documents (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id),
  uploader_user_id uuid not null references public.user_profiles(id),
  title text not null,
  description text,
  object_key text not null unique,
  original_file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 104857600),
  status text not null default 'pending' check (status in ('pending','approved','rejected','archived')),
  approved_by uuid references public.user_profiles(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  check (approved_by is null or approved_by <> uploader_user_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id),
  title text not null,
  body text not null,
  category text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.email_queue (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text not null unique,
  recipient text not null,
  template_key text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('pending','queued','sending','sent','delivered','bounced','failed','paused_quota')),
  provider_message_id text,
  attempts integer not null default 0,
  next_attempt_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_user_id uuid references public.user_profiles(id),
  action text not null,
  entity_type text not null,
  entity_id text,
  before_data jsonb,
  after_data jsonb,
  source text not null,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.resource_usage_snapshots (
  id uuid primary key default gen_random_uuid(),
  service text not null,
  metric text not null,
  used numeric(18,4) not null default 0,
  quota numeric(18,4),
  measured_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists idx_memberships_user_active on public.room_memberships(user_id, is_active);
create index if not exists idx_bills_user_status on public.student_bills(user_id, status);
create index if not exists idx_transactions_room_created on public.finance_transactions(room_id, created_at desc);
create index if not exists idx_slips_status_created on public.payment_slips(status, created_at desc);
create index if not exists idx_expenses_room_date on public.classroom_activity_expenses(room_id, activity_date desc);
create index if not exists idx_events_visible_start on public.events(is_visible, starts_at);
create index if not exists idx_documents_course_status on public.course_documents(course_id, status);
create index if not exists idx_notifications_user_created on public.notifications(user_id, created_at desc);
create index if not exists idx_email_queue_status_next on public.email_queue(status, next_attempt_at);
create index if not exists idx_audit_entity_created on public.audit_log(entity_type, entity_id, created_at desc);

create or replace function public.has_any_role(allowed_roles text[])
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid()
      and r.role = any(allowed_roles)
  );
$$;

create or replace function public.has_room_role(target_room uuid, allowed_roles text[])
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid()
      and r.role = any(allowed_roles)
      and (r.room_id is null or r.room_id = target_room)
  );
$$;

alter table public.rooms enable row level security;
alter table public.user_profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.room_memberships enable row level security;
alter table public.finance_accounts enable row level security;
alter table public.bill_rounds enable row level security;
alter table public.student_bills enable row level security;
alter table public.finance_transactions enable row level security;
alter table public.payment_slips enable row level security;
alter table public.slip_bill_allocations enable row level security;
alter table public.classroom_activity_expenses enable row level security;
alter table public.events enable row level security;
alter table public.event_attendance enable row level security;
alter table public.points_ledger enable row level security;
alter table public.point_shop_items enable row level security;
alter table public.point_shop_requests enable row level security;
alter table public.courses enable row level security;
alter table public.course_documents enable row level security;
alter table public.notifications enable row level security;
alter table public.email_queue enable row level security;
alter table public.audit_log enable row level security;
alter table public.resource_usage_snapshots enable row level security;

create policy "rooms readable to authenticated" on public.rooms for select to authenticated using (true);
create policy "profile self or privileged read" on public.user_profiles for select to authenticated
  using (id = auth.uid() or public.has_any_role(array['Leader','Deputy','Auditor']));
create policy "profile self update" on public.user_profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "roles self or leader read" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_any_role(array['Leader','Auditor']));
create policy "members self or room manager read" on public.room_memberships for select to authenticated
  using (user_id = auth.uid() or public.has_room_role(room_id, array['Leader','Deputy','Treasurer','ActivityManager']));
create policy "accounts own deposit or room finance read" on public.finance_accounts for select to authenticated
  using ((account_type = 'student_deposit' and owner_user_id = auth.uid()) or public.has_room_role(room_id, array['Leader','Deputy','Treasurer','Auditor']));
create policy "bill rounds authenticated read" on public.bill_rounds for select to authenticated using (true);
create policy "student bills self or room finance read" on public.student_bills for select to authenticated
  using (user_id = auth.uid() or exists (
    select 1 from public.bill_rounds b where b.id = bill_round_id
      and public.has_room_role(b.room_id, array['Leader','Deputy','Treasurer','Auditor'])
  ));
create policy "transactions own or room finance read" on public.finance_transactions for select to authenticated
  using (user_id = auth.uid() or public.has_room_role(room_id, array['Leader','Deputy','Treasurer','Auditor']));
create policy "slips uploader or room finance read" on public.payment_slips for select to authenticated
  using (uploader_user_id = auth.uid() or (room_id is not null and public.has_room_role(room_id, array['Leader','Deputy','Treasurer','Auditor'])));
create policy "slip allocations own or room finance read" on public.slip_bill_allocations for select to authenticated
  using (exists (select 1 from public.student_bills b where b.id = student_bill_id and b.user_id = auth.uid())
    or exists (select 1 from public.payment_slips s where s.id = slip_id and s.room_id is not null and public.has_room_role(s.room_id, array['Leader','Deputy','Treasurer','Auditor'])));
create policy "activity expenses room read" on public.classroom_activity_expenses for select to authenticated
  using (public.has_room_role(room_id, array['Leader','Deputy','Treasurer','ActivityManager','Auditor']) or exists (
    select 1 from public.room_memberships m where m.room_id = room_id and m.user_id = auth.uid() and m.is_active
  ));
create policy "visible events read" on public.events for select to authenticated
  using (is_visible = true or public.has_any_role(array['Leader','Deputy','ActivityManager']));
create policy "attendance self or manager read" on public.event_attendance for select to authenticated
  using (user_id = auth.uid() or exists (select 1 from public.events e where e.id = event_id and public.has_room_role(e.room_id, array['Leader','Deputy','ActivityManager'])));
create policy "points ledger self or privileged read" on public.points_ledger for select to authenticated
  using (user_id = auth.uid() or public.has_any_role(array['Leader','Deputy','Treasurer','Auditor']));
create policy "active point shop items read" on public.point_shop_items for select to authenticated
  using (is_active = true or public.has_any_role(array['Leader','Deputy','Treasurer']));
create policy "point requests self or manager read" on public.point_shop_requests for select to authenticated
  using (user_id = auth.uid() or public.has_any_role(array['Leader','Deputy','Treasurer']));
create policy "courses authenticated read" on public.courses for select to authenticated using (true);
create policy "published docs or own pending docs read" on public.course_documents for select to authenticated
  using (status = 'approved' or uploader_user_id = auth.uid() or public.has_any_role(array['Leader','Deputy']));
create policy "own notifications read" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "own notifications update" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own email history read" on public.email_queue for select to authenticated using (recipient = (select email from public.user_profiles where id = auth.uid()));
create policy "audit privileged read" on public.audit_log for select to authenticated
  using (public.has_any_role(array['Leader','Auditor']));
create policy "resource usage privileged read" on public.resource_usage_snapshots for select to authenticated
  using (public.has_any_role(array['Leader','Deputy']));

-- No client-side INSERT/DELETE policies are granted for financial or approval tables.
-- All business mutations must go through Workers after authorization and validation.
