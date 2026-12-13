-- ==============================================================================
-- SCRIPT D'INITIALISATION SUPABASE - CONSENSUS CLUB (VERSION BETA MULTI-MEMBRES)
-- ==============================================================================

-- 1. Table des membres (Nom, Prénom, Pseudo, Email, Confidentialité RGPD)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  first_name text not null,
  last_name text not null,
  username text not null unique,
  role text not null default 'member' check (role in ('member', 'admin')),
  portfolio_visibility text not null default 'private' check (portfolio_visibility in ('private', 'percent_only', 'public')),
  created_at timestamptz default now()
);

-- 2. Portefeuille Consensus (Positions du club)
create table if not exists public.consensus_holdings (
  id uuid default gen_random_uuid() primary key,
  ticker text not null unique,
  name text not null,
  sector text not null,
  envelope text not null check (envelope in ('PEA', 'CTO')),
  quantity numeric not null default 0,
  avg_price numeric not null default 0,
  current_price numeric not null default 0,
  updated_at timestamptz default now()
);

-- 3. Propositions d'investissement (Cycle en cours)
create table if not exists public.proposals (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references auth.users(id) on delete set null,
  author_username text not null,
  ticker text not null,
  name text not null,
  envelope text not null check (envelope in ('PEA', 'CTO')),
  action_type text not null check (action_type in ('Achat', 'Renforcement', 'Vente')),
  horizon text not null,
  thesis_bull text not null,
  risks_bear text not null,
  status text not null default 'voting' check (status in ('voting', 'executed', 'rejected')),
  created_at timestamptz default now()
);

-- 4. Votes des membres (1 vote par membre et par proposition)
create table if not exists public.proposal_votes (
  id uuid default gen_random_uuid() primary key,
  proposal_id uuid references public.proposals(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  vote_value int not null check (vote_value in (-1, 0, 1)),
  created_at timestamptz default now(),
  unique(proposal_id, user_id)
);

-- 5. Portefeuilles personnels des membres
create table if not exists public.personal_holdings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  ticker text not null,
  name text not null,
  envelope text not null check (envelope in ('PEA', 'CTO')),
  quantity numeric not null,
  avg_price numeric not null,
  current_price numeric not null,
  created_at timestamptz default now()
);

-- ==============================================================================
-- ACTIVATION DE LA SECURITE RGPD (ROW-LEVEL SECURITY)
-- ==============================================================================
alter table public.profiles enable row level security;
alter table public.consensus_holdings enable row level security;
alter table public.proposals enable row level security;
alter table public.proposal_votes enable row level security;
alter table public.personal_holdings enable row level security;

-- Politiques Profils
create policy "Lecture profils membres" on public.profiles
  for select to authenticated using (true);
create policy "Creation propre profil" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy "Modification propre profil" on public.profiles
  for update to authenticated using (auth.uid() = id);

-- Politiques Portefeuille Consensus
create policy "Lecture consensus membres" on public.consensus_holdings
  for select to authenticated using (true);
create policy "Modification consensus membres" on public.consensus_holdings
  for all to authenticated using (true);

-- Politiques Propositions & Votes
create policy "Lecture propositions membres" on public.proposals
  for select to authenticated using (true);
create policy "Creation propositions membres" on public.proposals
  for insert to authenticated with check (auth.uid() = author_id);
create policy "Mise a jour propositions membres" on public.proposals
  for update to authenticated using (true);

create policy "Lecture votes membres" on public.proposal_votes
  for select to authenticated using (true);
create policy "Gestion propre vote" on public.proposal_votes
  for all to authenticated using (auth.uid() = user_id);

-- Politiques Portefeuilles Personnels (RGPD strict)
create policy "Proprietaire gere son portefeuille" on public.personal_holdings
  for all to authenticated using (auth.uid() = user_id);

create policy "Lecture portefeuilles partages uniquement" on public.personal_holdings
  for select to authenticated using (
    exists (
      select 1 from public.profiles p
      where p.id = personal_holdings.user_id
      and p.portfolio_visibility in ('percent_only', 'public')
    )
  );

-- ==============================================================================
-- TRIGGER AUTOMATIQUE A L'INSCRIPTION (Création du profil dès le SignUp)
-- ==============================================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, first_name, last_name, username)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'first_name', 'Membre'),
    coalesce(new.raw_user_meta_data->>'last_name', ''),
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==============================================================================
-- VALEURS SOCLES INITIALES DU PORTEFEUILLE CONSENSUS
-- ==============================================================================
insert into public.consensus_holdings (ticker, name, sector, envelope, quantity, avg_price, current_price) values
  ('ASML', 'ASML Holding', 'Technologie & IA', 'PEA', 25, 740.00, 815.00),
  ('SU', 'Schneider Electric', 'Industrie & Électrification', 'PEA', 80, 215.00, 242.00),
  ('SAF', 'Safran', 'Défense & Aéronautique', 'PEA', 90, 198.00, 224.00),
  ('NVDA', 'NVIDIA Corp.', 'Technologie & IA', 'CTO', 150, 118.00, 142.00),
  ('LLY', 'Eli Lilly', 'Santé & Pharmacie', 'CTO', 20, 790.00, 845.00),
  ('WAVE', 'Wavestone', 'Conseil & Cybersécurité', 'PEA', 220, 48.50, 54.00)
on conflict (ticker) do nothing;
