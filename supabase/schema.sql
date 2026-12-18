-- ============================================================================
-- Daanesh Durriya's Library — Supabase PostgreSQL Schema, RLS & RPC Functions
-- ============================================================================
-- Architecture:
--   * Public visitors have NO accounts and NO authentication.
--   * Public visitors can only read catalogue tables (books, categories,
--     published journal entries, reader reviews, public library settings) and
--     submit rental requests / reviews / contact inquiries via validated paths.
--   * Private customer details (customers, rentals, payments, contact_inquiries)
--     are strictly restricted to authenticated administrators via RLS.
--   * Administrator access is verified against public.admin_users (auth.uid()).
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Administrator Registry (link Daanesh's Supabase Auth user ID here)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default 'Daanesh Durriya',
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function used across RLS policies and RPCs
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 2. Categories
create table if not exists public.categories (
  id text primary key,
  name text unique not null,
  slug text unique not null,
  description text not null default '',
  featured boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "Public can read categories"
  on public.categories for select
  to anon, authenticated
  using (true);

create policy "Admins can manage categories"
  on public.categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Books Catalogue
create table if not exists public.books (
  id text primary key,
  slug text unique not null,
  title text not null check (char_length(trim(title)) > 0),
  author text not null check (char_length(trim(author)) > 0),
  category text not null,
  publisher text not null default '',
  language text not null default 'English',
  pages int not null default 1 check (pages > 0),
  description text not null default '',
  condition text not null default 'Very Good'
    check (condition in ('Like New', 'Very Good', 'Good', 'Fair')),
  availability text not null default 'Available'
    check (availability in ('Available', 'Currently on Loan', 'Reserved')),
  rental_price_base int not null default 55 check (rental_price_base >= 0),
  security_deposit int not null default 250 check (security_deposit >= 0),
  total_copies int not null default 1 check (total_copies >= 0),
  available_copies int not null default 1 check (available_copies >= 0 and available_copies <= total_copies),
  cover_image text,
  cover_style jsonb not null default '{"bg":"#F2EEE8","text":"#242424","accent":"#812D42","variant":"literary"}'::jsonb,
  featured boolean not null default false,
  recently_added boolean not null default false,
  is_daanesh_pick boolean not null default false,
  is_book_of_the_month boolean not null default false,
  daanesh_note text,
  is_demo_record boolean not null default false,
  isbn text,
  added_at date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.books enable row level security;

create policy "Public can read books"
  on public.books for select
  to anon, authenticated
  using (true);

create policy "Admins can manage books"
  on public.books for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Borrowers / Customer Directory (Admin-only visibility, populated via rental requests)
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  email text unique not null,
  phone text not null check (char_length(trim(phone)) between 7 and 30),
  address text not null default '',
  joined_at date not null default current_date,
  status text not null default 'Active' check (status in ('Active', 'Suspended')),
  created_at timestamptz not null default now()
);

alter table public.customers enable row level security;

create policy "Only admins can access customers"
  on public.customers for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Library Settings
create table if not exists public.library_settings (
  id text primary key default 'default',
  library_name text not null default 'Daanesh Durriya''s Library',
  tagline text not null default 'Every Book Holds a Universe.',
  owner_name text not null default 'Daanesh Durriya',
  contact_email text not null default 'hello@daaneshlibrary.com',
  contact_phone text not null default '+91 89786 66045',
  instagram_handle text not null default '@daaneshdurriyaslibrary',
  pickup_location text not null default 'By appointment — Pickup address shared upon rental approval',
  pickup_hours text not null default 'Monday – Saturday, 10:00 AM – 7:00 PM',
  home_delivery_fee int not null default 40 check (home_delivery_fee >= 0),
  rental_durations jsonb not null default '[
    {"days": 3, "label": "3 Days", "multiplier": 0.6, "enabled": true},
    {"days": 7, "label": "7 Days", "multiplier": 1.0, "enabled": true},
    {"days": 14, "label": "14 Days", "multiplier": 1.75, "enabled": true},
    {"days": 30, "label": "30 Days", "multiplier": 2.8, "enabled": true}
  ]'::jsonb,
  daanesh_pick_book_id text,
  book_of_the_month_id text,
  daanesh_pick_note text not null default '',
  book_of_the_month_note text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.library_settings enable row level security;

create policy "Public can read library settings"
  on public.library_settings for select
  to anon, authenticated
  using (true);

create policy "Admins can update library settings"
  on public.library_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Rentals (Admin-only read/manage; public submission via validated RPC only)
create table if not exists public.rentals (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  book_id text not null references public.books(id) on delete restrict,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  duration_days int not null check (duration_days > 0),
  delivery_method text not null check (delivery_method in ('Self Pickup', 'Home Delivery')),
  delivery_address text,
  rental_fee int not null check (rental_fee >= 0),
  delivery_fee int not null check (delivery_fee >= 0),
  security_deposit int not null check (security_deposit >= 0),
  total_payable int not null check (total_payable >= 0),
  request_date date not null default current_date,
  rental_date date,
  expected_return_date date,
  actual_return_date date,
  status text not null default 'Pending Approval'
    check (status in ('Pending Approval', 'Approved', 'Active', 'Return Requested', 'Returned', 'Overdue', 'Rejected')),
  notes text,
  return_condition text check (return_condition in ('Like New', 'Very Good', 'Good', 'Fair')),
  created_at timestamptz not null default now()
);

alter table public.rentals enable row level security;

create policy "Only admins can access rentals"
  on public.rentals for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 7. Payments & Security Deposits (Admin-only)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  rental_id uuid not null references public.rentals(id) on delete cascade,
  reference_code text not null,
  customer_name text not null,
  book_title text not null,
  rental_fee int not null check (rental_fee >= 0),
  delivery_fee int not null check (delivery_fee >= 0),
  security_deposit int not null check (security_deposit >= 0),
  total_amount int not null check (total_amount >= 0),
  payment_status text not null default 'Pending'
    check (payment_status in ('Paid', 'Pending', 'Partially Paid')),
  refund_status text not null default 'Not Applicable'
    check (refund_status in ('Not Applicable', 'Held', 'Pending Refund', 'Refunded')),
  paid_at date,
  refunded_at date,
  method text not null default 'UPI'
    check (method in ('UPI', 'Cash on Pickup', 'Bank Transfer')),
  created_at timestamptz not null default now()
);

alter table public.payments enable row level security;

create policy "Only admins can access payments"
  on public.payments for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 8. Reading Journal
create table if not exists public.journal_entries (
  id text primary key,
  slug text unique not null,
  title text not null,
  type text not null
    check (type in ('Reading Reflection', 'Book Review', 'Literary Quote', 'Recommendation', 'Personal Note')),
  excerpt text not null default '',
  content jsonb not null default '[]'::jsonb,
  quote text,
  quote_attribution text,
  related_book_id text references public.books(id) on delete set null,
  published_at date not null default current_date,
  read_time text not null default '3 min read',
  status text not null default 'Published' check (status in ('Published', 'Draft')),
  created_at timestamptz not null default now()
);

alter table public.journal_entries enable row level security;

create policy "Public can read published journal entries"
  on public.journal_entries for select
  to anon, authenticated
  using (status = 'Published' or public.is_admin());

create policy "Admins can manage journal entries"
  on public.journal_entries for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 9. Reader Reviews
create table if not exists public.reader_reviews (
  id uuid primary key default gen_random_uuid(),
  book_id text not null references public.books(id) on delete cascade,
  reader_name text not null default 'Guest Reader' check (char_length(trim(reader_name)) between 1 and 80),
  rating int not null check (rating between 1 and 5),
  date date not null default current_date,
  comment text not null check (char_length(trim(comment)) between 2 and 2000),
  verified_borrower boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.reader_reviews enable row level security;

create policy "Public can read reviews"
  on public.reader_reviews for select
  to anon, authenticated
  using (true);

create policy "Public can post unverified reviews"
  on public.reader_reviews for insert
  to anon, authenticated
  with check (
    verified_borrower = false
    and rating between 1 and 5
    and char_length(trim(comment)) between 2 and 2000
  );

create policy "Admins can manage reviews"
  on public.reader_reviews for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete reviews"
  on public.reader_reviews for delete
  to authenticated
  using (public.is_admin());

-- 10. Contact Inquiries (Public insert, Admin-only read)
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  email text not null check (position('@' in email) > 1),
  subject text not null,
  message text not null check (char_length(trim(message)) between 2 and 4000),
  created_at timestamptz not null default now()
);

alter table public.contact_inquiries enable row level security;

create policy "Public can submit contact inquiries"
  on public.contact_inquiries for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) between 2 and 120
    and position('@' in email) > 1
    and char_length(trim(message)) between 2 and 4000
  );

