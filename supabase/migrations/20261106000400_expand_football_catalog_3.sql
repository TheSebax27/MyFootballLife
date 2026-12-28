-- Cuarta ronda de ampliación del catálogo de Admin: 5 ligas nuevas,
-- 5 competiciones nuevas y 55 clubes más (reales, con escudo donde se encontró).
-- Requiere haber corrido antes 20261106000100, 20261106000200 y 20261106000300
-- (dejan los "unique (name)" que usa el "on conflict" de este script).
-- Seguro de correr más de una vez.

-- ============================================================
-- Ligas nuevas (5)
-- ============================================================
insert into public.leagues (name, country, logo_url) values
  ('Super League Greece', 'Greece', 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/54/Super_League_Greece_logo.svg/250px-Super_League_Greece_logo.svg.png'),
  ('Danish Superliga', 'Denmark', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/3F_Superliga_Logo_2024.png/250px-3F_Superliga_Logo_2024.png'),
  ('Chinese Super League', 'China', 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/8e/Chinese_Super_League.svg/250px-Chinese_Super_League.svg.png'),
  ('Ecuadorian Serie A', 'Ecuador', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Football_of_Ecuador_-_Liga_Pro_logo_%28normal%29.svg/250px-Football_of_Ecuador_-_Liga_Pro_logo_%28normal%29.svg.png'),
  ('Costa Rican Primera División', 'Costa Rica', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Liga_Promerica.svg/250px-Liga_Promerica.svg.png')
on conflict (name) do update set country = excluded.country, logo_url = excluded.logo_url;

-- ============================================================
-- Competiciones nuevas (5)
-- ============================================================
insert into public.football_competitions (name, type, country, trophy_url) values
  ('UEFA Super Cup', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/0b/UEFA_Super_Cup_logo.svg/250px-UEFA_Super_Cup_logo.svg.png'),
  ('Copa Sudamericana', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/c2/CONMEBOL_Sudamericana_logo_%282017%29.svg/250px-CONMEBOL_Sudamericana_logo_%282017%29.svg.png'),
  ('AFC Champions League Elite', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d7/AFC_Champions_League_Elite_logo.svg/250px-AFC_Champions_League_Elite_logo.svg.png'),
  ('Recopa Sudamericana', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/48/Recopa_sudamericana_logo.png/250px-Recopa_sudamericana_logo.png'),
  ('Supercopa de España', 'cup', 'Spain', 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/fa/Supercopa-de-Espa%C3%B1a-RFEF.svg/250px-Supercopa-de-Espa%C3%B1a-RFEF.svg.png')
on conflict (name) do update set trophy_url = excluded.trophy_url;

-- ============================================================
-- Más clubes en las 20 ligas ya cargadas (40)
-- ============================================================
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
  ('Al Ettifaq', (select id from public.leagues where name = 'Saudi Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/34/Al-Ettifaq_FC_logo.svg/250px-Al-Ettifaq_FC_logo.svg.png')
on conflict (name) do update set league_id = excluded.league_id, badge_url = excluded.badge_url;

-- ============================================================
-- Clubes de las 5 ligas nuevas (15)
-- ============================================================
insert into public.football_clubs (name, league_id, badge_url) values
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
