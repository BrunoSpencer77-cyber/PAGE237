-- =====================================================================
-- PAGE_237 : schéma Supabase (remplace Firebase Auth + Firestore)
-- À exécuter UNE fois : Supabase > SQL Editor > New query > coller > Run.
-- Remplace 'brunospencer77@gmail.com' plus bas si ton email Super Admin change.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) PROFILS (1 ligne par compte de connexion)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text,
  display_name  text,
  phone_number  text,
  photo_url     text,
  provider      text,
  role          text not null default 'CLIENT'
                check (role in ('CLIENT', 'PROFESSIONAL', 'ADMIN', 'SUPER_ADMIN')),
  created_at    timestamptz not null default now(),
  last_login    timestamptz not null default now()
);

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('CLIENT', 'PROFESSIONAL', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN'));

alter table public.profiles enable row level security;

-- Le Super Admin est reconnu par son rôle enregistré en base (jamais par le navigateur).
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'SUPER_ADMIN'
  );
$$;

-- Création automatique du profil à chaque nouveau compte.
-- Le rôle est TOUJOURS 'CLIENT', sauf pour l'email Super Admin dont l'adresse est confirmée.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  assigned_role text := 'CLIENT';
begin
  if lower(coalesce(new.email, '')) = 'brunospencer77@gmail.com'
     and new.email_confirmed_at is not null then
    assigned_role := 'SUPER_ADMIN';
  end if;

  insert into public.profiles (id, email, display_name, phone_number, photo_url, provider, role)
  values (
    new.id,
    lower(new.email),
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(coalesce(new.email, ''), '@', 1),
      'Utilisateur PAGE_237'
    ),
    new.phone,
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    new.raw_app_meta_data ->> 'provider',
    assigned_role
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Promotion Super Admin au moment où l'email est CONFIRMÉ (évite l'usurpation de l'adresse).
create or replace function public.promote_super_admin_on_confirm()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email_confirmed_at is not null
     and old.email_confirmed_at is null
     and lower(coalesce(new.email, '')) = 'brunospencer77@gmail.com' then
    perform set_config('app.allow_role_change', 'on', true);
    update public.profiles set role = 'SUPER_ADMIN' where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_confirmed on auth.users;
create trigger on_auth_user_confirmed
  after update of email_confirmed_at on auth.users
  for each row execute function public.promote_super_admin_on_confirm();

-- Un utilisateur ne peut JAMAIS modifier son propre rôle (ni son id / email).
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('app.allow_role_change', true) = 'on' then
    return new;
  end if;
  if auth.uid() is not null and not public.is_super_admin() then
    if new.role is distinct from old.role
       or new.id is distinct from old.id
       or new.email is distinct from old.email then
      raise exception 'Modification du rôle ou de l''identité interdite.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_columns on public.profiles;
create trigger protect_profile_columns
  before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- Passage CLIENT -> PROFESSIONAL au moment de créer sa 1ère entreprise (seule promotion permise).
create or replace function public.become_professional()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  existing_role text;
begin
  if auth.uid() is null then
    raise exception 'Connexion requise.';
  end if;
  select role into existing_role from public.profiles where id = auth.uid();
  if existing_role = 'CLIENT' then
    perform set_config('app.allow_role_change', 'on', true);
    update public.profiles set role = 'PROFESSIONAL' where id = auth.uid();
    return 'PROFESSIONAL';
  end if;
  return existing_role;
end;
$$;

revoke all on function public.become_professional() from public, anon;
grant execute on function public.become_professional() to authenticated;

drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select using (id = auth.uid() or public.is_super_admin());

drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles
  for update using (id = auth.uid() or public.is_super_admin())
  with check (id = auth.uid() or public.is_super_admin());

drop policy if exists "profiles_delete" on public.profiles;
create policy "profiles_delete" on public.profiles
  for delete using (public.is_super_admin());
-- (pas de policy INSERT : seuls les triggers ci-dessus créent les profils)

