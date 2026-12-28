-- ============================================================================
-- QUERY COMPLETO: todo el catálogo de fútbol (ligas, competiciones y clubes)
-- en un solo script. Combina las 4 rondas anteriores:
--   20261106000100_seed_football_catalog.sql
--   20261106000200_expand_football_catalog.sql
--   20261106000300_expand_football_catalog_2.sql
--   20261106000400_expand_football_catalog_3.sql
-- Pegá y corré esto UNA sola vez en el SQL Editor de Supabase.
-- Es seguro de correr más de una vez (usa "on conflict" para no duplicar).
-- Resultado final: 25 ligas, 17 competiciones, ~175 clubes, con imágenes reales.
-- ============================================================================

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

-- ============================================================================
-- LIGAS (25)
-- ============================================================================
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
  ('Major League Soccer', 'United States', 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/c7/Major_League_Soccer_logo.svg/250px-Major_League_Soccer_logo.svg.png'),

  ('Primera División (Argentina)', 'Argentina', 'https://thumb.wikimedia.org/wikipedia/en/thumb/6/64/Liga_Profesional_de_F%C3%BAtbol_%28Argentina%29_logo.svg/250px-Liga_Profesional_de_F%C3%BAtbol_%28Argentina%29_logo.svg.png'),
  ('Scottish Premiership', 'Scotland', 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/ea/Scottish_Premiership_logo.svg/250px-Scottish_Premiership_logo.svg.png'),
  ('Belgian Pro League', 'Belgium', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Jupilier_Pro_League_%28black%29.png/250px-Jupilier_Pro_League_%28black%29.png'),
  ('Süper Lig', 'Turkey', 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/0f/Turkish_S%C3%BCper_Lig_logo_%282024%29.svg/330px-Turkish_S%C3%BCper_Lig_logo_%282024%29.svg.png'),
  ('Saudi Pro League', 'Saudi Arabia', 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/75/Roshn_Saudi_League_Logo.svg/250px-Roshn_Saudi_League_Logo.svg.png'),

  ('Primera División (Chile)', 'Chile', 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/ce/LigaPrimeraChile.png/250px-LigaPrimeraChile.png'),
  ('Categoría Primera A', 'Colombia', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/BetPlay-Dimayor_logo.svg/250px-BetPlay-Dimayor_logo.svg.png'),
  ('Primera División (Uruguay)', 'Uruguay', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Liga_AUF_Uruguaya_-_logo_azul.png/250px-Liga_AUF_Uruguaya_-_logo_azul.png'),
  ('J1 League', 'Japan', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/J1_league_logo_26.svg/250px-J1_league_logo_26.svg.png'),
  ('A-League Men', 'Australia', null),

  ('Super League Greece', 'Greece', 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/54/Super_League_Greece_logo.svg/250px-Super_League_Greece_logo.svg.png'),
  ('Danish Superliga', 'Denmark', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/3F_Superliga_Logo_2024.png/250px-3F_Superliga_Logo_2024.png'),
  ('Chinese Super League', 'China', 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/8e/Chinese_Super_League.svg/250px-Chinese_Super_League.svg.png'),
  ('Ecuadorian Serie A', 'Ecuador', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Football_of_Ecuador_-_Liga_Pro_logo_%28normal%29.svg/250px-Football_of_Ecuador_-_Liga_Pro_logo_%28normal%29.svg.png'),
  ('Costa Rican Primera División', 'Costa Rica', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Liga_Promerica.svg/250px-Liga_Promerica.svg.png')
on conflict (name) do update set country = excluded.country, logo_url = excluded.logo_url;

-- ============================================================================
-- COMPETICIONES (17: 12 internacionales + 5 copas domésticas)
-- ============================================================================
insert into public.football_competitions (name, type, country, trophy_url) values
  ('UEFA Champions League', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f5/UEFA_Champions_League.svg/250px-UEFA_Champions_League.svg.png'),
  ('UEFA Europa League', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/UEFA_Europa_League_logo_%282024_version%29.svg/250px-UEFA_Europa_League_logo_%282024_version%29.svg.png'),
  ('Copa Libertadores', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/a1/Copa_Libertadores_logo.svg/250px-Copa_Libertadores_logo.svg.png'),
  ('Copa América', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Copa_America_wordmark.svg/330px-Copa_America_wordmark.svg.png'),
  ('FIFA World Cup', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/FIFA_World_Cup_wordmark_%282023%29.svg/250px-FIFA_World_Cup_wordmark_%282023%29.svg.png'),

  ('UEFA Europa Conference League', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/UEFA_Conference_League_full_logo_%282024_version%29.svg/250px-UEFA_Conference_League_full_logo_%282024_version%29.svg.png'),
  ('FIFA Club World Cup', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/FIFA_Club_World_Cup_logo.svg/250px-FIFA_Club_World_Cup_logo.svg.png'),

  ('FA Cup', 'cup', 'England', 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d5/FA_Cup_logo_%282020%29.svg/250px-FA_Cup_logo_%282020%29.svg.png'),
  ('Copa del Rey', 'cup', 'Spain', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Copa_del_Rey_logo_%282021%29.svg/250px-Copa_del_Rey_logo_%282021%29.svg.png'),
  ('Coppa Italia', 'cup', 'Italy', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Logo_of_Coppa_Italia_Frecciarossa_%282024-2025%29.svg/250px-Logo_of_Coppa_Italia_Frecciarossa_%282024-2025%29.svg.png'),
  ('DFB-Pokal', 'cup', 'Germany', 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/76/DFB-Pokal_Logo_2026.svg/250px-DFB-Pokal_Logo_2026.svg.png'),
  ('Copa do Brasil', 'cup', 'Brazil', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Copa_do_Brasil_logo_%282018%29.svg/250px-Copa_do_Brasil_logo_%282018%29.svg.png'),

  ('UEFA Super Cup', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/0b/UEFA_Super_Cup_logo.svg/250px-UEFA_Super_Cup_logo.svg.png'),
  ('Copa Sudamericana', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/c2/CONMEBOL_Sudamericana_logo_%282017%29.svg/250px-CONMEBOL_Sudamericana_logo_%282017%29.svg.png'),
  ('AFC Champions League Elite', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d7/AFC_Champions_League_Elite_logo.svg/250px-AFC_Champions_League_Elite_logo.svg.png'),
  ('Recopa Sudamericana', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/48/Recopa_sudamericana_logo.png/250px-Recopa_sudamericana_logo.png'),
  ('Supercopa de España', 'cup', 'Spain', 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/fa/Supercopa-de-Espa%C3%B1a-RFEF.svg/250px-Supercopa-de-Espa%C3%B1a-RFEF.svg.png')
on conflict (name) do update set trophy_url = excluded.trophy_url;

-- ============================================================================
-- CLUBES (ronda 1: 3 por cada una de las 10 primeras ligas = 30)
-- ============================================================================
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

-- ============================================================================
-- CLUBES (ronda 2: 30 más en las 10 ligas de la ronda 1 + 15 en las 5 ligas nuevas)
-- ============================================================================
insert into public.football_clubs (name, league_id, badge_url) values
  ('Chelsea', (select id from public.leagues where name = 'Premier League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/250px-Chelsea_FC.svg.png'),
  ('Arsenal', (select id from public.leagues where name = 'Premier League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/250px-Arsenal_FC.svg.png'),
  ('Tottenham Hotspur', (select id from public.leagues where name = 'Premier League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/b4/Tottenham_Hotspur.svg/250px-Tottenham_Hotspur.svg.png'),

  ('Sevilla FC', (select id from public.leagues where name = 'La Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/3b/Sevilla_FC_logo.svg/250px-Sevilla_FC_logo.svg.png'),
  ('Real Sociedad', (select id from public.leagues where name = 'La Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f1/Real_Sociedad_logo.svg/250px-Real_Sociedad_logo.svg.png'),
  ('Real Betis', (select id from public.leagues where name = 'La Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/2f/Real_Betis_2022_logo.svg/250px-Real_Betis_2022_logo.svg.png'),

  ('Napoli', (select id from public.leagues where name = 'Serie A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/SSC_Napoli_2025_%28white_and_azure%29.svg/250px-SSC_Napoli_2025_%28white_and_azure%29.svg.png'),
  ('AS Roma', (select id from public.leagues where name = 'Serie A'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f7/AS_Roma_logo_%282017%29.svg/250px-AS_Roma_logo_%282017%29.svg.png'),
  ('SS Lazio', (select id from public.leagues where name = 'Serie A'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/ce/S.S._Lazio_badge.svg/250px-S.S._Lazio_badge.svg.png'),

  ('Bayer Leverkusen', (select id from public.leagues where name = 'Bundesliga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/59/Bayer_04_Leverkusen_logo.svg/250px-Bayer_04_Leverkusen_logo.svg.png'),
  ('Eintracht Frankfurt', (select id from public.leagues where name = 'Bundesliga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/7e/Eintracht_Frankfurt_crest.svg/250px-Eintracht_Frankfurt_crest.svg.png'),
  ('VfB Stuttgart', (select id from public.leagues where name = 'Bundesliga'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/VfB_Stuttgart_1893_Logo.svg/250px-VfB_Stuttgart_1893_Logo.svg.png'),

  ('Lille OSC', (select id from public.leagues where name = 'Ligue 1'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/3f/Lille_OSC_2018_logo.svg/250px-Lille_OSC_2018_logo.svg.png'),
  ('Olympique Lyonnais', (select id from public.leagues where name = 'Ligue 1'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/1/1c/Olympique_Lyonnais_logo.svg/250px-Olympique_Lyonnais_logo.svg.png'),
  ('Stade Rennais', (select id from public.leagues where name = 'Ligue 1'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/9e/Stade_Rennais_FC.svg/250px-Stade_Rennais_FC.svg.png'),

  ('AZ Alkmaar', (select id from public.leagues where name = 'Eredivisie'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/AZ_Alkmaar.svg/250px-AZ_Alkmaar.svg.png'),
  ('FC Twente', (select id from public.leagues where name = 'Eredivisie'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/e3/FC_Twente.svg/250px-FC_Twente.svg.png'),
  ('FC Utrecht', (select id from public.leagues where name = 'Eredivisie'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Logo_FC_Utrecht.svg/250px-Logo_FC_Utrecht.svg.png'),

  ('Sporting Braga', (select id from public.leagues where name = 'Primeira Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/79/S.C._Braga_logo.svg/250px-S.C._Braga_logo.svg.png'),
  ('Vitória SC', (select id from public.leagues where name = 'Primeira Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d5/Vit%C3%B3ria_Guimar%C3%A3es.svg/250px-Vit%C3%B3ria_Guimar%C3%A3es.svg.png'),
  ('Boavista FC', (select id from public.leagues where name = 'Primeira Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/40/Boavista_F.C._logo.svg/250px-Boavista_F.C._logo.svg.png'),

  ('São Paulo FC', (select id from public.leagues where name = 'Brasileirão Série A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/S%C3%A3o_Paulo_Futebol_Clube_logo_%282022%29.svg/250px-S%C3%A3o_Paulo_Futebol_Clube_logo_%282022%29.svg.png'),
  ('Grêmio', (select id from public.leagues where name = 'Brasileirão Série A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Gremio_logo.svg/250px-Gremio_logo.svg.png'),
  ('Internacional', (select id from public.leagues where name = 'Brasileirão Série A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Sport_Club_Internacional_logo.svg/250px-Sport_Club_Internacional_logo.svg.png'),

  ('Tigres UANL', (select id from public.leagues where name = 'Liga MX'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/82/Tigres_UANL_logo_%28crest%29.svg/250px-Tigres_UANL_logo_%28crest%29.svg.png'),
  ('CF Monterrey', (select id from public.leagues where name = 'Liga MX'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Club_de_F%C3%BAtbol_Monterrey_logo.svg/250px-Club_de_F%C3%BAtbol_Monterrey_logo.svg.png'),
  ('Pumas UNAM', (select id from public.leagues where name = 'Liga MX'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/b7/Club_Universidad_Nacional_logo.svg/250px-Club_Universidad_Nacional_logo.svg.png'),

  ('Atlanta United FC', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Atlanta_MLS.svg/250px-Atlanta_MLS.svg.png'),
  ('FC Cincinnati', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/78/FC_Cincinnati_primary_logo_2018.svg/250px-FC_Cincinnati_primary_logo_2018.svg.png'),
  ('New York City FC', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Logo_New_York_City_FC_2025.svg/250px-Logo_New_York_City_FC_2025.svg.png'),

  ('Boca Juniors', (select id from public.leagues where name = 'Primera División (Argentina)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Boca_Juniors_logo18.svg/250px-Boca_Juniors_logo18.svg.png'),
  ('River Plate', (select id from public.leagues where name = 'Primera División (Argentina)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Club_Atl%C3%A9tico_River_Plate_logo.svg/250px-Club_Atl%C3%A9tico_River_Plate_logo.svg.png'),
  ('Racing Club', (select id from public.leagues where name = 'Primera División (Argentina)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Escudo_de_Racing_Club_%282014%29.svg/250px-Escudo_de_Racing_Club_%282014%29.svg.png'),

  ('Celtic', (select id from public.leagues where name = 'Scottish Premiership'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/71/Celtic_FC_crest.svg/250px-Celtic_FC_crest.svg.png'),
  ('Rangers', (select id from public.leagues where name = 'Scottish Premiership'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/43/Rangers_FC.svg/250px-Rangers_FC.svg.png'),
  ('Aberdeen', (select id from public.leagues where name = 'Scottish Premiership'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/fb/Aberdeen_FC_stars_crest.svg/250px-Aberdeen_FC_stars_crest.svg.png'),

  ('Club Brugge', (select id from public.leagues where name = 'Belgian Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d0/Club_Brugge_KV_logo.svg/250px-Club_Brugge_KV_logo.svg.png'),
  ('RSC Anderlecht', (select id from public.leagues where name = 'Belgian Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/77/R.S.C._Anderlecht.svg/250px-R.S.C._Anderlecht.svg.png'),
  ('Royal Antwerp', (select id from public.leagues where name = 'Belgian Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/0b/Royal_Antwerp_Football_Club_logo.svg/250px-Royal_Antwerp_Football_Club_logo.svg.png'),

  ('Galatasaray', (select id from public.leagues where name = 'Süper Lig'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Galatasaray_Sports_Club_Logo.svg/250px-Galatasaray_Sports_Club_Logo.svg.png'),
  ('Fenerbahçe', (select id from public.leagues where name = 'Süper Lig'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/39/Fenerbah%C3%A7e.svg/250px-Fenerbah%C3%A7e.svg.png'),
  ('Beşiktaş', (select id from public.leagues where name = 'Süper Lig'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/BesiktasJK-Logo.svg/250px-BesiktasJK-Logo.svg.png'),

  ('Al Hilal', (select id from public.leagues where name = 'Saudi Pro League'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Al_Hilal_SFC_Logo.svg/250px-Al_Hilal_SFC_Logo.svg.png'),
  ('Al Nassr', (select id from public.leagues where name = 'Saudi Pro League'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Nassr_FC_Logo.svg/250px-Nassr_FC_Logo.svg.png'),
  ('Al Ittihad', (select id from public.leagues where name = 'Saudi Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/87/Al-Ittihad_Club_%28Jeddah%29_logo.svg/250px-Al-Ittihad_Club_%28Jeddah%29_logo.svg.png')
on conflict (name) do update set league_id = excluded.league_id, badge_url = excluded.badge_url;

-- ============================================================================
-- CLUBES (ronda 3: 30 más en las 15 ligas previas + 15 en las 5 ligas nuevas)
-- ============================================================================
insert into public.football_clubs (name, league_id, badge_url) values
  ('Newcastle United', (select id from public.leagues where name = 'Premier League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/87/Newcastle_United_FC_2026_crest.svg/250px-Newcastle_United_FC_2026_crest.svg.png'),
  ('Aston Villa', (select id from public.leagues where name = 'Premier League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/9a/Aston_Villa_FC_new_crest.svg/250px-Aston_Villa_FC_new_crest.svg.png'),

  ('Villarreal CF', (select id from public.leagues where name = 'La Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/b9/Villarreal_CF_logo-en.svg/250px-Villarreal_CF_logo-en.svg.png'),
  ('Athletic Bilbao', (select id from public.leagues where name = 'La Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/98/Club_Athletic_Bilbao_logo.svg/250px-Club_Athletic_Bilbao_logo.svg.png'),

  ('Fiorentina', (select id from public.leagues where name = 'Serie A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/ACF_Fiorentina_-_logo_%28Italy%2C_2022%29.svg/250px-ACF_Fiorentina_-_logo_%28Italy%2C_2022%29.svg.png'),
  ('Atalanta', (select id from public.leagues where name = 'Serie A'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f2/Atalanta_BC_new_logo.svg/250px-Atalanta_BC_new_logo.svg.png'),

  ('Borussia Mönchengladbach', (select id from public.leagues where name = 'Bundesliga'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Borussia_M%C3%B6nchengladbach_logo.svg/250px-Borussia_M%C3%B6nchengladbach_logo.svg.png'),
  ('Union Berlin', (select id from public.leagues where name = 'Bundesliga'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/1._FC_Union_Berlin_Logo.svg/330px-1._FC_Union_Berlin_Logo.svg.png'),

  ('RC Lens', (select id from public.leagues where name = 'Ligue 1'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/RC_Lens_logo.svg/250px-RC_Lens_logo.svg.png'),
  ('FC Nantes', (select id from public.leagues where name = 'Ligue 1'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Logo_FC_Nantes_%28avec_fond%29_-_2019.svg/250px-Logo_FC_Nantes_%28avec_fond%29_-_2019.svg.png'),

  ('FC Groningen', (select id from public.leagues where name = 'Eredivisie'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/FC_Groningen_logo.svg/250px-FC_Groningen_logo.svg.png'),
  ('SC Heerenveen', (select id from public.leagues where name = 'Eredivisie'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/e1/SC_Heerenveen_logo.svg/250px-SC_Heerenveen_logo.svg.png'),

  ('CS Marítimo', (select id from public.leagues where name = 'Primeira Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/30/C.S._Mar%C3%ADtimo_logo.svg/250px-C.S._Mar%C3%ADtimo_logo.svg.png'),
  ('Estoril Praia', (select id from public.leagues where name = 'Primeira Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/94/GD_Estoril_Praia_logo.svg/250px-GD_Estoril_Praia_logo.svg.png'),

  ('Atlético Mineiro', (select id from public.leagues where name = 'Brasileirão Série A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Clube_Atl%C3%A9tico_Mineiro_logo.svg/250px-Clube_Atl%C3%A9tico_Mineiro_logo.svg.png'),
  ('Fluminense', (select id from public.leagues where name = 'Brasileirão Série A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Fluminense_Football_Club.svg/250px-Fluminense_Football_Club.svg.png'),

  ('Deportivo Toluca', (select id from public.leagues where name = 'Liga MX'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Club_Toluca_Logo.svg/250px-Club_Toluca_Logo.svg.png'),
  ('CF Pachuca', (select id from public.leagues where name = 'Liga MX'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/93/Pachuca_Tuzos_logo.svg/250px-Pachuca_Tuzos_logo.svg.png'),

  ('Austin FC', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/85/Austin_FC_logo.svg/250px-Austin_FC_logo.svg.png'),
  ('Columbus Crew', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Columbus_Crew_logo_2021.svg/250px-Columbus_Crew_logo_2021.svg.png'),

  ('Independiente', (select id from public.leagues where name = 'Primera División (Argentina)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Escudo_del_Club_Atl%C3%A9tico_Independiente.svg/250px-Escudo_del_Club_Atl%C3%A9tico_Independiente.svg.png'),
  ('San Lorenzo', (select id from public.leagues where name = 'Primera División (Argentina)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Escudo_San_Lorenzo_2026.svg/250px-Escudo_San_Lorenzo_2026.svg.png'),

  ('Hibernian', (select id from public.leagues where name = 'Scottish Premiership'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/03/Hibernian_FC_2026_crest.svg/250px-Hibernian_FC_2026_crest.svg.png'),
  ('Heart of Midlothian', (select id from public.leagues where name = 'Scottish Premiership'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/6/61/Heart_of_Midlothian_FC_logo.svg/250px-Heart_of_Midlothian_FC_logo.svg.png'),

  ('Union Saint-Gilloise', (select id from public.leagues where name = 'Belgian Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/1/11/Royale_Union_Saint-Gilloise_logo.svg/250px-Royale_Union_Saint-Gilloise_logo.svg.png'),
  ('KRC Genk', (select id from public.leagues where name = 'Belgian Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/KRC_Genk_logo.svg/250px-KRC_Genk_logo.svg.png'),

  ('Trabzonspor', (select id from public.leagues where name = 'Süper Lig'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/de/Trabzonspor_Amblem.svg/250px-Trabzonspor_Amblem.svg.png'),
  ('İstanbul Başakşehir', (select id from public.leagues where name = 'Süper Lig'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/e1/%C4%B0stanbul_Ba%C5%9Fak%C5%9Fehir_logo.svg/250px-%C4%B0stanbul_Ba%C5%9Fak%C5%9Fehir_logo.svg.png'),

  ('Al Ahli', (select id from public.leagues where name = 'Saudi Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/45/Al_Ahli_Saudi_FC_logo.svg/250px-Al_Ahli_Saudi_FC_logo.svg.png'),
  ('Al Shabab', (select id from public.leagues where name = 'Saudi Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/2d/Al_Shabab_FC_%28Riyadh%29.svg/250px-Al_Shabab_FC_%28Riyadh%29.svg.png'),

  ('Colo-Colo', (select id from public.leagues where name = 'Primera División (Chile)'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/be/Colo-Colo.svg/250px-Colo-Colo.svg.png'),
  ('Universidad de Chile', (select id from public.leagues where name = 'Primera División (Chile)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Emblema_del_Club_Universidad_de_Chile.png/250px-Emblema_del_Club_Universidad_de_Chile.png'),
  ('Universidad Católica', (select id from public.leagues where name = 'Primera División (Chile)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Escudo_Club_Deportivo_Universidad_Cat%C3%B3lica.svg/250px-Escudo_Club_Deportivo_Universidad_Cat%C3%B3lica.svg.png'),

  ('Millonarios', (select id from public.leagues where name = 'Categoría Primera A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Millonarios_F%C3%BAtbol_Club_logo.svg/250px-Millonarios_F%C3%BAtbol_Club_logo.svg.png'),
  ('Atlético Nacional', (select id from public.leagues where name = 'Categoría Primera A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Atletico_Nacional_Logo.svg/250px-Atletico_Nacional_Logo.svg.png'),
  ('América de Cali', (select id from public.leagues where name = 'Categoría Primera A'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/77/Am%C3%A9rica_de_Cali_logo.svg/250px-Am%C3%A9rica_de_Cali_logo.svg.png'),

  ('Peñarol', (select id from public.leagues where name = 'Primera División (Uruguay)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Escudo_del_Club_Atl%C3%A9tico_Pe%C3%B1arol.svg/250px-Escudo_del_Club_Atl%C3%A9tico_Pe%C3%B1arol.svg.png'),
  ('Nacional', (select id from public.leagues where name = 'Primera División (Uruguay)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Club_Nacional_de_Football_logo.svg/250px-Club_Nacional_de_Football_logo.svg.png'),
  ('Defensor Sporting', (select id from public.leagues where name = 'Primera División (Uruguay)'), null),

  ('Kashima Antlers', (select id from public.leagues where name = 'J1 League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/37/Kashima_Antlers.svg/250px-Kashima_Antlers.svg.png'),
  ('Urawa Red Diamonds', (select id from public.leagues where name = 'J1 League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/ae/Urawa_Red_Diamonds_logo.svg/250px-Urawa_Red_Diamonds_logo.svg.png'),
  ('Yokohama F. Marinos', (select id from public.leagues where name = 'J1 League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/6/65/Yokohama_F_Marinos_logo.svg/250px-Yokohama_F_Marinos_logo.svg.png'),

  ('Sydney FC', (select id from public.leagues where name = 'A-League Men'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/e0/Sydney_FC_Logo.svg/250px-Sydney_FC_Logo.svg.png'),
  ('Melbourne Victory', (select id from public.leagues where name = 'A-League Men'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/95/Melbourne_Victory.svg/250px-Melbourne_Victory.svg.png'),
  ('Western Sydney Wanderers', (select id from public.leagues where name = 'A-League Men'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/6/6c/Western_Sydney_Wanderers_Football_Club_logo.svg/250px-Western_Sydney_Wanderers_Football_Club_logo.svg.png')
on conflict (name) do update set league_id = excluded.league_id, badge_url = excluded.badge_url;

-- ============================================================================
-- CLUBES (ronda 4: 40 más en las 20 ligas previas + 15 en las 5 ligas nuevas)
-- ============================================================================
insert into public.football_clubs (name, league_id, badge_url) values
  ('Everton', (select id from public.leagues where name = 'Premier League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/7c/Everton_FC_logo.svg/250px-Everton_FC_logo.svg.png'),
  ('West Ham United', (select id from public.leagues where name = 'Premier League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/c2/West_Ham_United_FC_logo.svg/250px-West_Ham_United_FC_logo.svg.png'),

  ('Valencia CF', (select id from public.leagues where name = 'La Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/ce/Valenciacf.svg/250px-Valenciacf.svg.png'),
  ('Celta de Vigo', (select id from public.leagues where name = 'La Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/1/12/RC_Celta_de_Vigo_logo.svg/250px-RC_Celta_de_Vigo_logo.svg.png'),

  ('Torino', (select id from public.leagues where name = 'Serie A'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/2e/Torino_FC_Logo.svg/250px-Torino_FC_Logo.svg.png'),
  ('Bologna', (select id from public.leagues where name = 'Serie A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Bologna_F.C._1909_logo.svg/250px-Bologna_F.C._1909_logo.svg.png'),

  ('VfL Wolfsburg', (select id from public.leagues where name = 'Bundesliga'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/VfL_Wolfsburg_logo_2026.svg/250px-VfL_Wolfsburg_logo_2026.svg.png'),
  ('TSG Hoffenheim', (select id from public.leagues where name = 'Bundesliga'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Logo_TSG_Hoffenheim.svg/250px-Logo_TSG_Hoffenheim.svg.png'),

  ('AS Saint-Étienne', (select id from public.leagues where name = 'Ligue 1'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/25/AS_Saint-%C3%89tienne_logo.svg/250px-AS_Saint-%C3%89tienne_logo.svg.png'),
  ('Toulouse FC', (select id from public.leagues where name = 'Ligue 1'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/6/63/Toulouse_FC_2018_logo.svg/250px-Toulouse_FC_2018_logo.svg.png'),

  ('Willem II', (select id from public.leagues where name = 'Eredivisie'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/77/Willem_II_logo.svg/250px-Willem_II_logo.svg.png'),
  ('NEC Nijmegen', (select id from public.leagues where name = 'Eredivisie'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/38/NEC_Nijmegen_logo.svg/250px-NEC_Nijmegen_logo.svg.png'),

  ('Rio Ave', (select id from public.leagues where name = 'Primeira Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Rio_Ave_FC_logo.svg/250px-Rio_Ave_FC_logo.svg.png'),
  ('Casa Pia', (select id from public.leagues where name = 'Primeira Liga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/6/68/Casa_Pia_A.C._logo.svg/250px-Casa_Pia_A.C._logo.svg.png'),

  ('Botafogo', (select id from public.leagues where name = 'Brasileirão Série A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Botafogo_de_Futebol_e_Regatas_logo.svg/250px-Botafogo_de_Futebol_e_Regatas_logo.svg.png'),
  ('Vasco da Gama', (select id from public.leagues where name = 'Brasileirão Série A'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/a5/Club_de_Regatas_Vasco_da_Gama_logo_%282021%29.svg/250px-Club_de_Regatas_Vasco_da_Gama_logo_%282021%29.svg.png'),

  ('Club León', (select id from public.leagues where name = 'Liga MX'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/8f/Club_Leon_Logo.svg/250px-Club_Leon_Logo.svg.png'),
  ('Santos Laguna', (select id from public.leagues where name = 'Liga MX'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/96/Santos_Laguna_logo.svg/250px-Santos_Laguna_logo.svg.png'),

  ('Portland Timbers', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Portland_Timbers_logo.svg/250px-Portland_Timbers_logo.svg.png'),
  ('Real Salt Lake', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/54/Real_Salt_Lake_2010.svg/250px-Real_Salt_Lake_2010.svg.png'),

  ('Vélez Sarsfield', (select id from public.leagues where name = 'Primera División (Argentina)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Escudo_del_Club_Atl%C3%A9tico_V%C3%A9lez_Sarsfield.svg/250px-Escudo_del_Club_Atl%C3%A9tico_V%C3%A9lez_Sarsfield.svg.png'),
  ('Estudiantes de La Plata', (select id from public.leagues where name = 'Primera División (Argentina)'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Estudiantes_de_la_Plata_crest_%282025%29_cropped.svg/250px-Estudiantes_de_la_Plata_crest_%282025%29_cropped.svg.png'),

  ('Dundee United', (select id from public.leagues where name = 'Scottish Premiership'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/bf/Dundee_United_FC_crest.svg/250px-Dundee_United_FC_crest.svg.png'),
  ('St Mirren', (select id from public.leagues where name = 'Scottish Premiership'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/27/St_Mirren_FC_crest.svg/250px-St_Mirren_FC_crest.svg.png'),

  ('Standard Liège', (select id from public.leagues where name = 'Belgian Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/7e/Standard_Li%C3%A8ge_logo.svg/250px-Standard_Li%C3%A8ge_logo.svg.png'),
  ('Cercle Brugge', (select id from public.leagues where name = 'Belgian Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/7c/Cercle_Brugge_KSV_logo.svg/250px-Cercle_Brugge_KSV_logo.svg.png'),

  ('Antalyaspor', (select id from public.leagues where name = 'Süper Lig'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/83/Antalyaspor_logo.svg/250px-Antalyaspor_logo.svg.png'),
  ('Kasımpaşa', (select id from public.leagues where name = 'Süper Lig'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/1/18/Kasimpasa_logo.svg/250px-Kasimpasa_logo.svg.png'),

  ('Al Fateh', (select id from public.leagues where name = 'Saudi Pro League'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Al_Fateh_SC_Logo.svg/250px-Al_Fateh_SC_Logo.svg.png'),
  ('Al Ettifaq', (select id from public.leagues where name = 'Saudi Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/34/Al-Ettifaq_FC_logo.svg/250px-Al-Ettifaq_FC_logo.svg.png'),

  ('Olympiacos', (select id from public.leagues where name = 'Super League Greece'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/a2/Olympiacos_FC_crest.svg/250px-Olympiacos_FC_crest.svg.png'),
  ('Panathinaikos', (select id from public.leagues where name = 'Super League Greece'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/84/Panathinaikos_F.C._logo.svg/250px-Panathinaikos_F.C._logo.svg.png'),
  ('AEK Athens', (select id from public.leagues where name = 'Super League Greece'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/04/AEK_Athens_FC_logo.svg/250px-AEK_Athens_FC_logo.svg.png'),

  ('FC Copenhagen', (select id from public.leagues where name = 'Danish Superliga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/26/FC_Copenhagen_logo.svg/250px-FC_Copenhagen_logo.svg.png'),
  ('Brøndby IF', (select id from public.leagues where name = 'Danish Superliga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/b5/Brondby_IF_logo.svg/250px-Brondby_IF_logo.svg.png'),
  ('FC Midtjylland', (select id from public.leagues where name = 'Danish Superliga'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/dd/FC_Midtjylland_logo.svg/250px-FC_Midtjylland_logo.svg.png'),

  ('Shanghai Port', (select id from public.leagues where name = 'Chinese Super League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Shanghai_Port_F.C.svg/250px-Shanghai_Port_F.C.svg.png'),
  ('Beijing Guoan', (select id from public.leagues where name = 'Chinese Super League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/a8/Beijing_Guoan_F.C.svg/250px-Beijing_Guoan_F.C.svg.png'),
  ('Shandong Taishan', (select id from public.leagues where name = 'Chinese Super League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/88/Shandong_Taishan_Football_Club.svg/250px-Shandong_Taishan_Football_Club.svg.png'),

  ('Barcelona SC', (select id from public.leagues where name = 'Ecuadorian Serie A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Barcelona_Sporting_Club_%28Guayaquil%2C_Ecuador%29_logo.svg/250px-Barcelona_Sporting_Club_%28Guayaquil%2C_Ecuador%29_logo.svg.png'),
  ('LDU Quito', (select id from public.leagues where name = 'Ecuadorian Serie A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Liga_Deportiva_Universitaria_%28Ecuador%29_logo_%285_stars%29.svg/250px-Liga_Deportiva_Universitaria_%28Ecuador%29_logo_%285_stars%29.svg.png'),
  ('Emelec', (select id from public.leagues where name = 'Ecuadorian Serie A'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Club-Sport-Emelec2.png/250px-Club-Sport-Emelec2.png'),

  ('Deportivo Saprissa', (select id from public.leagues where name = 'Costa Rican Primera División'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Escudo_Saprissa_2012.svg/250px-Escudo_Saprissa_2012.svg.png'),
  ('Alajuelense', (select id from public.leagues where name = 'Costa Rican Primera División'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Logo_LDA.png/250px-Logo_LDA.png'),
  ('Herediano', (select id from public.leagues where name = 'Costa Rican Primera División'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/83/C.S._Herediano.svg/250px-C.S._Herediano.svg.png')
on conflict (name) do update set league_id = excluded.league_id, badge_url = excluded.badge_url;

-- ============================================================================
-- Fin. Revisá en el Admin (Ligas / Clubes / Competiciones) que todo haya
-- quedado cargado con sus imágenes.
-- ============================================================================
