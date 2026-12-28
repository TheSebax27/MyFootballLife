-- Seed del catálogo de Admin (ligas, clubes y competiciones) con nombres e
-- imágenes reales (Wikimedia Commons), para que los selects de careers,
-- temporadas y partidos tengan datos reales desde el primer uso.
-- Podés correr este script más de una vez: los "on conflict" evitan duplicados.

-- Nombres únicos para poder usar on conflict
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'leagues_name_unique') THEN
    ALTER TABLE public.leagues ADD CONSTRAINT leagues_name_unique UNIQUE (name);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'football_clubs_name_unique') THEN
    ALTER TABLE public.football_clubs ADD CONSTRAINT football_clubs_name_unique UNIQUE (name);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'football_competitions_name_unique') THEN
    ALTER TABLE public.football_competitions ADD CONSTRAINT football_competitions_name_unique UNIQUE (name);
  END IF;
END $$;

-- ============================================================
-- Ligas (10)
-- ============================================================
insert into public.leagues (name, country, logo_url) values
  ('Premier League', 'England', 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f2/Premier_League_Logo.svg/250px-Premier_League_Logo.svg.png'),
  ('La Liga', 'Spain', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/LaLiga_EA_Sports_2023_Vertical_Logo.svg/250px-LaLiga_EA_Sports_2023_Vertical_Logo.svg.png'),
  ('Serie A', 'Italy', 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/ab/Serie_A_ENILIVE_logo.svg/250px-Serie_A_ENILIVE_logo.svg.png'),
  ('Bundesliga', 'Germany', 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/df/Bundesliga_logo_%282017%29.svg/250px-Bundesliga_logo_%282017%29.svg.png'),
  ('Ligue 1', 'France', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Logo_Ligue_1_McDonald%27s_2024.svg/250px-Logo_Ligue_1_McDonald%27s_2024.svg.png'),
  ('Eredivisie', 'Netherlands', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/VriendenLoterij_Eredivisie_Logo.png/250px-VriendenLoterij_Eredivisie_Logo.png'),
  ('Primeira Liga', 'Portugal', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Liga_Portugal_Betclic_logo.svg/250px-Liga_Portugal_Betclic_logo.svg.png'),
  ('Brasileirão Série A', 'Brazil', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Campeonato_Brasileiro_S%C3%A9rie_A_logo_%282026%29.svg/250px-Campeonato_Brasileiro_S%C3%A9rie_A_logo_%282026%29.svg.png'),
  ('Liga MX', 'Mexico', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Liga_MX_logo.svg/250px-Liga_MX_logo.svg.png'),
  ('Major League Soccer', 'United States', 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/c7/Major_League_Soccer_logo.svg/250px-Major_League_Soccer_logo.svg.png')
on conflict (name) do update set country = excluded.country, logo_url = excluded.logo_url;

-- ============================================================
-- Competiciones internacionales (5)
-- ============================================================
insert into public.football_competitions (name, type, country, trophy_url) values
  ('UEFA Champions League', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f5/UEFA_Champions_League.svg/250px-UEFA_Champions_League.svg.png'),
  ('UEFA Europa League', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/UEFA_Europa_League_logo_%282024_version%29.svg/250px-UEFA_Europa_League_logo_%282024_version%29.svg.png'),
  ('Copa Libertadores', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/a1/Copa_Libertadores_logo.svg/250px-Copa_Libertadores_logo.svg.png'),
  ('Copa América', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Copa_America_wordmark.svg/330px-Copa_America_wordmark.svg.png'),
  ('FIFA World Cup', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/FIFA_World_Cup_wordmark_%282023%29.svg/250px-FIFA_World_Cup_wordmark_%282023%29.svg.png')
on conflict (name) do update set trophy_url = excluded.trophy_url;

-- ============================================================
-- Clubes (3 por liga = 30)
-- ============================================================
insert into public.football_clubs (name, league_id, badge_url) values
  ('Manchester United', (select id from public.leagues where name = 'Premier League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/250px-Manchester_United_FC_crest.svg.png'),
  ('Manchester City', (select id from public.leagues where name = 'Premier League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/250px-Manchester_City_FC_badge.svg.png'),
  ('Liverpool', (select id from public.leagues where name = 'Premier League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/250px-Liverpool_FC.svg.png'),

  ('Real Madrid', (select id from public.leagues where name = 'La Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/250px-Real_Madrid_CF.svg.png'),
  ('FC Barcelona', (select id from public.leagues where name = 'La Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/250px-FC_Barcelona_%28crest%29.svg.png'),
  ('Atlético Madrid', (select id from public.leagues where name = 'La Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f9/Atletico_Madrid_Logo_2024.svg/250px-Atletico_Madrid_Logo_2024.svg.png'),

  ('Juventus', (select id from public.leagues where name = 'Serie A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg/250px-Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg.png'),
  ('AC Milan', (select id from public.leagues where name = 'Serie A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/250px-Logo_of_AC_Milan.svg.png'),
  ('Inter Milan', (select id from public.leagues where name = 'Serie A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/250px-FC_Internazionale_Milano_2021.svg.png'),

  ('Bayern Munich', (select id from public.leagues where name = 'Bundesliga'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/250px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png'),
  ('Borussia Dortmund', (select id from public.leagues where name = 'Bundesliga'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Borussia_Dortmund_logo.svg/250px-Borussia_Dortmund_logo.svg.png'),
  ('RB Leipzig', (select id from public.leagues where name = 'Bundesliga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/04/RB_Leipzig_2014_logo.svg/330px-RB_Leipzig_2014_logo.svg.png'),

  ('Paris Saint-Germain', (select id from public.leagues where name = 'Ligue 1'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/250px-Paris_Saint-Germain_F.C..svg.png'),
  ('Olympique de Marseille', (select id from public.leagues where name = 'Ligue 1'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Olympique_de_Marseille_2026_logo.svg/250px-Olympique_de_Marseille_2026_logo.svg.png'),
  ('AS Monaco', (select id from public.leagues where name = 'Ligue 1'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/cf/LogoASMonacoFC2021.svg/250px-LogoASMonacoFC2021.svg.png'),

  ('Ajax', (select id from public.leagues where name = 'Eredivisie'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Logo_AFC_Ajax_%281928-1991%2C_2025-%29.png/250px-Logo_AFC_Ajax_%281928-1991%2C_2025-%29.png'),
  ('PSV Eindhoven', (select id from public.leagues where name = 'Eredivisie'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/05/PSV_Eindhoven.svg/250px-PSV_Eindhoven.svg.png'),
  ('Feyenoord', (select id from public.leagues where name = 'Eredivisie'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Feyenoord_logo_since_2024.svg/250px-Feyenoord_logo_since_2024.svg.png'),

  ('Benfica', (select id from public.leagues where name = 'Primeira Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/a2/SL_Benfica_logo.svg/250px-SL_Benfica_logo.svg.png'),
  ('FC Porto', (select id from public.leagues where name = 'Primeira Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f1/FC_Porto.svg/250px-FC_Porto.svg.png'),
  ('Sporting CP', (select id from public.leagues where name = 'Primeira Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/97/Sporting_Clube_de_Portugal_logo_%282026%29.svg/250px-Sporting_Clube_de_Portugal_logo_%282026%29.svg.png'),

  ('Flamengo', (select id from public.leagues where name = 'Brasileirão Série A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Clube_de_Regatas_do_Flamengo_logo.svg/250px-Clube_de_Regatas_do_Flamengo_logo.svg.png'),
  ('Palmeiras', (select id from public.leagues where name = 'Brasileirão Série A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Sociedade_Esportiva_Palmeiras_logo_%281_red_star%29.svg/250px-Sociedade_Esportiva_Palmeiras_logo_%281_red_star%29.svg.png'),
  ('Corinthians', (select id from public.leagues where name = 'Brasileirão Série A'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/5a/Sport_Club_Corinthians_Paulista_crest.svg/250px-Sport_Club_Corinthians_Paulista_crest.svg.png'),

  ('Club América', (select id from public.leagues where name = 'Liga MX'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/c1/Club_Am%C3%A9rica_crest.svg/250px-Club_Am%C3%A9rica_crest.svg.png'),
  ('Chivas Guadalajara', (select id from public.leagues where name = 'Liga MX'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f0/Guadalajara_CD.svg/250px-Guadalajara_CD.svg.png'),
  ('Cruz Azul', (select id from public.leagues where name = 'Liga MX'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Club_de_F%C3%BAtbol_Cruz_Azul_logo.svg/250px-Club_de_F%C3%BAtbol_Cruz_Azul_logo.svg.png'),

  ('LA Galaxy', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/LA_Galaxy_logo_%282026%29.svg/250px-LA_Galaxy_logo_%282026%29.svg.png'),
  ('Inter Miami CF', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/5c/Inter_Miami_CF_logo.svg/250px-Inter_Miami_CF_logo.svg.png'),
  ('Seattle Sounders FC', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/84/Seattle_Sounders_logo.svg/250px-Seattle_Sounders_logo.svg.png')
on conflict (name) do update set league_id = excluded.league_id, badge_url = excluded.badge_url;