-- ---------------------------------------------------------------------
-- 2) CONVERSATIONS + MESSAGES (messagerie client <-> professionnel)
-- ---------------------------------------------------------------------
create table if not exists public.conversations (
  id                  uuid primary key default gen_random_uuid(),
  participant_ids     text[] not null check (cardinality(participant_ids) = 2),
  participant_names   jsonb not null default '{}'::jsonb,
  participant_avatars jsonb not null default '{}'::jsonb,
  participant_roles   jsonb not null default '{}'::jsonb,
  professional_id     text,
  last_message_text   text not null default '',
  last_message_at     timestamptz not null default now(),
  unread_count        integer not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists conversations_participants_idx
  on public.conversations using gin (participant_ids);

create table if not exists public.messages (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references public.conversations(id) on delete cascade,
  sender_id        text not null,
  sender_name      text not null default '',
  text             text not null check (char_length(text) between 1 and 5000),
  created_at       timestamptz not null default now()
);

create index if not exists messages_conversation_idx
  on public.messages (conversation_id, created_at);

alter table public.conversations enable row level security;
alter table public.messages enable row level security;

create or replace function public.is_participant(conv_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversations c
    where c.id = conv_id and auth.uid()::text = any (c.participant_ids)
  );
$$;

drop policy if exists "conversations_select" on public.conversations;
create policy "conversations_select" on public.conversations
  for select using (auth.uid()::text = any (participant_ids) or public.is_super_admin());

drop policy if exists "conversations_insert" on public.conversations;
create policy "conversations_insert" on public.conversations
  for insert with check (auth.uid()::text = any (participant_ids));

drop policy if exists "conversations_update" on public.conversations;
create policy "conversations_update" on public.conversations
  for update using (auth.uid()::text = any (participant_ids))
  with check (auth.uid()::text = any (participant_ids));

drop policy if exists "conversations_delete" on public.conversations;
create policy "conversations_delete" on public.conversations
  for delete using (public.is_super_admin());

-- Un participant peut seulement mettre à jour l'aperçu du fil, jamais les participants/identités.
create or replace function public.protect_conversation_columns()
returns trigger
language plpgsql
as $$
begin
  if new.participant_ids is distinct from old.participant_ids
     or new.participant_names is distinct from old.participant_names
     or new.participant_avatars is distinct from old.participant_avatars
     or new.participant_roles is distinct from old.participant_roles
     or new.professional_id is distinct from old.professional_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Modification des participants interdite.';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_conversation_columns on public.conversations;
create trigger protect_conversation_columns
  before update on public.conversations
  for each row execute function public.protect_conversation_columns();

drop policy if exists "messages_select" on public.messages;
create policy "messages_select" on public.messages
  for select using (public.is_participant(conversation_id) or public.is_super_admin());

drop policy if exists "messages_insert" on public.messages;
create policy "messages_insert" on public.messages
  for insert with check (
    public.is_participant(conversation_id)
    and sender_id = auth.uid()::text
  );
-- (pas de policy UPDATE / DELETE : un message envoyé ne se modifie pas)

-- Temps réel (le chat se met à jour sans recharger la page).
do $$
begin
  begin
    alter publication supabase_realtime add table public.conversations;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.messages;
  exception when duplicate_object then null;
  end;
end $$;

-- ---------------------------------------------------------------------
-- 3) RÉPONSES DES PROFESSIONNELS AUX AVIS
-- ---------------------------------------------------------------------
create table if not exists public.review_replies (
  id             uuid primary key default gen_random_uuid(),
  review_id      text not null,
  reply          text not null check (char_length(reply) between 1 and 2000),
  responder_uid  text not null,
  responder_name text not null default '',
  created_at     timestamptz not null default now()
);

alter table public.review_replies enable row level security;

drop policy if exists "review_replies_select" on public.review_replies;
create policy "review_replies_select" on public.review_replies
  for select using (true);

drop policy if exists "review_replies_insert" on public.review_replies;
create policy "review_replies_insert" on public.review_replies
  for insert with check (responder_uid = auth.uid()::text);

drop policy if exists "review_replies_update" on public.review_replies;
create policy "review_replies_update" on public.review_replies
  for update using (responder_uid = auth.uid()::text or public.is_super_admin())
  with check (responder_uid = auth.uid()::text or public.is_super_admin());

drop policy if exists "review_replies_delete" on public.review_replies;
create policy "review_replies_delete" on public.review_replies
  for delete using (responder_uid = auth.uid()::text or public.is_super_admin());

-- ---------------------------------------------------------------------
-- 4) DEMANDES D'ASSISTANCE (professionnel -> Super Admin)
-- ---------------------------------------------------------------------
create table if not exists public.assistances (
  id              uuid primary key default gen_random_uuid(),
  from_uid        text not null,
  sender_name     text,
  sender_email    text,
  sender_phone    text,
  entreprise_id   text,
  entreprise_name text,
  category        text,
  subject         text,
  message         text,
  statut          text not null default 'en_attente',
  abonnement      text,
  created_at      timestamptz not null default now()
);

alter table public.assistances enable row level security;

drop policy if exists "assistances_select" on public.assistances;
create policy "assistances_select" on public.assistances
  for select using (from_uid = auth.uid()::text or public.is_super_admin());

drop policy if exists "assistances_insert" on public.assistances;
create policy "assistances_insert" on public.assistances
  for insert with check (from_uid = auth.uid()::text and statut = 'en_attente');

drop policy if exists "assistances_update" on public.assistances;
create policy "assistances_update" on public.assistances
  for update using (public.is_super_admin()) with check (public.is_super_admin());

drop policy if exists "assistances_delete" on public.assistances;
create policy "assistances_delete" on public.assistances
  for delete using (public.is_super_admin());

