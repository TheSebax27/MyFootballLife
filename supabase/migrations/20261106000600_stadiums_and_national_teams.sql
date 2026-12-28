-- ============================================================
-- Catálogo de Admin: estadios y selecciones nacionales
-- Mismo patrón que leagues / football_clubs / football_competitions:
-- todos leen, solo el admin escribe.
-- ============================================================

-- 1. Estadios
CREATE TABLE IF NOT EXISTS public.stadiums (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  city        text,
  country     text,
  capacity    integer,
  image_url   text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  constraint stadiums_capacity_nonneg check (capacity is null or capacity >= 0)
);

-- 2. Selecciones nacionales
CREATE TABLE IF NOT EXISTS public.national_teams (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  confederation text, -- UEFA, CONMEBOL, CONCACAF, AFC, CAF, OFC
  flag_url      text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- 3. Vínculo opcional: estadio local de un club del catálogo
ALTER TABLE public.football_clubs
  ADD COLUMN IF NOT EXISTS home_stadium_id uuid REFERENCES public.stadiums(id) ON DELETE SET NULL;

-- 4. updated_at triggers (reutiliza public.set_updated_at, ya creada en 20261104000200)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'stadiums_updated_at') THEN
    CREATE TRIGGER stadiums_updated_at BEFORE UPDATE ON public.stadiums
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'national_teams_updated_at') THEN
    CREATE TRIGGER national_teams_updated_at BEFORE UPDATE ON public.national_teams
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- 5. RLS
ALTER TABLE public.stadiums        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.national_teams  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "stadiums_read_all"       ON public.stadiums       FOR SELECT USING (true);
CREATE POLICY "national_teams_read_all" ON public.national_teams FOR SELECT USING (true);

CREATE POLICY "stadiums_admin_write" ON public.stadiums
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
  );

CREATE POLICY "national_teams_admin_write" ON public.national_teams
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
  );

-- 6. Nombres únicos para poder seedear con "on conflict"
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'stadiums_name_unique') THEN
    ALTER TABLE public.stadiums ADD CONSTRAINT stadiums_name_unique UNIQUE (name);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'national_teams_name_unique') THEN
    ALTER TABLE public.national_teams ADD CONSTRAINT national_teams_name_unique UNIQUE (name);
  END IF;
END $$;
