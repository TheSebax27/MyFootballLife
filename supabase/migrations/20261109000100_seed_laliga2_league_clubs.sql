-- ============================================================================
-- LaLiga 2 (Segunda División de España / LaLiga Hypermotion) como liga
-- jugable, con sus 22 clubes de la temporada 2026/27.
-- Antes solo existía como "competición" (para el trofeo en Títulos); esto la
-- suma también a public.leagues + public.football_clubs para poder elegirla
-- al crear una carrera.
-- Podés correr este script más de una vez: los "on conflict" evitan duplicados.
-- ============================================================================

insert into public.leagues (name, country, logo_url) values
  ('LaLiga 2', 'Spain', 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/LaLiga_Hypermotion_2023_Vertical_Logo.svg/250px-LaLiga_Hypermotion_2023_Vertical_Logo.svg.png')
on conflict (name) do update set country = excluded.country, logo_url = excluded.logo_url;

insert into public.football_clubs (name, league_id, badge_url) values
  ('Albacete Balompié', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/37/Albacete_balompie.svg/250px-Albacete_balompie.svg.png'),
  ('UD Almería', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/4a/UD_Almeria_logo.svg/250px-UD_Almeria_logo.svg.png'),
  ('FC Andorra', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/e9/FC_Andorra_logo.svg/250px-FC_Andorra_logo.svg.png'),
  ('Burgos CF', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d6/Burgos_CF_logo.svg/250px-Burgos_CF_logo.svg.png'),
  ('Cádiz CF', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/58/C%C3%A1diz_CF_logo.svg/250px-C%C3%A1diz_CF_logo.svg.png'),
  ('CD Castellón', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f5/Logo_of_CD_Castell%C3%B3n.svg/250px-Logo_of_CD_Castell%C3%B3n.svg.png'),
  ('Celta Fortuna', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/1/12/RC_Celta_de_Vigo_logo.svg/250px-RC_Celta_de_Vigo_logo.svg.png'),
  ('AD Ceuta FC', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/b3/AD_Ceuta_FC_logo.svg/250px-AD_Ceuta_FC_logo.svg.png'),
  ('Córdoba CF', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/96/C%C3%B3rdoba_CF_logo.svg/250px-C%C3%B3rdoba_CF_logo.svg.png'),
  ('SD Eibar', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/3b/SD_Eibar_logo_2016.svg/250px-SD_Eibar_logo_2016.svg.png'),
  ('CD Eldense', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/37/CD_Eldense_logo.svg/250px-CD_Eldense_logo.svg.png'),
  ('Girona FC', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f7/Girona_FC_Logo.svg/250px-Girona_FC_Logo.svg.png'),
  ('Granada CF', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d5/Logo_of_Granada_Club_de_F%C3%BAtbol.svg/250px-Logo_of_Granada_Club_de_F%C3%BAtbol.svg.png'),
  ('UD Las Palmas', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/20/UD_Las_Palmas_logo.svg/250px-UD_Las_Palmas_logo.svg.png'),
  ('CD Leganés', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/b8/Club_Deportivo_Legan%C3%A9s_logo.svg/250px-Club_Deportivo_Legan%C3%A9s_logo.svg.png'),
  ('RCD Mallorca', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/e0/Rcd_mallorca.svg/250px-Rcd_mallorca.svg.png'),
  ('Real Oviedo', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/6/6e/Real_Oviedo_logo.svg/250px-Real_Oviedo_logo.svg.png'),
  ('Real Sociedad B', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f1/Real_Sociedad_logo.svg/250px-Real_Sociedad_logo.svg.png'),
  ('CE Sabadell FC', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/77/CE_Sabadell_FC_logo.svg/250px-CE_Sabadell_FC_logo.svg.png'),
  ('Real Sporting de Gijón', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/48/Real_Sporting_de_Gijon.svg/250px-Real_Sporting_de_Gijon.svg.png'),
  ('CD Tenerife', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/3a/CD_Tenerife_emblem.svg/250px-CD_Tenerife_emblem.svg.png'),
  ('Real Valladolid', (select id from public.leagues where name = 'LaLiga 2'), 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/a9/Real_Valladolid_CF_crest.svg/250px-Real_Valladolid_CF_crest.svg.png')
on conflict (name) do update set league_id = excluded.league_id, badge_url = excluded.badge_url;
