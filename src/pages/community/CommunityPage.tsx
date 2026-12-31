import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  Users, Trophy, Target, Gamepad2, Search, X, Share2, Eye, Globe2, ArrowRight,
} from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import { useAuth } from '@/hooks/useAuth'
import { useGames } from '@/hooks/useGames'
import { supabase } from '@/services/supabase/client'
import { MODE_LABEL } from '@/contexts/CareerContext'
import { cn } from '@/utils/cn'
import type { CareerRow, ProfileRow } from '@/types/database'

type PublicCareer = CareerRow & {
  gameName: string | undefined
  ownerName: string
  matches: number
  wins: number
  titles: number
}

type Tab = 'all' | 'player' | 'manager' | 'titles' | 'recent'

const TABS: { value: Tab; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'player', label: 'Jugador' },
  { value: 'manager', label: 'Director Técnico' },
  { value: 'titles', label: 'Más títulos' },
  { value: 'recent', label: 'Recientes' },
]

function ShareCareerModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth()
  const [careers, setCareers] = useState<CareerRow[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    supabase
      .from('careers')
      .select('*')
      .eq('owner_id', user.id)
      .order('updated_at', { ascending: false })
      .then(({ data }) => {
        setCareers(data ?? [])
        setLoading(false)
      })
  }, [user])

  async function makePublic(careerId: string) {
    setUpdatingId(careerId)
    const { error } = await supabase.from('careers').update({ visibility: 'public' }).eq('id', careerId)
    setUpdatingId(null)
    if (error) {
      toast.error('No se pudo compartir la carrera.')
      return
    }
    setCareers((prev) => prev.map((c) => (c.id === careerId ? { ...c, visibility: 'public' } : c)))
    toast.success('Carrera publicada en la comunidad.')
  }

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="animate-in fade-in absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-in fade-in zoom-in-95 relative w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-semibold">Compartir una carrera</p>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
        {loading ? (
          <PageSpinner className="justify-center py-8" />
        ) : careers.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no tienes carreras creadas.</p>
        ) : (
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {careers.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 rounded-lg border border-border/60 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{MODE_LABEL[c.mode] ?? c.mode}</p>
                </div>
                {c.visibility === 'public' ? (
                  <Badge variant="success" className="shrink-0">Pública</Badge>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0 text-xs"
                    disabled={updatingId === c.id}
                    onClick={() => makePublic(c.id)}
                  >
                    {updatingId === c.id ? 'Publicando...' : 'Hacer pública'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          También podés cambiar la visibilidad de cada carrera desde su edición.
        </p>
      </div>
    </div>,
    document.body,
  )
}

export function CommunityPage() {
  const games = useGames()
  const [careers, setCareers] = useState<PublicCareer[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<Tab>('all')
  const [shareOpen, setShareOpen] = useState(false)

  useEffect(() => {
    async function load() {
      const { data: careerRows } = await supabase
        .from('careers')
        .select('*')
        .eq('visibility', 'public')
        .order('created_at', { ascending: false })
        .limit(60)

      const list = (careerRows as CareerRow[]) ?? []
      const ids = list.map((c) => c.id)
      const ownerIds = [...new Set(list.map((c) => c.owner_id))]

      const [{ data: profileRows }, { data: matchRows }, { data: titleRows }] = await Promise.all([
        ownerIds.length > 0
          ? supabase.from('profiles').select('id, username, display_name').in('id', ownerIds)
          : Promise.resolve({ data: [] as ProfileRow[] }),
        ids.length > 0
          ? supabase.from('matches').select('career_id, result').in('career_id', ids)
          : Promise.resolve({ data: [] }),
        ids.length > 0
          ? supabase.from('career_titles').select('career_id').in('career_id', ids)
          : Promise.resolve({ data: [] }),
      ])

      const profileMap = new Map((profileRows ?? []).map((p) => [p.id, p.display_name || p.username]))
      const matchAgg: Record<string, { matches: number; wins: number }> = {}
      for (const m of matchRows ?? []) {
        const a = matchAgg[m.career_id] ?? { matches: 0, wins: 0 }
        a.matches += 1
        if (m.result === 'W') a.wins += 1
        matchAgg[m.career_id] = a
      }
      const titleAgg: Record<string, number> = {}
      for (const t of titleRows ?? []) {
        titleAgg[t.career_id] = (titleAgg[t.career_id] ?? 0) + 1
      }

      setCareers(
        list.map((c) => ({
          ...c,
          gameName: games.find((g) => g.id === c.game_id)?.name,
          ownerName: profileMap.get(c.owner_id) ?? 'Entrenador anónimo',
          matches: matchAgg[c.id]?.matches ?? 0,
          wins: matchAgg[c.id]?.wins ?? 0,
          titles: titleAgg[c.id] ?? 0,
        })),
      )
      setLoading(false)
    }
    load()
  }, [games])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    let list = careers.filter((c) => {
      const matchesMode = tab !== 'player' && tab !== 'manager' ? true : c.mode === tab
      const matchesSearch =
        !term ||
        c.name.toLowerCase().includes(term) ||
        c.ownerName.toLowerCase().includes(term) ||
        Boolean(c.manager_name?.toLowerCase().includes(term))
      return matchesMode && matchesSearch
    })
    if (tab === 'titles') list = [...list].sort((a, b) => b.titles - a.titles)
    if (tab === 'recent') list = [...list].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    return list
  }, [careers, search, tab])

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Comunidad</h1>
            <p className="mt-1 text-muted-foreground">Carreras que otros usuarios hicieron públicas.</p>
          </div>
          <Button onClick={() => setShareOpen(true)} className="gap-2">
            <Share2 className="size-4" />
            Compartir mi carrera
          </Button>
        </div>

        {!loading && careers.length > 0 && (
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar carreras, jugadores o DTs..."
                className="pl-9"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1 rounded-lg border border-border/60 bg-card p-1">
              {TABS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTab(t.value)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                    tab === t.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <PageSpinner className="justify-center py-20" />
        ) : careers.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-20 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
              <Users className="size-7 text-primary" />
            </div>
            <div>
              <p className="text-lg font-semibold">Todavía no hay carreras públicas</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Marca una carrera como "Pública" al crearla o editarla para que aparezca acá y puedas compartir tu trayectoria con la comunidad.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button asChild size="sm" className="gap-1.5">
                <Link to="/careers">
                  Ir a mis carreras <ArrowRight className="size-3.5" />
                </Link>
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShareOpen(true)}>
                Saber más sobre la comunidad
              </Button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-20 text-center">
            <Search className="size-6 text-muted-foreground" />
            <p className="font-medium">Sin resultados</p>
            <p className="text-sm text-muted-foreground">Prueba con otro nombre o filtro.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((career) => (
              <Link
                key={career.id}
                to={`/community/${career.id}`}
                className="card-interactive group flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-xs"
              >
                <div className="flex flex-wrap gap-1.5">
                  {career.gameName && <Badge variant="secondary">{career.gameName}</Badge>}
                  <Badge variant="outline">{MODE_LABEL[career.mode] ?? career.mode}</Badge>
                </div>
                <div className="flex-1">
                  <h2 className="font-semibold leading-snug transition-colors group-hover:text-primary">
                    {career.name}
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">{career.ownerName}</p>
                </div>
                <div className="flex items-center gap-4 border-t border-border/40 pt-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Gamepad2 className="size-3.5" /> {career.matches} PJ
                  </span>
                  <span className="flex items-center gap-1">
                    <Target className="size-3.5" /> {career.wins} V
                  </span>
                  <span className="flex items-center gap-1">
                    <Trophy className="size-3.5 text-yellow-400" /> {career.titles}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Destacados y consejos de la comunidad */}
        <div className="mt-10">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Destacados y consejos
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-start gap-3 rounded-xl border border-border/50 bg-card p-4">
              <Eye className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">Visibilidad total</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Controlá quién ve tus estadísticas y títulos desde tus ajustes de perfil.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-border/50 bg-card p-4">
              <Trophy className="mt-0.5 size-5 shrink-0 text-gold" />
              <div>
                <p className="text-sm font-semibold">Compite y destaca</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Las carreras más exitosas y activas aparecen en el ranking global.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-border/50 bg-card p-4">
              <Globe2 className="mt-0.5 size-5 shrink-0 text-blue-400" />
              <div>
                <p className="text-sm font-semibold">Aprende de otros</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Explora tácticas, plantillas y fichajes de otros directores técnicos del mundo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {shareOpen && <ShareCareerModal onClose={() => setShareOpen(false)} />}
    </AppShell>
  )
}