-- =====================================================================
-- FIN. Étape manuelle conseillée si ton compte existe déjà (déjà confirmé) :
--   update public.profiles set role = 'SUPER_ADMIN'
--   where email = 'brunospencer77@gmail.com';
-- (à lancer UNE fois, depuis l'éditeur SQL, après ta première connexion)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 5) DONNÉES MÉTIER PAGE237 (tables PostgreSQL pour l'application)
-- Les colonnes `data` conservent les champs secondaires du modèle React.
-- Les rôles d'accès et les identifiants restent dans des colonnes dédiées.
-- ---------------------------------------------------------------------

create table if not exists public.categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  icon_name text not null default '',
  description text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.professionals (
  id text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  slug text not null unique,
  category text not null,
  city text not null default '',
  verification_status text not null default 'NOT_SUBMITTED',
  is_verified boolean not null default false,
  is_active boolean not null default true,
  is_suspended boolean not null default false,
  suspended_reason text,
  plan_tier text not null default 'free',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists professionals_owner_idx on public.professionals(user_id);
create index if not exists professionals_directory_idx on public.professionals(city, category, is_active, is_suspended);

create table if not exists public.services (
  id text primary key default gen_random_uuid()::text,
  professional_id text not null references public.professionals(id) on delete cascade,
  title text not null,
  category text not null default '',
  price_xaf numeric(14,2) not null default 0 check (price_xaf >= 0),
  duration_minutes integer not null default 0 check (duration_minutes >= 0),
  is_hidden_by_admin boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists services_professional_idx on public.services(professional_id);

create table if not exists public.establishments (
  id text primary key default gen_random_uuid()::text,
  professional_id text not null references public.professionals(id) on delete cascade,
  name text not null,
  city text not null default '',
  neighborhood text not null default '',
  address text not null default '',
  phone text not null default '',
  is_primary boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id text primary key default gen_random_uuid()::text,
  client_id uuid not null references public.profiles(id) on delete restrict,
  professional_id text not null references public.professionals(id) on delete restrict,
  service_id text,
  service_name text not null default '',
  booking_date date not null,
  booking_time time not null,
  client_name text not null default '',
  client_phone text not null default '',
  status text not null default 'PENDING' check (status in ('PENDING','ACCEPTED','REJECTED','CANCELLED','COMPLETED')),
  payment_status text not null default 'UNPAID' check (payment_status in ('UNPAID','PAID_DEPOSIT','PAID_FULL')),
  payment_method text check (payment_method in ('ORANGE_MONEY','MTN_MOMO','CASH')),
  paid_amount_xaf numeric(14,2) not null default 0 check (paid_amount_xaf >= 0),
  transaction_ref text,
  notes text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bookings_client_idx on public.bookings(client_id, created_at desc);
create index if not exists bookings_professional_idx on public.bookings(professional_id, booking_date, booking_time);

create table if not exists public.quote_requests (
  id text primary key default gen_random_uuid()::text,
  client_id uuid not null references public.profiles(id) on delete restrict,
  professional_id text not null references public.professionals(id) on delete cascade,
  service_title text not null default '',
  description text not null default '',
  budget_xaf numeric(14,2) check (budget_xaf is null or budget_xaf >= 0),
  client_name text not null default '',
  client_phone text not null default '',
  client_email text,
  status text not null default 'PENDING' check (status in ('PENDING','ANSWERED','CLOSED')),
  reply_notes text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id text primary key default gen_random_uuid()::text,
  client_id uuid not null references public.profiles(id) on delete restrict,
  professional_id text not null references public.professionals(id) on delete cascade,
  client_name text not null default '',
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  status text not null default 'PENDING' check (status in ('APPROVED','PENDING','FLAGGED','HIDDEN')),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists reviews_professional_idx on public.reviews(professional_id, status, created_at desc);

create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  professional_id text not null references public.professionals(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, professional_id)
);
create table if not exists public.favorite_posts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists public.subscriptions (
  id text primary key default gen_random_uuid()::text,
  professional_id text not null references public.professionals(id) on delete cascade,
  plan_id text not null,
  plan_name text not null,
  duration text not null check (duration in ('MONTHLY','QUARTERLY','ANNUAL')),
  amount_xaf numeric(14,2) not null check (amount_xaf >= 0),
  currency text not null default 'XAF',
  start_date timestamptz not null,
  end_date timestamptz not null,
  grace_period_end_date timestamptz not null,
  status text not null default 'ACTIVE' check (status in ('ACTIVE','GRACE_PERIOD','SUSPENDED','EXPIRED')),
  payment_status text not null default 'PENDING' check (payment_status in ('PENDING','PAID','FAILED')),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id text primary key default gen_random_uuid()::text,
  reference text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  professional_id text references public.professionals(id) on delete set null,
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null default 'XAF',
  payment_method text not null check (payment_method in ('MTN_MOMO','ORANGE_MONEY','CASH','BANK_TRANSFER')),
  status text not null default 'PENDING' check (status in ('PENDING','COMPLETED','FAILED','REFUNDED')),
  provider_reference text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists transactions_user_idx on public.transactions(user_id, created_at desc);

create table if not exists public.invoices (
  id text primary key default gen_random_uuid()::text,
  invoice_number text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  professional_id text references public.professionals(id) on delete set null,
  booking_id text references public.bookings(id) on delete set null,
  recipient_name text not null,
  description text not null default '',
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null default 'XAF',
  status text not null default 'UNPAID' check (status in ('PAID','UNPAID','CANCELLED')),
  payment_method text check (payment_method in ('ORANGE_MONEY','MTN_MOMO','CASH','CARD')),
  consumed_status text not null default 'NON_CONSOMME' check (consumed_status in ('NON_CONSOMME','CONSOMME')),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.advertising_campaigns (
  id text primary key default gen_random_uuid()::text,
  professional_id text not null references public.professionals(id) on delete cascade,
  title text not null,
  placement text not null check (placement in ('HERO','CATEGORY_TOP','SIDEBAR')),
  start_date timestamptz not null,
  end_date timestamptz not null,
  price_xaf numeric(14,2) not null default 0 check (price_xaf >= 0),
  status text not null default 'PENDING_APPROVAL' check (status in ('PENDING_APPROVAL','ACTIVE','PAUSED','EXPIRED','REJECTED')),
  clicks_count bigint not null default 0,
  impressions_count bigint not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.click_statistics (
  id uuid primary key default gen_random_uuid(),
  professional_id text references public.professionals(id) on delete set null,
  event_type text not null check (event_type in ('view','visit','phone_click','whatsapp_click','website_click','booking_click')),
  status text not null default 'VALID' check (status in ('VALID','SUSPECT','EXCLUDED')),
  risk_score numeric(5,2) not null default 0,
  reasons jsonb not null default '[]'::jsonb,
  user_agent text,
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.moderation_reports (
  id text primary key default gen_random_uuid()::text,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('PROFESSIONAL','REVIEW','MESSAGE')),
  target_id text not null,
  reason text not null,
  status text not null default 'PENDING' check (status in ('PENDING','IN_REVIEW','ACTION_TAKEN','DISMISSED')),
  decision_notes text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.hero_slides (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  city text not null default '',
  region text not null default '',
  image_url text not null default '',
  active boolean not null default false,
  sort_order integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.broadcast_messages (
  id text primary key default gen_random_uuid()::text,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  content text not null,
  target_role text not null default 'ALL' check (target_role in ('ALL','CLIENT','PROFESSIONAL','MODERATOR','ADMIN')),
  type text not null default 'INFO' check (type in ('INFO','IMPORTANT','PROMO','URGENT','ANNOUNCEMENT')),
  read_by uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references public.profiles(id) on delete cascade,
  pro_id text references public.professionals(id) on delete set null,
  subject text not null,
  priority text not null default 'NORMALE' check (priority in ('BASSE','NORMALE','URGENTE','BLOQUANTE')),
  category text not null default 'AUTRE' check (category in ('VERIFICATION_CNI','ABONNEMENT','MULTIENTREPRISE','TECHNIQUE','AUTRE')),
  message text not null,
  status text not null default 'PENDING' check (status in ('PENDING','IN_PROGRESS','RESOLVED','CLOSED')),
  admin_reply text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  replied_at timestamptz
);

create table if not exists public.weekly_platform_feedback (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  satisfaction_score text not null check (satisfaction_score in ('EXCELLENT','BIEN','MOYEN','A_AMELIORER')),
  aspects_liked jsonb not null default '[]'::jsonb,
  improvements_wanted jsonb not null default '[]'::jsonb,
  comment text not null default '',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Correspondance d'identifiants pour les imports depuis Firebase.
-- Cette table ne copie aucune donnée à elle seule; les imports se font côté serveur.
create table if not exists public.legacy_id_map (
  source text not null default 'firebase',
  entity_type text not null,
  legacy_id text not null,
  new_id text not null,
  migrated_at timestamptz not null default now(),
  primary key (source, entity_type, legacy_id)
);

create or replace function public.has_admin_access()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('MODERATOR','ADMIN','SUPER_ADMIN')
  );
$$;

create or replace function public.owns_professional(pro_id text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.professionals
    where id = pro_id and user_id = auth.uid()
  );
$$;

-- Les propriétaires peuvent modifier leur fiche, mais pas s'auto-vérifier,
-- se dé-suspendre ou s'attribuer un abonnement/contrat privilégié.
create or replace function public.guard_professional_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  protected_key text;
begin
  if public.has_admin_access() or auth.role() = 'service_role' then
    return new;
  end if;
  if new.user_id is distinct from old.user_id
     or new.is_verified is distinct from old.is_verified
     or new.is_suspended is distinct from old.is_suspended
     or new.verification_status is distinct from old.verification_status
     or new.plan_tier is distinct from old.plan_tier then
    raise exception 'Modification d''un statut professionnel réservé à l''administration.';
  end if;
  foreach protected_key in array array[
    'isVerified','isSuspended','verificationStatus','verificationDecisionReason',
    'kycApprovalStatus','kycApprovedByAdmin','verificationFeePaid','verificationPaymentRef',
    'verifiedAt','verifiedExpiresAt','approvalQueueStatus','planTier','planExpiresAt',
    'subscriptionTier','contractStatus','contractCommissionRate','contractSalesTotalXAF',
    'contractCommissionOwedXAF','contractCommissionPaidXAF'
  ] loop
    if new.data -> protected_key is distinct from old.data -> protected_key then
      raise exception 'Modification d''un champ professionnel réservé à l''administration.';
    end if;
  end loop;
  return new;
end;
$$;

drop trigger if exists guard_professional_update on public.professionals;
create trigger guard_professional_update before update on public.professionals
  for each row execute function public.guard_professional_update();

-- Les clients peuvent annuler, les professionnels peuvent répondre aux demandes;
-- aucun participant ne peut modifier les identités ou les informations de paiement.
create or replace function public.guard_booking_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.has_admin_access() or auth.role() = 'service_role' then
    return new;
  end if;
  if new.client_id is distinct from old.client_id
     or new.professional_id is distinct from old.professional_id
     or new.service_id is distinct from old.service_id
     or new.created_at is distinct from old.created_at
     or new.payment_status is distinct from old.payment_status
     or new.payment_method is distinct from old.payment_method
     or new.paid_amount_xaf is distinct from old.paid_amount_xaf
     or new.transaction_ref is distinct from old.transaction_ref then
    raise exception 'Modification de l''identité ou du paiement d''une réservation interdite.';
  end if;
  if old.client_id = auth.uid() then
    if new.status not in (old.status, 'CANCELLED') then
      raise exception 'Un client peut uniquement annuler sa réservation.';
    end if;
  elsif public.owns_professional(old.professional_id) then
    if new.status not in (old.status, 'ACCEPTED', 'REJECTED', 'COMPLETED') then
      raise exception 'Transition de réservation interdite.';
    end if;
  else
    raise exception 'Modification de réservation interdite.';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_booking_update on public.bookings;
create trigger guard_booking_update before update on public.bookings
  for each row execute function public.guard_booking_update();

create or replace function public.guard_quote_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.has_admin_access() or auth.role() = 'service_role' then
    return new;
  end if;
  if new.client_id is distinct from old.client_id
     or new.professional_id is distinct from old.professional_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Modification de l''identité d''une demande de devis interdite.';
  end if;
  if old.client_id = auth.uid() then
    if new.status not in (old.status, 'CLOSED') then
      raise exception 'Un client peut uniquement fermer sa demande de devis.';
    end if;
  elsif public.owns_professional(old.professional_id) then
    if new.status not in (old.status, 'ANSWERED', 'CLOSED') then
      raise exception 'Transition de demande de devis interdite.';
    end if;
  else
    raise exception 'Modification de demande de devis interdite.';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_quote_update on public.quote_requests;
create trigger guard_quote_update before update on public.quote_requests
  for each row execute function public.guard_quote_update();

-- Active les RLS sur toutes les tables métier ajoutées ci-dessus.
alter table public.categories enable row level security;
alter table public.professionals enable row level security;
alter table public.services enable row level security;
alter table public.establishments enable row level security;
alter table public.bookings enable row level security;
alter table public.quote_requests enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.favorite_posts enable row level security;
alter table public.subscriptions enable row level security;
alter table public.transactions enable row level security;
alter table public.invoices enable row level security;
alter table public.advertising_campaigns enable row level security;
alter table public.click_statistics enable row level security;
alter table public.moderation_reports enable row level security;
alter table public.audit_logs enable row level security;
alter table public.hero_slides enable row level security;
alter table public.broadcast_messages enable row level security;
alter table public.support_tickets enable row level security;
alter table public.weekly_platform_feedback enable row level security;
alter table public.platform_settings enable row level security;
alter table public.legacy_id_map enable row level security;

drop policy if exists categories_public_read on public.categories;
create policy categories_public_read on public.categories for select using (active or public.has_admin_access());
drop policy if exists categories_admin_manage on public.categories;
create policy categories_admin_manage on public.categories for all using (public.has_admin_access()) with check (public.has_admin_access());

drop policy if exists professionals_directory_read on public.professionals;
create policy professionals_directory_read on public.professionals for select using
  ((is_active and not is_suspended) or user_id = auth.uid() or public.has_admin_access());
drop policy if exists professionals_owner_insert on public.professionals;
create policy professionals_owner_insert on public.professionals for insert with check
  (user_id = auth.uid() or public.has_admin_access());
drop policy if exists professionals_owner_update on public.professionals;
create policy professionals_owner_update on public.professionals for update using
  (user_id = auth.uid() or public.has_admin_access()) with check
  (user_id = auth.uid() or public.has_admin_access());
drop policy if exists professionals_owner_delete on public.professionals;
create policy professionals_owner_delete on public.professionals for delete using
  (user_id = auth.uid() or public.has_admin_access());

drop policy if exists services_public_read on public.services;
create policy services_public_read on public.services for select using
  (exists (select 1 from public.professionals p where p.id = professional_id and p.is_active and not p.is_suspended)
   or public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists services_owner_insert on public.services;
create policy services_owner_insert on public.services for insert with check
  (public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists services_owner_update on public.services;
create policy services_owner_update on public.services for update using
  (public.owns_professional(professional_id) or public.has_admin_access()) with check
  (public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists services_owner_delete on public.services;
create policy services_owner_delete on public.services for delete using
  (public.owns_professional(professional_id) or public.has_admin_access());

drop policy if exists establishments_owner_read on public.establishments;
create policy establishments_owner_read on public.establishments for select using
  (public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists establishments_owner_insert on public.establishments;
create policy establishments_owner_insert on public.establishments for insert with check
  (public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists establishments_owner_update on public.establishments;
create policy establishments_owner_update on public.establishments for update using
  (public.owns_professional(professional_id) or public.has_admin_access()) with check
  (public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists establishments_owner_delete on public.establishments;
create policy establishments_owner_delete on public.establishments for delete using
  (public.owns_professional(professional_id) or public.has_admin_access());

drop policy if exists bookings_participant_read on public.bookings;
create policy bookings_participant_read on public.bookings for select using
  (client_id = auth.uid() or public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists bookings_client_insert on public.bookings;
create policy bookings_client_insert on public.bookings for insert with check
  (client_id = auth.uid() and status = 'PENDING' and payment_status = 'UNPAID'
   and payment_method is null and paid_amount_xaf = 0 and transaction_ref is null);
drop policy if exists bookings_participant_update on public.bookings;
create policy bookings_participant_update on public.bookings for update using
  (client_id = auth.uid() or public.owns_professional(professional_id) or public.has_admin_access()) with check
  (client_id = auth.uid() or public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists bookings_admin_delete on public.bookings;
create policy bookings_admin_delete on public.bookings for delete using (public.has_admin_access());

drop policy if exists quotes_participant_read on public.quote_requests;
create policy quotes_participant_read on public.quote_requests for select using
  (client_id = auth.uid() or public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists quotes_client_insert on public.quote_requests;
create policy quotes_client_insert on public.quote_requests for insert with check
  (client_id = auth.uid() and status = 'PENDING');
drop policy if exists quotes_participant_update on public.quote_requests;
create policy quotes_participant_update on public.quote_requests for update using
  (client_id = auth.uid() or public.owns_professional(professional_id) or public.has_admin_access()) with check
  (client_id = auth.uid() or public.owns_professional(professional_id) or public.has_admin_access());

drop policy if exists reviews_public_read on public.reviews;
create policy reviews_public_read on public.reviews for select using
  (status = 'APPROVED' or client_id = auth.uid() or public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists reviews_client_insert on public.reviews;
create policy reviews_client_insert on public.reviews for insert with check
  (client_id = auth.uid() and status = 'PENDING');
drop policy if exists reviews_admin_update on public.reviews;
create policy reviews_admin_update on public.reviews for update using (public.has_admin_access()) with check (public.has_admin_access());
drop policy if exists reviews_admin_delete on public.reviews;
create policy reviews_admin_delete on public.reviews for delete using (public.has_admin_access());

-- Seul le professionnel lié à l'avis (ou un administrateur) peut répondre.
drop policy if exists "review_replies_insert" on public.review_replies;
create policy "review_replies_insert" on public.review_replies for insert with check (
  responder_uid = auth.uid()::text
  and (
    exists (
      select 1 from public.reviews r
      where r.id = review_id and public.owns_professional(r.professional_id)
    )
    or public.has_admin_access()
  )
);

drop policy if exists favorites_owner_all on public.favorites;
create policy favorites_owner_all on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists favorite_posts_owner_all on public.favorite_posts;
create policy favorite_posts_owner_all on public.favorite_posts for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists subscriptions_owner_read on public.subscriptions;
create policy subscriptions_owner_read on public.subscriptions for select using
  (public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists subscriptions_admin_manage on public.subscriptions;
create policy subscriptions_admin_manage on public.subscriptions for all using (public.has_admin_access()) with check (public.has_admin_access());

drop policy if exists transactions_owner_read on public.transactions;
create policy transactions_owner_read on public.transactions for select using
  (user_id = auth.uid() or (professional_id is not null and public.owns_professional(professional_id)) or public.has_admin_access());
drop policy if exists transactions_pending_insert on public.transactions;
create policy transactions_pending_insert on public.transactions for insert with check
  (user_id = auth.uid() and status = 'PENDING' and provider_reference is null);
drop policy if exists transactions_admin_update on public.transactions;
create policy transactions_admin_update on public.transactions for update using (public.has_admin_access()) with check (public.has_admin_access());

drop policy if exists invoices_owner_read on public.invoices;
create policy invoices_owner_read on public.invoices for select using
  (user_id = auth.uid() or public.has_admin_access());
drop policy if exists invoices_admin_manage on public.invoices;
create policy invoices_admin_manage on public.invoices for all using (public.has_admin_access()) with check (public.has_admin_access());

drop policy if exists campaigns_public_read on public.advertising_campaigns;
create policy campaigns_public_read on public.advertising_campaigns for select using
  (status = 'ACTIVE' or public.owns_professional(professional_id) or public.has_admin_access());
drop policy if exists campaigns_owner_insert on public.advertising_campaigns;
create policy campaigns_owner_insert on public.advertising_campaigns for insert with check
  (public.owns_professional(professional_id) and status = 'PENDING_APPROVAL');
drop policy if exists campaigns_admin_update on public.advertising_campaigns;
create policy campaigns_admin_update on public.advertising_campaigns for update using
  (public.has_admin_access()) with check (public.has_admin_access());
drop policy if exists campaigns_admin_delete on public.advertising_campaigns;
create policy campaigns_admin_delete on public.advertising_campaigns for delete using (public.has_admin_access());

drop policy if exists click_statistics_admin_read on public.click_statistics;
create policy click_statistics_admin_read on public.click_statistics for select using (public.has_admin_access());
drop policy if exists click_statistics_auth_insert on public.click_statistics;
create policy click_statistics_auth_insert on public.click_statistics for insert with check
  (actor_id = auth.uid() or public.has_admin_access());

drop policy if exists reports_owner_read on public.moderation_reports;
create policy reports_owner_read on public.moderation_reports for select using
  (reporter_id = auth.uid() or public.has_admin_access());
drop policy if exists reports_owner_insert on public.moderation_reports;
create policy reports_owner_insert on public.moderation_reports for insert with check
  (reporter_id = auth.uid() and status = 'PENDING');
drop policy if exists reports_admin_update on public.moderation_reports;
create policy reports_admin_update on public.moderation_reports for update using (public.has_admin_access()) with check (public.has_admin_access());
drop policy if exists reports_admin_delete on public.moderation_reports;
create policy reports_admin_delete on public.moderation_reports for delete using (public.has_admin_access());

drop policy if exists audit_logs_admin_read on public.audit_logs;
create policy audit_logs_admin_read on public.audit_logs for select using (public.has_admin_access());
drop policy if exists audit_logs_admin_insert on public.audit_logs;
create policy audit_logs_admin_insert on public.audit_logs for insert with check
  (admin_id = auth.uid() and public.has_admin_access());

drop policy if exists hero_slides_public_read on public.hero_slides;
create policy hero_slides_public_read on public.hero_slides for select using (active or public.has_admin_access());
drop policy if exists hero_slides_admin_manage on public.hero_slides;
create policy hero_slides_admin_manage on public.hero_slides for all using (public.has_admin_access()) with check (public.has_admin_access());

drop policy if exists broadcasts_target_read on public.broadcast_messages;
create policy broadcasts_target_read on public.broadcast_messages for select using (
  public.has_admin_access()
  or target_role = 'ALL'
  or target_role = (select p.role from public.profiles p where p.id = auth.uid())
);
drop policy if exists broadcasts_admin_manage on public.broadcast_messages;
create policy broadcasts_admin_manage on public.broadcast_messages for all using (public.has_admin_access()) with check (public.has_admin_access());

drop policy if exists tickets_owner_read on public.support_tickets;
create policy tickets_owner_read on public.support_tickets for select using (user_id = auth.uid() or public.has_admin_access());
drop policy if exists tickets_owner_insert on public.support_tickets;
create policy tickets_owner_insert on public.support_tickets for insert with check (user_id = auth.uid() and status = 'PENDING');
drop policy if exists tickets_admin_update on public.support_tickets;
create policy tickets_admin_update on public.support_tickets for update using (public.has_admin_access()) with check (public.has_admin_access());
drop policy if exists tickets_admin_delete on public.support_tickets;
create policy tickets_admin_delete on public.support_tickets for delete using (public.has_admin_access());

drop policy if exists feedback_owner_read on public.weekly_platform_feedback;
create policy feedback_owner_read on public.weekly_platform_feedback for select using (user_id = auth.uid() or public.has_admin_access());
drop policy if exists feedback_owner_insert on public.weekly_platform_feedback;
create policy feedback_owner_insert on public.weekly_platform_feedback for insert with check (user_id = auth.uid());

drop policy if exists settings_admin_read on public.platform_settings;
create policy settings_admin_read on public.platform_settings for select using (public.has_admin_access());
drop policy if exists settings_admin_manage on public.platform_settings;
create policy settings_admin_manage on public.platform_settings for all using (public.has_admin_access()) with check (public.has_admin_access());

-- La table de correspondance ne doit être accessible qu'au rôle service_role.
drop policy if exists legacy_id_map_service_role_only on public.legacy_id_map;
create policy legacy_id_map_service_role_only on public.legacy_id_map for all
  using (auth.role() = 'service_role') with check (auth.role() = 'service_role');

-- ---------------------------------------------------------------------
-- 6) STORAGE : images publiques et documents KYC privés
-- Les noms de fichiers doivent commencer par l'UUID auth.uid() du propriétaire.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('business-assets', 'business-assets', true, 10485760, array['image/jpeg','image/png','image/webp']),
  ('kyc-private', 'kyc-private', false, 20971520, array['image/jpeg','image/png','application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists business_assets_public_read on storage.objects;
create policy business_assets_public_read on storage.objects for select using (bucket_id = 'business-assets');
drop policy if exists business_assets_owner_insert on storage.objects;
create policy business_assets_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'business-assets' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists business_assets_owner_update on storage.objects;
create policy business_assets_owner_update on storage.objects for update to authenticated
  using (bucket_id = 'business-assets' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'business-assets' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists business_assets_owner_delete on storage.objects;
create policy business_assets_owner_delete on storage.objects for delete to authenticated
  using (bucket_id = 'business-assets' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists kyc_private_owner_read on storage.objects;
create policy kyc_private_owner_read on storage.objects for select to authenticated
  using (bucket_id = 'kyc-private' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_super_admin()));
drop policy if exists kyc_private_owner_insert on storage.objects;
create policy kyc_private_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'kyc-private' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists kyc_private_owner_update on storage.objects;
create policy kyc_private_owner_update on storage.objects for update to authenticated
  using (bucket_id = 'kyc-private' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_super_admin()))
  with check (bucket_id = 'kyc-private' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_super_admin()));
drop policy if exists kyc_private_owner_delete on storage.objects;
create policy kyc_private_owner_delete on storage.objects for delete to authenticated
  using (bucket_id = 'kyc-private' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_super_admin()));

-- ---------------------------------------------------------------------
-- 7) DROITS DATA API
-- Les GRANT rendent les tables joignables par l'API; les politiques RLS
-- ci-dessus décident ensuite quelles lignes chaque rôle peut utiliser.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant select on public.categories, public.professionals, public.services,
  public.reviews, public.review_replies, public.advertising_campaigns,
  public.hero_slides, public.broadcast_messages to anon;

grant select, insert, update, delete on public.profiles,
  public.conversations, public.messages, public.review_replies, public.assistances,
  public.categories, public.professionals, public.services, public.establishments,
  public.bookings, public.quote_requests, public.reviews, public.favorites,
  public.favorite_posts, public.subscriptions, public.transactions, public.invoices,
  public.advertising_campaigns, public.click_statistics, public.moderation_reports,
  public.audit_logs, public.hero_slides, public.broadcast_messages,
  public.support_tickets, public.weekly_platform_feedback, public.platform_settings
to authenticated;

grant select, insert, update, delete on public.profiles,
  public.conversations, public.messages, public.review_replies, public.assistances,
  public.categories, public.professionals, public.services, public.establishments,
  public.bookings, public.quote_requests, public.reviews, public.favorites,
  public.favorite_posts, public.subscriptions, public.transactions, public.invoices,
  public.advertising_campaigns, public.click_statistics, public.moderation_reports,
  public.audit_logs, public.hero_slides, public.broadcast_messages,
  public.support_tickets, public.weekly_platform_feedback, public.platform_settings,
  public.legacy_id_map
to service_role;

grant execute on function public.is_super_admin() to anon, authenticated;
grant execute on function public.is_participant(uuid) to anon, authenticated;
grant execute on function public.has_admin_access() to anon, authenticated;
grant execute on function public.owns_professional(text) to anon, authenticated;

-- Note: cette structure ne copie ni utilisateurs ni documents depuis Firebase.
-- Il faut importer les utilisateurs via Supabase Auth Admin API et importer les
-- documents/fichiers avec un script serveur disposant des identifiants privés.
