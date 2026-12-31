-- ============================================================================
-- Agrega "confederation" a leagues y football_competitions para poder filtrar
-- las competiciones continentales (Champions League, Libertadores, etc.) por
-- la confederación real del club/selección, en vez de mostrar todas a todos.
-- No borra ni renombra nada existente. Pegá y corré esto en el SQL Editor de
-- Supabase. Es seguro de correr más de una vez.
-- ============================================================================

-- 1. Columnas nuevas (nullable, no rompen filas existentes)
ALTER TABLE public.leagues
  ADD COLUMN IF NOT EXISTS confederation text; -- UEFA, CONMEBOL, CONCACAF, AFC, CAF, OFC

ALTER TABLE public.football_competitions
  ADD COLUMN IF NOT EXISTS confederation text; -- UEFA, CONMEBOL, CONCACAF, AFC, CAF, OFC, o NULL para copas domésticas de un país puntual y torneos globales (Mundial, Club World Cup)

-- 2. Backfill de confederation en leagues, agrupado por país
UPDATE public.leagues SET confederation = 'UEFA' WHERE country IN (
  'England', 'Spain', 'Italy', 'Germany', 'France', 'Netherlands', 'Portugal',
  'Scotland', 'Belgium', 'Turkey', 'Greece', 'Denmark', 'Suiza', 'Switzerland',
  'Austria', 'Polonia', 'Poland', 'Ireland', 'Sweden', 'Norway'
);

UPDATE public.leagues SET confederation = 'CONMEBOL' WHERE country IN (
  'Brazil', 'Argentina', 'Chile', 'Colombia', 'Uruguay', 'Ecuador', 'Peru'
);

UPDATE public.leagues SET confederation = 'CONCACAF' WHERE country IN (
  'Mexico', 'United States', 'Costa Rica'
);

UPDATE public.leagues SET confederation = 'AFC' WHERE country IN (
  'Saudi Arabia', 'Japan', 'Australia', 'China', 'South Korea'
);

UPDATE public.leagues SET confederation = 'CAF' WHERE country IN (
  'Egipto', 'Egypt', 'Sudáfrica', 'South Africa'
);

-- 3. Backfill de confederation en football_competitions (solo las continentales
--    de clubes; copas domésticas y torneos globales quedan con confederation NULL
--    a propósito, así se siguen mostrando siempre, sin filtrar por país porque
--    varias ya tienen country en NULL en los datos existentes).
UPDATE public.football_competitions SET confederation = 'UEFA' WHERE name IN (
  'UEFA Champions League', 'UEFA Europa League', 'UEFA Europa Conference League',
  'UEFA Super Cup', 'UEFA Women''s Champions League'
);

UPDATE public.football_competitions SET confederation = 'CONMEBOL' WHERE name IN (
  'Copa Libertadores', 'Copa Sudamericana', 'Recopa Sudamericana', 'Copa América'
);

UPDATE public.football_competitions SET confederation = 'AFC' WHERE name IN (
  'AFC Champions League Elite'
);

UPDATE public.football_competitions SET confederation = 'CONCACAF' WHERE name IN (
  'CONCACAF Champions Cup'
);

-- 4. Competiciones continentales que faltaban (CAF y OFC) para que cada
--    confederación tenga su propio trofeo de clubes. Nada de lo existente se toca.
insert into public.football_competitions (name, type, country, trophy_url, confederation) values
  ('CAF Champions League', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d5/CAF_Champions_League.png/250px-CAF_Champions_League.png', 'CAF'),
  ('CAF Confederation Cup', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/50/CAF-Confederation-Cup.png/250px-CAF-Confederation-Cup.png', 'CAF'),
  ('OFC Champions League', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/46/Ofc-champions-league-logo-%282013%29.png/250px-Ofc-champions-league-logo-%282013%29.png', 'OFC')
on conflict (name) do update set trophy_url = excluded.trophy_url, confederation = excluded.confederation;