create policy "Only admins can read contact inquiries"
  on public.contact_inquiries for select
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- 11. Server-Side Validated RPCs
-- ============================================================================

-- Public anonymous rental request submission with server-side fee calculation
create or replace function public.submit_rental_request(
  p_book_id text,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_duration_days int,
  p_delivery_method text,
  p_delivery_address text default null,
  p_notes text default null
)
returns table (
  id uuid,
  reference_code text,
  book_title text,
  duration_days int,
  delivery_method text,
  rental_fee int,
  delivery_fee int,
  security_deposit int,
  total_payable int,
  request_date date
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_book public.books%rowtype;
  v_settings public.library_settings%rowtype;
  v_multiplier numeric;
  v_rental_fee int;
  v_delivery_fee int;
  v_total int;
  v_customer_id uuid;
  v_customer_status text;
  v_ref text;
  v_rental_id uuid;
  v_email text;
begin
  -- Validate borrower fields
  if char_length(trim(coalesce(p_customer_name, ''))) < 2 then
    raise exception 'Full name is required.';
  end if;

  v_email := lower(trim(coalesce(p_customer_email, '')));
  if v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'A valid email address is required.';
  end if;

  if char_length(regexp_replace(coalesce(p_customer_phone, ''), '[^0-9]', '', 'g')) < 7 then
    raise exception 'A valid phone number is required.';
  end if;

  if p_delivery_method not in ('Self Pickup', 'Home Delivery') then
    raise exception 'Invalid delivery method.';
  end if;

  if p_delivery_method = 'Home Delivery' and char_length(trim(coalesce(p_delivery_address, ''))) < 5 then
    raise exception 'Delivery address is required for Home Delivery.';
  end if;

  -- Verify book exists and is available
  select * into v_book from public.books where books.id = p_book_id;
  if not found then
    raise exception 'Selected book was not found.';
  end if;
  if v_book.available_copies <= 0 or v_book.availability <> 'Available' then
    raise exception 'This book is currently unavailable for rent.';
  end if;

  -- Load library settings and verify enabled duration
  select * into v_settings from public.library_settings where library_settings.id = 'default';
  if not found then
    raise exception 'Library settings are not initialized.';
  end if;

  select (elem->>'multiplier')::numeric
  into v_multiplier
  from jsonb_array_elements(v_settings.rental_durations) as elem
  where (elem->>'days')::int = p_duration_days
    and coalesce((elem->>'enabled')::boolean, false) = true
  limit 1;

  if v_multiplier is null then
    raise exception 'Selected rental duration is not enabled.';
  end if;

  -- Compute fees server-side (rounded to nearest ₹5, matching frontend formatter)
  v_rental_fee := (round((v_book.rental_price_base * v_multiplier) / 5.0) * 5)::int;
  v_delivery_fee := case when p_delivery_method = 'Home Delivery' then v_settings.home_delivery_fee else 0 end;
  v_total := v_rental_fee + v_delivery_fee + v_book.security_deposit;

  -- Upsert customer directory entry (without creating any user account)
  select c.id, c.status into v_customer_id, v_customer_status
  from public.customers c
  where lower(c.email) = v_email;

  if v_customer_status = 'Suspended' then
    raise exception 'Borrowing privileges for this email are currently suspended.';
  end if;

  if v_customer_id is null then
    insert into public.customers (full_name, email, phone, address)
    values (
      trim(p_customer_name),
      v_email,
      trim(p_customer_phone),
      coalesce(nullif(trim(p_delivery_address), ''), '')
    )
    returning customers.id into v_customer_id;
  else
    update public.customers
    set
      full_name = trim(p_customer_name),
      phone = trim(p_customer_phone),
      address = coalesce(nullif(trim(p_delivery_address), ''), customers.address)
    where customers.id = v_customer_id;
  end if;

  v_ref := 'DDL-' || to_char(current_date, 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

  insert into public.rentals (
    reference_code,
    book_id,
    customer_id,
    customer_name,
    customer_email,
    customer_phone,
    duration_days,
    delivery_method,
    delivery_address,
    rental_fee,
    delivery_fee,
    security_deposit,
    total_payable,
    request_date,
    status,
    notes
  ) values (
    v_ref,
    v_book.id,
    v_customer_id,
    trim(p_customer_name),
    v_email,
    trim(p_customer_phone),
    p_duration_days,
    p_delivery_method,
    case when p_delivery_method = 'Home Delivery' then trim(p_delivery_address) else null end,
    v_rental_fee,
    v_delivery_fee,
    v_book.security_deposit,
    v_total,
    current_date,
    'Pending Approval',
    nullif(trim(coalesce(p_notes, '')), '')
  )
  returning rentals.id into v_rental_id;

  insert into public.payments (
    rental_id,
    reference_code,
    customer_name,
    book_title,
    rental_fee,
    delivery_fee,
    security_deposit,
    total_amount,
    payment_status,
    refund_status,
    method
  ) values (
    v_rental_id,
    v_ref,
    trim(p_customer_name),
    v_book.title,
    v_rental_fee,
    v_delivery_fee,
    v_book.security_deposit,
    v_total,
    'Pending',
    'Not Applicable',
    case when p_delivery_method = 'Self Pickup' then 'Cash on Pickup' else 'UPI' end
  );

  return query
  select
    v_rental_id,
    v_ref,
    v_book.title,
    p_duration_days,
    p_delivery_method,
    v_rental_fee,
    v_delivery_fee,
    v_book.security_deposit,
    v_total,
    current_date;
end;
$$;

revoke all on function public.submit_rental_request(text, text, text, text, int, text, text, text) from public;
grant execute on function public.submit_rental_request(text, text, text, text, int, text, text, text) to anon, authenticated;

-- Admin-only rental approval RPC (atomic copy decrement + payment update)
create or replace function public.approve_rental(p_rental_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rental public.rentals%rowtype;
  v_book public.books%rowtype;
  v_next_copies int;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Administrator access required.';
  end if;

  select * into v_rental from public.rentals where id = p_rental_id for update;
  if not found then
    raise exception 'Rental record not found.';
  end if;

  select * into v_book from public.books where id = v_rental.book_id for update;
  if not found or v_book.available_copies <= 0 then
    raise exception 'No available copies remaining for this book.';
  end if;

  v_next_copies := greatest(0, v_book.available_copies - 1);

  update public.rentals
  set
    status = 'Active',
    rental_date = current_date,
    expected_return_date = current_date + v_rental.duration_days
  where id = p_rental_id;

  update public.books
  set
    available_copies = v_next_copies,
    availability = case when v_next_copies > 0 then 'Available' else 'Currently on Loan' end
  where id = v_book.id;

  update public.payments
  set
    payment_status = 'Paid',
    refund_status = 'Held',
    paid_at = current_date
  where rental_id = p_rental_id;
end;
$$;

revoke all on function public.approve_rental(uuid) from public;
grant execute on function public.approve_rental(uuid) to authenticated;

-- Admin-only rental rejection RPC
create or replace function public.reject_rental(p_rental_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Administrator access required.';
  end if;

  update public.rentals
  set status = 'Rejected'
  where id = p_rental_id;
end;
$$;

revoke all on function public.reject_rental(uuid) from public;
grant execute on function public.reject_rental(uuid) to authenticated;

-- Admin-only book return RPC
create or replace function public.mark_rental_returned(
  p_rental_id uuid,
  p_return_condition text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rental public.rentals%rowtype;
  v_book public.books%rowtype;
  v_next_copies int;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Administrator access required.';
  end if;

  if p_return_condition not in ('Like New', 'Very Good', 'Good', 'Fair') then
    raise exception 'Invalid book condition.';
  end if;

  select * into v_rental from public.rentals where id = p_rental_id for update;
  if not found then
    raise exception 'Rental record not found.';
  end if;

  select * into v_book from public.books where id = v_rental.book_id for update;
  v_next_copies := least(v_book.total_copies, v_book.available_copies + 1);

  update public.rentals
  set
    status = 'Returned',
    actual_return_date = current_date,
    return_condition = p_return_condition
  where id = p_rental_id;

  update public.books
  set
    available_copies = v_next_copies,
    availability = case when v_next_copies > 0 then 'Available' else 'Currently on Loan' end
  where id = v_book.id;

  update public.payments
  set refund_status = 'Pending Refund'
  where rental_id = p_rental_id;
end;
$$;

revoke all on function public.mark_rental_returned(uuid, text) from public;
grant execute on function public.mark_rental_returned(uuid, text) to authenticated;

-- 12. Storage Buckets & Policies
insert into storage.buckets (id, name, public)
values ('book-covers', 'book-covers', true), ('library-media', 'library-media', true)
on conflict (id) do nothing;

create policy "Public can view library images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('book-covers', 'library-media'));

create policy "Admins can upload library images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id in ('book-covers', 'library-media') and public.is_admin());

create policy "Admins can update library images"
  on storage.objects for update
  to authenticated
  using (bucket_id in ('book-covers', 'library-media') and public.is_admin());

create policy "Admins can delete library images"
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('book-covers', 'library-media') and public.is_admin());

