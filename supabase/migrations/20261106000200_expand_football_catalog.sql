-- Ampliación del catálogo de Admin: 5 ligas nuevas, 2 competiciones nuevas
-- y 45 clubes más (reales, con escudo), para dar más variedad a los selects
-- de careers/temporadas/partidos. Requiere haber corrido antes
-- 20261106000100_seed_football_catalog.sql (deja los "unique (name)").
-- Podés correr este script más de una vez: usa "on conflict" para no duplicar.

-- ============================================================
-- Ligas nuevas (5)
-- ============================================================
insert into public.leagues (name, country, logo_url) values
  ('Primera División (Argentina)', 'Argentina', 'https://thumb.wikimedia.org/wikipedia/en/thumb/6/64/Liga_Profesional_de_F%C3%BAtbol_%28Argentina%29_logo.svg/250px-Liga_Profesional_de_F%C3%BAtbol_%28Argentina%29_logo.svg.png'),
  ('Scottish Premiership', 'Scotland', 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/ea/Scottish_Premiership_logo.svg/250px-Scottish_Premiership_logo.svg.png'),
  ('Belgian Pro League', 'Belgium', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Jupilier_Pro_League_%28black%29.png/250px-Jupilier_Pro_League_%28black%29.png'),
  ('Süper Lig', 'Turkey', 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/0f/Turkish_S%C3%BCper_Lig_logo_%282024%29.svg/330px-Turkish_S%C3%BCper_Lig_logo_%282024%29.svg.png'),
  ('Saudi Pro League', 'Saudi Arabia', 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/75/Roshn_Saudi_League_Logo.svg/250px-Roshn_Saudi_League_Logo.svg.png')
on conflict (name) do update set country = excluded.country, logo_url = excluded.logo_url;

-- ============================================================
-- Competiciones nuevas (2)
-- ============================================================
insert into public.football_competitions (name, type, country, trophy_url) values
  ('UEFA Europa Conference League', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/UEFA_Conference_League_full_logo_%282024_version%29.svg/250px-UEFA_Conference_League_full_logo_%282024_version%29.svg.png'),
  ('FIFA Club World Cup', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/FIFA_Club_World_Cup_logo.svg/250px-FIFA_Club_World_Cup_logo.svg.png')
on conflict (name) do update set trophy_url = excluded.trophy_url;

-- ============================================================
-- Más clubes en las 10 ligas ya cargadas (30)
-- ============================================================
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
  ('New York City FC', (select id from public.leagues where name = 'Major League Soccer'), 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Logo_New_York_City_FC_2025.svg/250px-Logo_New_York_City_FC_2025.svg.png')
on conflict (name) do update set league_id = excluded.league_id, badge_url = excluded.badge_url;

-- ============================================================
-- Clubes de las 5 ligas nuevas (15)
-- ============================================================
insert into public.football_clubs (name, league_id, badge_url) values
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
