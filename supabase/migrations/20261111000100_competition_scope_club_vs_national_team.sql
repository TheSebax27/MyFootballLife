-- ============================================================================
-- Separa las competiciones de clubes de las de selecciones nacionales, y suma
-- los torneos continentales de selecciones que faltaban. Antes el filtro de
-- "Competición" en Títulos solo miraba la confederación, así que una copa
-- doméstica de club (FA Cup, Copa del Rey, etc.) se seguía mostrando incluso
-- al elegir la selección nacional en vez de un club.
-- No borra ni renombra nada existente. Pegá y corré esto en el SQL Editor de
-- Supabase. Es seguro de correr más de una vez.
-- ============================================================================

-- 1. Columna nueva (nullable, no rompe filas existentes)
ALTER TABLE public.football_competitions
  ADD COLUMN IF NOT EXISTS scope text; -- 'club' | 'national_team', NULL para filas que no son un trofeo de título (ej. LaLiga 2, que es una liga)

-- 2. Backfill: torneos de selecciones nacionales
UPDATE public.football_competitions SET scope = 'national_team' WHERE name IN (
  'Copa América', 'FIFA World Cup'
);

-- 3. Backfill: todo lo demás que sea copa/torneo de clubes
UPDATE public.football_competitions SET scope = 'club' WHERE name IN (
  'UEFA Champions League', 'UEFA Europa League', 'UEFA Europa Conference League',
  'UEFA Super Cup', 'UEFA Women''s Champions League',
  'Copa Libertadores', 'Copa Sudamericana', 'Recopa Sudamericana',
  'AFC Champions League Elite', 'CONCACAF Champions Cup',
  'CAF Champions League', 'CAF Confederation Cup', 'OFC Champions League',
  'FIFA Club World Cup',
  'FA Cup', 'Copa del Rey', 'Coppa Italia', 'DFB-Pokal', 'Copa do Brasil',
  'Supercopa de España', 'Trophée des Champions', 'Supercoppa Italiana',
  'DFL-Supercup', 'FA Community Shield', 'Carabao Cup'
);

-- LaLiga 2 queda con scope = NULL a propósito: esa fila no es un trofeo de
-- título, es solo para mostrar el logo real en Títulos cuando coincide el
-- nombre de la competición (ver TitlesPage.tsx / TitleDetailPage.tsx).

-- 4. Torneos de selecciones que faltaban, uno por confederación (cada logo
--    verificado cargando antes de incluirlo).
insert into public.football_competitions (name, type, country, trophy_url, confederation, scope) values
  ('UEFA European Championship', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Coupe_Henri_Delaunay_2017.jpg/250px-Coupe_Henri_Delaunay_2017.jpg', 'UEFA', 'national_team'),
  ('AFC Asian Cup', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/4d/AFC_Asian_Cup.png/250px-AFC_Asian_Cup.png', 'AFC', 'national_team'),
  ('CONCACAF Gold Cup', 'international', null, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Concacaf_Gold_Cup_2021.svg/250px-Concacaf_Gold_Cup_2021.svg.png', 'CONCACAF', 'national_team'),
  ('Africa Cup of Nations', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/cf/Africa_Cup_of_Nation_official_logo.png/250px-Africa_Cup_of_Nation_official_logo.png', 'CAF', 'national_team'),
  ('OFC Nations Cup', 'international', null, 'https://thumb.wikimedia.org/wikipedia/en/thumb/c/c9/OFC_Men%27s_Nations_Cup.jpg/250px-OFC_Men%27s_Nations_Cup.jpg', 'OFC', 'national_team')
on conflict (name) do update set trophy_url = excluded.trophy_url, confederation = excluded.confederation, scope = excluded.scope;
