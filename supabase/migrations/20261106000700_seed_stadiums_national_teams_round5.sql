-- ============================================================
-- Seed de datos reales (imágenes de Wikipedia):
-- 1) Estadios icónicos
-- 2) Selecciones nacionales (con confederación)
-- 3) Ronda 5 de ligas/competiciones/clubes
-- Requiere haber corrido antes 20261106000600_stadiums_and_national_teams.sql
-- ============================================================

-- 1. ESTADIOS
insert into public.stadiums (name, city, country, capacity, image_url) values
  ('Santiago Bernabéu', 'Madrid', 'España', 78297, 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Estadio_Santiago_Bernab%C3%A9u_-_Real_Madrid-Real_Sociedad.jpg'),
  ('Camp Nou', 'Barcelona', 'España', 99354, 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Camp_Nou_aerial.jpg'),
  ('Old Trafford', 'Mánchester', 'Inglaterra', 74310, 'https://upload.wikimedia.org/wikipedia/commons/1/1a/2023_07_31_arne_mueseler_00060-Verbessert-RR_%2853106651455%29.jpg'),
  ('Anfield', 'Liverpool', 'Inglaterra', 61276, 'https://upload.wikimedia.org/wikipedia/commons/f/f8/Liverpool_anfield_road_stadium.jpg'),
  ('Allianz Arena', 'Múnich', 'Alemania', 75024, 'https://upload.wikimedia.org/wikipedia/en/6/66/Allianz_Arena_logo.svg'),
  ('San Siro', 'Milán', 'Italia', 75923, 'https://upload.wikimedia.org/wikipedia/commons/1/17/Stadio_Meazza_2021_3.jpg'),
  ('Signal Iduna Park', 'Dortmund', 'Alemania', 81365, 'https://upload.wikimedia.org/wikipedia/commons/0/07/SIGNAL_IDUNA_PARK_Logo.svg'),
  ('Parc des Princes', 'París', 'Francia', 47929, 'https://upload.wikimedia.org/wikipedia/en/5/5c/Parc_des_Princes_-_Logo.png'),
  ('Estádio da Luz', 'Lisboa', 'Portugal', 64642, 'https://upload.wikimedia.org/wikipedia/commons/2/20/Est%C3%A1dio_da_Luz.svg'),
  ('Maracaná', 'Río de Janeiro', 'Brasil', 78838, 'https://upload.wikimedia.org/wikipedia/commons/4/45/Maracan%C3%A3_%282025%29_logo.png'),
  ('Wembley Stadium', 'Londres', 'Inglaterra', 90000, 'https://upload.wikimedia.org/wikipedia/en/4/48/Wembley_stadium_logo.svg'),
  ('La Bombonera', 'Buenos Aires', 'Argentina', 54000, 'https://upload.wikimedia.org/wikipedia/commons/8/8b/Vista_a%C3%A9rea_del_Estadio_Alberto_J._Armando_%22La_Bombonera%22_01.jpg'),
  ('Estadio Monumental', 'Buenos Aires', 'Argentina', 83500, 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Estadio_mas_monumental.jpg'),
  ('Emirates Stadium', 'Londres', 'Inglaterra', 60704, 'https://upload.wikimedia.org/wikipedia/en/f/f0/Emirates_Stadium_logo.svg'),
  ('Johan Cruyff Arena', 'Ámsterdam', 'Países Bajos', 55500, 'https://upload.wikimedia.org/wikipedia/en/d/d4/Johan_Cruijff_ArenA_logo.png')
on conflict (name) do update set
  city = excluded.city,
  country = excluded.country,
  capacity = excluded.capacity,
  image_url = excluded.image_url;

-- 2. SELECCIONES NACIONALES
insert into public.national_teams (name, confederation, flag_url) values
  ('Argentina', 'CONMEBOL', 'https://upload.wikimedia.org/wikipedia/en/c/c1/Argentina_national_football_team_logo.svg'),
  ('Brasil', 'CONMEBOL', 'https://upload.wikimedia.org/wikipedia/commons/3/32/Confedera%C3%A7%C3%A3o_Brasileira_de_Futebol_logo_%282020%29.svg'),
  ('España', 'UEFA', 'https://upload.wikimedia.org/wikipedia/en/3/39/Spain_national_football_team_crest.svg'),
  ('Francia', 'UEFA', 'https://upload.wikimedia.org/wikipedia/en/1/12/France_national_football_team_seal.svg'),
  ('Inglaterra', 'UEFA', 'https://upload.wikimedia.org/wikipedia/en/8/8b/England_national_football_team_crest.svg'),
  ('Alemania', 'UEFA', 'https://upload.wikimedia.org/wikipedia/en/e/e3/DFBEagle.svg'),
  ('Italia', 'UEFA', 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Logo_Italy_National_Football_Team_-_2023.svg'),
  ('Portugal', 'UEFA', 'https://upload.wikimedia.org/wikipedia/en/e/e4/Portugal_national_football_team_logo.svg'),
  ('Países Bajos', 'UEFA', 'https://upload.wikimedia.org/wikipedia/en/7/78/Netherlands_national_football_team_logo.svg'),
  ('Bélgica', 'UEFA', 'https://upload.wikimedia.org/wikipedia/en/f/f9/Royal_Belgian_FA_logo_2019.svg'),
  ('Uruguay', 'CONMEBOL', 'https://upload.wikimedia.org/wikipedia/en/4/43/Uruguay_national_football_team_seal.svg'),
  ('Colombia', 'CONMEBOL', 'https://upload.wikimedia.org/wikipedia/commons/2/29/FCF-Logo-2023.svg'),
  ('México', 'CONCACAF', 'https://upload.wikimedia.org/wikipedia/en/3/3f/Mexico_national_football_team_crest.svg'),
  ('Estados Unidos', 'CONCACAF', 'https://upload.wikimedia.org/wikipedia/commons/1/1e/United_States_Soccer_Federation_logo.svg'),
  ('Marruecos', 'CAF', 'https://upload.wikimedia.org/wikipedia/en/d/d0/Royal_Moroccan_Football_Federation_logo.svg'),
  ('Japón', 'AFC', 'https://upload.wikimedia.org/wikipedia/en/8/84/Japan_national_football_team_crest.svg'),
  ('Croacia', 'UEFA', 'https://upload.wikimedia.org/wikipedia/en/e/ea/Croatia_national_football_team_logo.svg'),
  ('Suiza', 'UEFA', 'https://upload.wikimedia.org/wikipedia/commons/0/08/Flag_of_Switzerland_%28Pantone%29.svg'),
  ('Chile', 'CONMEBOL', 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Federaci%C3%B3n_de_F%C3%BAtbol_de_Chile_logo.svg'),
  ('Ecuador', 'CONMEBOL', 'https://upload.wikimedia.org/wikipedia/commons/e/e3/Logo_de_la_Federaci%C3%B3n_Ecuatoriana_de_F%C3%BAtbol_%282%29.svg')
on conflict (name) do update set
  confederation = excluded.confederation,
  flag_url = excluded.flag_url;

-- 3. RONDA 5: nuevas ligas
insert into public.leagues (name, country, logo_url) values
  ('Swiss Super League', 'Suiza', 'https://upload.wikimedia.org/wikipedia/en/a/ae/Swiss_Super_League_logo_%282025%29.svg'),
  ('Austrian Bundesliga', 'Austria', 'https://upload.wikimedia.org/wikipedia/en/2/29/Admiral_Bundesliga.svg'),
  ('Ekstraklasa', 'Polonia', 'https://upload.wikimedia.org/wikipedia/en/5/51/PKO_ESA_t%C4%85o_tonalne_rgb.svg'),
  ('Egyptian Premier League', 'Egipto', 'https://upload.wikimedia.org/wikipedia/commons/9/98/Egyptian_Premier_League_logo_2026.svg'),
  ('South African Premiership', 'Sudáfrica', 'https://upload.wikimedia.org/wikipedia/en/8/82/Betway_Premiership_Logo.jpg')
on conflict (name) do update set country = excluded.country, logo_url = excluded.logo_url;

-- Nuevas competiciones (supercopas domésticas + copa internacional)
insert into public.football_competitions (name, type, trophy_url) values
  ('Trophée des Champions', 'cup', 'https://upload.wikimedia.org/wikipedia/commons/8/80/Troph%C3%A9e_des_Champions_logo_%282024%29.svg'),
  ('Supercoppa Italiana', 'cup', 'https://upload.wikimedia.org/wikipedia/en/8/87/Supercoppa_Italiana_logo.svg'),
  ('DFL-Supercup', 'cup', 'https://upload.wikimedia.org/wikipedia/en/1/15/Franz_Beckenbauer_Supercup_logo.svg'),
  ('FA Community Shield', 'cup', 'https://upload.wikimedia.org/wikipedia/en/d/d6/FA_Community_Shield_logo.svg'),
  ('CONCACAF Champions Cup', 'international', 'https://upload.wikimedia.org/wikipedia/commons/3/3e/CONCACAF_Champions_Cup_logo.svg')
on conflict (name) do update set type = excluded.type, trophy_url = excluded.trophy_url;

-- Clubes de las 5 ligas nuevas
insert into public.football_clubs (name, league_id, badge_url)
values
  ('BSC Young Boys', (select id from public.leagues where name = 'Swiss Super League'), 'https://upload.wikimedia.org/wikipedia/commons/c/c2/BSC_Young_Boys.svg'),
  ('FC Basel', (select id from public.leagues where name = 'Swiss Super League'), 'https://upload.wikimedia.org/wikipedia/commons/c/c1/FC_Basel_crest.svg'),
  ('Servette FC', (select id from public.leagues where name = 'Swiss Super League'), 'https://upload.wikimedia.org/wikipedia/en/f/f4/Servette_FC_crest.svg'),
  ('SK Rapid Wien', (select id from public.leagues where name = 'Austrian Bundesliga'), 'https://upload.wikimedia.org/wikipedia/commons/b/bf/SK_Rapid_Wien_Logo.svg'),
  ('FK Austria Wien', (select id from public.leagues where name = 'Austrian Bundesliga'), 'https://upload.wikimedia.org/wikipedia/commons/6/65/FK_Austria_Wien_Logo.png'),
  ('FC Red Bull Salzburg', (select id from public.leagues where name = 'Austrian Bundesliga'), 'https://upload.wikimedia.org/wikipedia/en/7/77/FC_Red_Bull_Salzburg_logo.svg'),
  ('Legia Warsaw', (select id from public.leagues where name = 'Ekstraklasa'), 'https://upload.wikimedia.org/wikipedia/en/6/6d/Legia_Warsaw_logo.svg'),
  ('Lech Poznań', (select id from public.leagues where name = 'Ekstraklasa'), 'https://upload.wikimedia.org/wikipedia/en/b/b0/KKS_Lech_Pozna%C5%84.svg'),
  ('Raków Częstochowa', (select id from public.leagues where name = 'Ekstraklasa'), 'https://upload.wikimedia.org/wikipedia/commons/a/af/Rks_rakow_crest_ai.svg'),
  ('Al Ahly SC', (select id from public.leagues where name = 'Egyptian Premier League'), 'https://upload.wikimedia.org/wikipedia/en/7/70/Al_Ahly_SC_logo.svg'),
  ('Zamalek SC', (select id from public.leagues where name = 'Egyptian Premier League'), 'https://upload.wikimedia.org/wikipedia/en/e/ef/Zamalek_SC_logo.svg'),
  ('Pyramids FC', (select id from public.leagues where name = 'Egyptian Premier League'), 'https://upload.wikimedia.org/wikipedia/en/8/87/Pyramids_FC_%282020%29.png'),
  ('Kaizer Chiefs', (select id from public.leagues where name = 'South African Premiership'), 'https://upload.wikimedia.org/wikipedia/en/1/16/Kaizer_Chiefs_logo.svg'),
  ('Orlando Pirates', (select id from public.leagues where name = 'South African Premiership'), 'https://upload.wikimedia.org/wikipedia/en/9/95/Orlando_Pirates_FC_logo.svg'),
  ('Mamelodi Sundowns', (select id from public.leagues where name = 'South African Premiership'), 'https://upload.wikimedia.org/wikipedia/en/c/c6/Mamelodi_Sundowns_F.C.svg')
on conflict (name) do update set league_id = excluded.league_id, badge_url = excluded.badge_url;

-- Recordatorio: revisa Admin → Estadios y Admin → Selecciones después de correr este script.
