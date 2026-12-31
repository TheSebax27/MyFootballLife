-- Agrega LaLiga 2 (Segunda División de España) al catálogo de competiciones,
-- para que los títulos de esa competición muestren el trofeo/logo real.
insert into public.football_competitions (name, type, country, trophy_url) values
  ('LaLiga 2', 'league', 'Spain', 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/LaLiga_Hypermotion_2023_Vertical_Logo.svg/250px-LaLiga_Hypermotion_2023_Vertical_Logo.svg.png')
on conflict (name) do update set trophy_url = excluded.trophy_url;
