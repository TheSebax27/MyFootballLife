-- ============================================================================
-- Catálogo de ligas y competiciones de EA Sports FC 27, completo.
-- Agrega las ligas/torneos confirmados en la página oficial de EA
-- (ea.com/games/ea-sports-fc/news/fc-27-authenticity) que todavía no
-- estaban en el catálogo. No duplica nada ya existente (La Liga,
-- Bundesliga, Premier League, Ligue 1, Serie A, Liga MX, Süper Lig,
-- Liga Portugal/Primeira Liga, Belgian Pro League, Eredivisie,
-- Argentina, Arabia Saudita, Eredivisie, etc. ya estaban seedeados).
-- Pegá y corré esto en el SQL Editor de Supabase.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LIGAS NUEVAS (masculinas)
-- ----------------------------------------------------------------------------
insert into public.leagues (name, country, logo_url) values
  ('K League 1', 'South Korea', 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/2d/K_League_1.svg/250px-K_League_1.svg.png'),
  ('Liga 1 (Perú)', 'Peru', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Liga_1_%28Peru%29_logo.svg/250px-Liga_1_%28Peru%29_logo.svg.png'),
  ('League of Ireland Premier Division', 'Ireland', 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/3d/League_of_Ireland_Men%27s_Premier_Division_logo.png/250px-League_of_Ireland_Men%27s_Premier_Division_logo.png'),
  ('Allsvenskan', 'Sweden', 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/4a/Allsvenskan_logo.svg/250px-Allsvenskan_logo.svg.png'),
  ('Eliteserien', 'Norway', 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/50/Eliteserien_logo.svg/250px-Eliteserien_logo.svg.png'),
  ('3. Liga', 'Germany', 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/bc/3._Liga_logo_%282019%29.svg/250px-3._Liga_logo_%282019%29.svg.png'),
  ('EFL Championship', 'England', 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/0f/EFL_Championship_Logo.svg/250px-EFL_Championship_Logo.svg.png'),
  ('EFL League One', 'England', 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/EFL_League_One_Logo.svg/250px-EFL_League_One_Logo.svg.png'),
  ('EFL League Two', 'England', 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/93/EFL_League_Two_Logo.svg/250px-EFL_League_Two_Logo.svg.png')
on conflict (name) do update set country = excluded.country, logo_url = excluded.logo_url;

-- ----------------------------------------------------------------------------
-- LIGAS NUEVAS (femeninas)
-- ----------------------------------------------------------------------------
insert into public.leagues (name, country, logo_url) values
  ('Women''s Super League', 'England', 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/e6/Women%27s_Super_League.svg/250px-Women%27s_Super_League.svg.png'),
  ('Liga F', 'Spain', 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/b3/Ligafwomen.svg/250px-Ligafwomen.svg.png'),
  ('Frauen-Bundesliga', 'Germany', 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/c9/Frauen-Bundesliga_logo_%282019%29.svg/250px-Frauen-Bundesliga_logo_%282019%29.svg.png'),
  ('Première Ligue', 'France', 'https://upload.wikimedia.org/wikipedia/en/7/74/Premi%C3%A8re_Ligue.png'),
  ('National Women''s Soccer League', 'United States', 'https://thumb.wikimedia.org/wikipedia/en/thumb/1/1e/NWSL_logo.svg/250px-NWSL_logo.svg.png')
on conflict (name) do update set country = excluded.country, logo_url = excluded.logo_url;

-- ----------------------------------------------------------------------------
-- COMPETICIONES NUEVAS
-- ----------------------------------------------------------------------------
insert into public.football_competitions (name, type, country, trophy_url) values
  ('Carabao Cup', 'cup', 'England', 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/EFL_%28Carabao%29_Cup_Logo.svg/250px-EFL_%28Carabao%29_Cup_Logo.svg.png'),
  ('UEFA Women''s Champions League', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/1/18/UEFA_Women%27s_Champions_League_logo_%282021%29.svg/250px-UEFA_Women%27s_Champions_League_logo_%282021%29.svg.png')
on conflict (name) do update set trophy_url = excluded.trophy_url;
