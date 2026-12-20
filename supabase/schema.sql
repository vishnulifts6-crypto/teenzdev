-- ============================================================================
-- TEENZDEV — Supabase schema
-- ----------------------------------------------------------------------------
-- Run this file once in the Supabase SQL editor (Dashboard > SQL Editor).
--
-- It creates:
--   * tables for site settings, projects, services, testimonials, enquiries
--   * an admins table used by Row Level Security
--   * RLS policies: visitors read published content only, admins write
--   * a public "media" storage bucket for project and site images
--   * the admin sign-in account (teenzdev@gmail.com)
--
-- Safe to run more than once. It keeps existing data.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. Admins
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

-- Security definer so RLS policies can check membership without recursion.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon;

-- ---------------------------------------------------------------------------
-- 2. Site settings (one row: theme, content, SEO, contact details)
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  theme jsonb not null default '{}'::jsonb,
  content jsonb not null default '{}'::jsonb,
  seo jsonb not null default '{}'::jsonb,
  contact jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. Projects
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(trim(title)) > 0),
  category text not null default 'business',
  category_label text not null default 'Business',
  year text not null default '',
  summary text not null default '',
  description text not null default '',
  image_url text not null default '',
  live_url text not null default '',
  tags text[] not null default '{}',
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('published', 'draft')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 4. Services
-- ---------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(trim(title)) > 0),
  description text not null default '',
  icon text not null default 'code',
  status text not null default 'draft' check (status in ('published', 'draft')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 5. Testimonials (real client quotes only — the site never invents them)
-- ---------------------------------------------------------------------------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(trim(client_name)) > 0),
  role text not null default '',
  quote text not null check (char_length(trim(quote)) > 0),
  status text not null default 'draft' check (status in ('published', 'draft')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 6. Enquiries
-- ---------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  business text not null default '',
  project_type text not null default '',
  budget text not null default '',
  message text not null,
  status text not null default 'pending' check (status in ('pending', 'contacted', 'completed')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 7. Activity log (shown on the admin dashboard)
-- ---------------------------------------------------------------------------
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 8. updated_at triggers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

drop trigger if exists services_touch on public.services;
create trigger services_touch before update on public.services
  for each row execute function public.touch_updated_at();

drop trigger if exists testimonials_touch on public.testimonials;
create trigger testimonials_touch before update on public.testimonials
  for each row execute function public.touch_updated_at();

drop trigger if exists settings_touch on public.site_settings;
create trigger settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- 8b. Table permissions for the browser roles
-- ---------------------------------------------------------------------------
-- Row Level Security (below) decides which rows each role can touch. These
-- grants let the roles reach the tables at all. Without them every request
-- fails with "permission denied for table ...".
grant select on public.admins to authenticated;
grant select on public.site_settings to anon, authenticated;
grant select on public.projects to anon, authenticated;
grant select on public.services to anon, authenticated;
grant select on public.testimonials to anon, authenticated;
grant insert on public.enquiries to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
grant insert, update, delete on public.projects to authenticated;
grant insert, update, delete on public.services to authenticated;
grant insert, update, delete on public.testimonials to authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant select, insert on public.activity_log to authenticated;

-- ---------------------------------------------------------------------------
-- 9. Row Level Security
-- ---------------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.site_settings enable row level security;
alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.testimonials enable row level security;
alter table public.enquiries enable row level security;
alter table public.activity_log enable row level security;

-- Admins table: an admin may read their own row.
drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- Site settings: public read, admin write.
drop policy if exists "settings public read" on public.site_settings;
create policy "settings public read" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "settings admin write" on public.site_settings;
create policy "settings admin write" on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Projects: visitors see published rows, admins see and change everything.
drop policy if exists "projects public read" on public.projects;
create policy "projects public read" on public.projects
  for select to anon, authenticated using (status = 'published');

drop policy if exists "projects admin read" on public.projects;
create policy "projects admin read" on public.projects
  for select to authenticated using (public.is_admin());

drop policy if exists "projects admin write" on public.projects;
create policy "projects admin write" on public.projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Services
drop policy if exists "services public read" on public.services;
create policy "services public read" on public.services
  for select to anon, authenticated using (status = 'published');

drop policy if exists "services admin read" on public.services;
create policy "services admin read" on public.services
  for select to authenticated using (public.is_admin());

drop policy if exists "services admin write" on public.services;
create policy "services admin write" on public.services
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Testimonials
drop policy if exists "testimonials public read" on public.testimonials;
create policy "testimonials public read" on public.testimonials
  for select to anon, authenticated using (status = 'published');

drop policy if exists "testimonials admin read" on public.testimonials;
create policy "testimonials admin read" on public.testimonials
  for select to authenticated using (public.is_admin());

drop policy if exists "testimonials admin write" on public.testimonials;
create policy "testimonials admin write" on public.testimonials
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Enquiries: anyone may send one, only admins may read, update or delete.
drop policy if exists "enquiries insert public" on public.enquiries;
create policy "enquiries insert public" on public.enquiries
  for insert to anon, authenticated
  with check (
    char_length(trim(name)) between 2 and 120
    and email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'
    and char_length(trim(message)) between 10 and 5000
  );

drop policy if exists "enquiries admin read" on public.enquiries;
create policy "enquiries admin read" on public.enquiries
  for select to authenticated using (public.is_admin());

drop policy if exists "enquiries admin update" on public.enquiries;
create policy "enquiries admin update" on public.enquiries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "enquiries admin delete" on public.enquiries;
create policy "enquiries admin delete" on public.enquiries
  for delete to authenticated using (public.is_admin());

-- Activity log: admin only.
drop policy if exists "activity admin read" on public.activity_log;
create policy "activity admin read" on public.activity_log
  for select to authenticated using (public.is_admin());

drop policy if exists "activity admin insert" on public.activity_log;
create policy "activity admin insert" on public.activity_log
  for insert to authenticated with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 10. Storage: public "media" bucket, admin-only writes
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');

drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- ---------------------------------------------------------------------------
-- 11. Seed the single settings row with the current live values
-- ---------------------------------------------------------------------------
insert into public.site_settings (id, theme, content, seo, contact)
values (
  1,
  '{"bg":"#0b0c10","surface":"#171922","text":"#f5f5f7","muted":"#a1a1aa","accent":"#9b83ff","secondary":"#f5f5f7"}'::jsonb,
  '{"hero_headline":"We Build\nDigital Experiences\nThat Matter.","hero_description":"From creative websites to powerful digital solutions, we transform ideas into meaningful online experiences.","tagline":"Young Minds. Big Digital Ideas.","about_heading":"Small studio energy. Senior attention to every detail.","about_text":"You work directly with the people who design and build your site. No handoffs, no ticket queues and no work that is hard to maintain later.","cta_primary_label":"Start a project","cta_primary_url":"contact.html","cta_secondary_label":"Explore our work","cta_secondary_url":"work.html","hero_image_url":""}'::jsonb,
  '{"default_title":"TEENZDEV — Web Development Studio for Modern Brands","default_description":"TEENZDEV is an independent web development studio building modern websites, e-commerce experiences and digital products. Young minds, big digital ideas.","favicon_url":"assets/icons/favicon.png","og_image_url":"assets/images/og-cover.png"}'::jsonb,
  '{"email":"teenzdev@gmail.com","whatsapp":"8072897285","instagram":"https://www.instagram.com/teenz.dev"}'::jsonb
)
on conflict (id) do nothing;

-- Replace old placeholder contact values on an existing row.
update public.site_settings
set contact = '{"email":"teenzdev@gmail.com","whatsapp":"8072897285","instagram":"https://www.instagram.com/teenz.dev"}'::jsonb
where id = 1
  and (contact->>'email' = 'hello@teenzdev.com' or coalesce(contact->>'whatsapp', '') = '');

-- ---------------------------------------------------------------------------
-- 12. First admin account (created if missing, password set if present)
-- ---------------------------------------------------------------------------
-- Change the email and password below before you run this on a live project.
do $$
declare
  admin_email text := 'teenzdev@gmail.com';
  admin_password text := '66666666';
  uid uuid;
begin
  select id into uid from auth.users where email = admin_email;

  if uid is null then
    uid := gen_random_uuid();
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at
    ) values (
      uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      admin_email, crypt(admin_password, gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
      now(), now()
    );
  else
    update auth.users
    set encrypted_password = crypt(admin_password, gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        updated_at = now()
    where id = uid;
  end if;

  insert into auth.identities (
    id, user_id, identity_data, provider, provider_id,
    last_sign_in_at, created_at, updated_at
  )
  select gen_random_uuid(), uid,
    jsonb_build_object('sub', uid::text, 'email', admin_email, 'email_verified', true, 'phone_verified', false),
    'email', uid::text, now(), now(), now()
  where not exists (
    select 1 from auth.identities where user_id = uid and provider = 'email'
  );

  insert into public.admins (user_id, email)
  values (uid, admin_email)
  on conflict (user_id) do update set email = excluded.email;
end $$;
