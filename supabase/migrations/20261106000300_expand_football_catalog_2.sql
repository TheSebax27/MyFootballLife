-- Tercera ronda de ampliación del catálogo de Admin: 5 ligas nuevas,
-- 5 copas domésticas y 45 clubes más (reales, con escudo donde se encontró).
-- Requiere haber corrido antes 20261106000100 y 20261106000200
-- (dejan los "unique (name)" que usa el "on conflict" de este script).
-- Seguro de correr más de una vez.

-- ============================================================
-- Ligas nuevas (5)
-- ============================================================
insert into public.leagues (name, country, logo_url) values
  ('Primera División (Chile)', 'Chile', 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/ce/LigaPrimeraChile.png/250px-LigaPrimeraChile.png'),
  ('Categoría Primera A', 'Colombia', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/BetPlay-Dimayor_logo.svg/250px-BetPlay-Dimayor_logo.svg.png'),
  ('Primera División (Uruguay)', 'Uruguay', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Liga_AUF_Uruguaya_-_logo_azul.png/250px-Liga_AUF_Uruguaya_-_logo_azul.png'),
  ('J1 League', 'Japan', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/J1_league_logo_26.svg/250px-J1_league_logo_26.svg.png'),
  ('A-League Men', 'Australia', null)
on conflict (name) do update set country = excluded.country, logo_url = excluded.logo_url;

-- ============================================================
-- Copas domésticas nuevas (5)
-- ============================================================
insert into public.football_competitions (name, type, country, trophy_url) values
  ('FA Cup', 'cup', 'England', 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d5/FA_Cup_logo_%282020%29.svg/250px-FA_Cup_logo_%282020%29.svg.png'),
  ('Copa del Rey', 'cup', 'Spain', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Copa_del_Rey_logo_%282021%29.svg/250px-Copa_del_Rey_logo_%282021%29.svg.png'),
  ('Coppa Italia', 'cup', 'Italy', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Logo_of_Coppa_Italia_Frecciarossa_%282024-2025%29.svg/250px-Logo_of_Coppa_Italia_Frecciarossa_%282024-2025%29.svg.png'),
  ('DFB-Pokal', 'cup', 'Germany', 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/76/DFB-Pokal_Logo_2026.svg/250px-DFB-Pokal_Logo_2026.svg.png'),
  ('Copa do Brasil', 'cup', 'Brazil', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Copa_do_Brasil_logo_%282018%29.svg/250px-Copa_do_Brasil_logo_%282018%29.svg.png')
on conflict (name) do update set trophy_url = excluded.trophy_url;

-- ============================================================
-- Más clubes en las 15 ligas ya cargadas (30)
-- ============================================================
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
  ('Al Shabab', (select id from public.leagues where name = 'Saudi Pro League'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/2d/Al_Shabab_FC_%28Riyadh%29.svg/250px-Al_Shabab_FC_%28Riyadh%29.svg.png')
on conflict (name) do update set league_id = excluded.league_id, badge_url = excluded.badge_url;

-- ============================================================
-- Clubes de las 5 ligas nuevas (15)
-- ============================================================
insert into public.football_clubs (name, league_id, badge_url) values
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
