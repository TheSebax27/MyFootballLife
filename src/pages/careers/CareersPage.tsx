import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, X, Clock, Gamepad2, Target, Users as UsersIcon, Star, TrendingUp, XCircle, Percent, Trophy, Timer, LayoutGrid, User, Shield } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { PageSpinner } from '@/components/ui/spinner'
import { useAuth } from '@/hooks/useAuth'
import { useGames } from '@/hooks/useGames'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'
import { supabase } from '@/services/supabase/client'
import { cn } from '@/utils/cn'
import type { CareerRow, GameRow, SeasonRow } from '@/types/database'

type CareerWithGame = CareerRow & { game: GameRow | undefined }
type CareerStats = { matches: number; wins: number; losses: number; goals: number; assists: number; yellowCards: number }

const MODE_LABEL: Record<string, string> = {
  manager: 'Director Técnico',
  player: 'Jugador',
}

const STATUS_LABEL: Record<string, string> = {
  active: 'Activa',
  finished: 'Finalizada',
  archived: 'Archivada',
}

const STATUS_DOT: Record<string, string> = {
  active: 'bg-emerald-400',
  finished: 'bg-muted-foreground',
  archived: 'bg-amber-400',
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days < 1) return 'hoy'
  if (days === 1) return 'ayer'
  if (days < 30) return `hace ${days}d`
  return new Date(dateStr).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function CareersPage() {
  const { user } = useAuth()
  const games = useGames()
  const { clubs, nationalTeams } = useFootballCatalog()
  const [careers, setCareers] = useState<CareerWithGame[]>([])
  const [careerStats, setCareerStats] = useState<Record<string, CareerStats>>({})
  const [currentSeasons, setCurrentSeasons] = useState<Record<string, SeasonRow>>({})
  const [titlesCount, setTitlesCount] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modeFilter, setModeFilter] = useState<'all' | 'player' | 'manager'>('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortKey, setSortKey] = useState<'recent' | 'name' | 'matches'>('recent')
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!user) return
    async function load() {
      const { data } = await supabase
        .from('careers')
        .select('*')
        .eq('owner_id', user!.id)
        .order('updated_at', { ascending: false })

      const rows = data ?? []
      setCareers(rows.map((c) => ({ ...c, game: games.find((g) => g.id === c.game_id) })))

      const ids = rows.map((c) => c.id)
      if (ids.length === 0) {
        setLoading(false)
        return
      }

      const [{ data: matchRows }, { data: eventRows }, { data: seasonRows }, { data: titleRows }] = await Promise.all([
        supabase.from('matches').select('career_id, result').in('career_id', ids),
        supabase.from('match_events').select('career_id, event_type').in('career_id', ids).in('event_type', ['goal', 'assist', 'yellow_card']),
        supabase.from('seasons').select('*').in('career_id', ids).order('start_year', { ascending: false }),
        supabase.from('career_titles').select('career_id').in('career_id', ids),
      ])

      const perCareer: Record<string, CareerStats> = {}
      for (const m of matchRows ?? []) {
        const s = perCareer[m.career_id] ?? { matches: 0, wins: 0, losses: 0, goals: 0, assists: 0, yellowCards: 0 }
        s.matches += 1
        if (m.result === 'W') s.wins += 1
        if (m.result === 'L') s.losses += 1
        perCareer[m.career_id] = s
      }
      for (const e of eventRows ?? []) {
        const s = perCareer[e.career_id] ?? { matches: 0, wins: 0, losses: 0, goals: 0, assists: 0, yellowCards: 0 }
        if (e.event_type === 'goal') s.goals += 1
        if (e.event_type === 'assist') s.assists += 1
        if (e.event_type === 'yellow_card') s.yellowCards += 1
        perCareer[e.career_id] = s
      }
      setCareerStats(perCareer)

      const seasonMap: Record<string, SeasonRow> = {}
      for (const s of seasonRows ?? []) {
        if (s.status === 'in_progress' && !seasonMap[s.career_id]) seasonMap[s.career_id] = s
      }
      for (const s of seasonRows ?? []) {
        if (!seasonMap[s.career_id]) seasonMap[s.career_id] = s
      }
      setCurrentSeasons(seasonMap)

      const titleMap: Record<string, number> = {}
      for (const t of titleRows ?? []) {
        titleMap[t.career_id] = (titleMap[t.career_id] ?? 0) + 1
      }
      setTitlesCount(titleMap)

      setLoading(false)
    }
    load()
  }, [user?.id, games])

  const filteredCareers = useMemo(() => {
    const term = search.trim().toLowerCase()
    const list = careers.filter((career) => {
      const matchesMode = modeFilter === 'all' || career.mode === modeFilter
      const matchesStatus = statusFilter === 'all' || career.status === statusFilter
      const matchesSearch =
        !term ||
        career.name.toLowerCase().includes(term) ||
        Boolean(career.manager_name?.toLowerCase().includes(term))
      return matchesMode && matchesStatus && matchesSearch
    })
    if (sortKey === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name))
    if (sortKey === 'matches') return [...list].sort((a, b) => (careerStats[b.id]?.matches ?? 0) - (careerStats[a.id]?.matches ?? 0))
    return [...list].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
  }, [careers, search, modeFilter, statusFilter, sortKey, careerStats])

  const clubBadgeMap = Object.fromEntries(clubs.filter((c) => c.badge_url).map((c) => [c.name, c.badge_url as string]))
  const teamFlagMap = Object.fromEntries(nationalTeams.filter((t) => t.flag_url).map((t) => [t.name, t.flag_url as string]))
  function crestFor(career: CareerRow) {
    const name = currentSeasons[career.id]?.club_name || career.club_name
    if (!name) return null
    return clubBadgeMap[name] ?? teamFlagMap[name] ?? null
  }

  const totals = useMemo(() => {
    const matches = Object.values(careerStats).reduce((acc, s) => acc + s.matches, 0)
    const titles = Object.values(titlesCount).reduce((acc, n) => acc + n, 0)
    const hours = Math.round(matches * 1.5 * 10) / 10
    return { careers: careers.length, matches, titles, hours }
  }, [careerStats, titlesCount, careers.length])

  const tabs: { value: 'all' | 'player' | 'manager'; label: string }[] = [
    { value: 'all', label: 'Todas' },
    { value: 'player', label: 'Jugador' },
    { value: 'manager', label: 'Director Técnico' },
  ]

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Carreras</h1>
            <p className="mt-1 text-muted-foreground">Todas tus trayectorias en un solo lugar.</p>
          </div>
          <Button asChild>
            <Link to="/careers/new">
              <Plus className="size-4" />
              Nueva carrera
            </Link>
          </Button>
        </div>

        {!loading && careers.length > 0 && (
          <div className="mb-6 flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={searchInputRef}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nombre o DT..."
                  className="pl-9 pr-16"
                />
                {search ? (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                ) : (
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                    Ctrl + K
                  </span>
                )}
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  <SelectItem value="active">Activa</SelectItem>
                  <SelectItem value="finished">Finalizada</SelectItem>
                  <SelectItem value="archived">Archivada</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1 rounded-lg border border-border/60 bg-card p-1">
                {tabs.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setModeFilter(t.value)}
                    className={cn(
                      'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                      modeFilter === t.value
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="hidden sm:inline">Ordenar por:</span>
                <Select value={sortKey} onValueChange={(v) => setSortKey(v as typeof sortKey)}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">Más recientes</SelectItem>
                    <SelectItem value="name">Nombre</SelectItem>
                    <SelectItem value="matches">Más partidos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <PageSpinner className="justify-center py-20" />
        ) : careers.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-20 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-muted">
              <Trophy className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">No tienes carreras todavía</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Crea tu primera carrera para empezar a registrar tu historia.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link to="/careers/new">Crear carrera</Link>
            </Button>
          </div>
        ) : filteredCareers.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-20 text-center">
            <Search className="size-6 text-muted-foreground" />
            <p className="font-medium">Sin resultados</p>
            <p className="text-sm text-muted-foreground">Prueba con otro nombre o modo.</p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCareers.map((career) => {
                const isPlayer = career.mode === 'player'
                const s = careerStats[career.id] ?? { matches: 0, wins: 0, losses: 0, goals: 0, assists: 0, yellowCards: 0 }
                const winRate = s.matches > 0 ? Math.round((s.wins / s.matches) * 100) : 0
                const crestUrl = crestFor(career)
                const season = currentSeasons[career.id]

                return (
                  <div
                    key={career.id}
                    className="card-interactive group flex flex-col overflow-hidden rounded-xl border border-border/50 bg-card"
                  >
                    {/* Banner */}
                    <div className="relative h-16 w-full overflow-hidden">
                      <img src="/images/cancha.jpg" alt="" className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-card" />
                      <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-1">
                        <span className="rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-bold text-white/90">
                          {career.game?.name ?? 'EA Sports FC'}
                        </span>
                        <span className="rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-bold text-white/90">
                          {MODE_LABEL[career.mode] ?? career.mode}
                        </span>
                        <span className="flex items-center gap-1 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-bold text-white/90">
                          <span className={cn('size-1.5 rounded-full', STATUS_DOT[career.status] ?? 'bg-muted-foreground')} />
                          {STATUS_LABEL[career.status] ?? career.status}
                        </span>
                      </div>
                    </div>

                    <Link to={`/careers/${career.id}`} className="flex flex-1 flex-col px-4 pb-4">
                      <div className="-mt-6 mb-2 flex items-center gap-3">
                        <div
                          className={cn(
                            'flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-card shadow-sm',
                            crestUrl ? 'bg-background' : isPlayer ? 'bg-emerald-500/20' : 'bg-blue-500/20',
                          )}
                        >
                          {crestUrl ? (
                            <img src={crestUrl} alt="" className="h-full w-full object-contain p-1.5" />
                          ) : isPlayer ? (
                            <User className="size-6 text-emerald-400" fill="currentColor" />
                          ) : (
                            <Shield className="size-6 text-blue-400" fill="currentColor" />
                          )}
                        </div>
                        <span
                          className={cn(
                            'mb-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                            isPlayer ? 'bg-emerald-500/15 text-emerald-400' : 'bg-blue-500/15 text-blue-400',
                          )}
                        >
                          {MODE_LABEL[career.mode] ?? career.mode}
                        </span>
                      </div>

                      <h2 className="truncate font-bold leading-snug transition-colors group-hover:text-primary">
                        {career.name}
                      </h2>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {career.game?.name ?? 'EA Sports FC'}
                        {season && ` · Temporada ${season.label}`}
                      </p>

                      {/* Stats 2x2 */}
                      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/40 pt-3">
                        <div className="flex items-center gap-2">
                          <Gamepad2 className="size-3.5 text-muted-foreground" />
                          <div>
                            <p className="text-[10px] uppercase text-muted-foreground">Partidos</p>
                            <p className="text-sm font-bold">{s.matches}</p>
                          </div>
                        </div>
                        {isPlayer ? (
                          <>
                            <div className="flex items-center gap-2">
                              <Target className="size-3.5 text-primary" />
                              <div>
                                <p className="text-[10px] uppercase text-muted-foreground">Goles</p>
                                <p className="text-sm font-bold text-primary">{s.goals}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <UsersIcon className="size-3.5 text-blue-400" />
                              <div>
                                <p className="text-[10px] uppercase text-muted-foreground">Asistencias</p>
                                <p className="text-sm font-bold text-blue-400">{s.assists}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Star className="size-3.5 text-yellow-400" />
                              <div>
                                <p className="text-[10px] uppercase text-muted-foreground">Tarjetas</p>
                                <p className="text-sm font-bold text-yellow-400">{s.yellowCards}</p>
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center gap-2">
                              <TrendingUp className="size-3.5 text-emerald-400" />
                              <div>
                                <p className="text-[10px] uppercase text-muted-foreground">Victorias</p>
                                <p className="text-sm font-bold text-emerald-400">{s.wins}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <XCircle className="size-3.5 text-red-400" />
                              <div>
                                <p className="text-[10px] uppercase text-muted-foreground">Derrotas</p>
                                <p className="text-sm font-bold text-red-400">{s.losses}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Percent className="size-3.5 text-primary" />
                              <div>
                                <p className="text-[10px] uppercase text-muted-foreground">Efectividad</p>
                                <p className="text-sm font-bold text-primary">{winRate}%</p>
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      <div className="mt-3 flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Clock className="size-3" />
                        Última actividad: {timeAgo(career.updated_at)}
                      </div>
                    </Link>

                    <div className="flex items-center gap-2 border-t border-border/40 px-4 py-2.5">
                      <Button asChild size="sm" className="flex-1 gap-1.5 text-xs font-semibold">
                        <Link to={`/careers/${career.id}`}>Continuar carrera</Link>
                      </Button>
                      <Button asChild size="sm" variant="outline" className="text-xs font-semibold">
                        <Link to={`/careers/${career.id}`}>Detalles</Link>
                      </Button>
                    </div>
                  </div>
                )
              })}

              {/* Nueva trayectoria */}
              <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border/60 bg-card/50 p-6 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                  <Plus className="size-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">Nueva trayectoria</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Inicia una nueva historia como Jugador o Director Técnico
                  </p>
                </div>
                <div className="flex w-full gap-2">
                  <Button asChild size="sm" variant="outline" className="flex-1">
                    <Link to="/careers/new?mode=player">Crear Jugador</Link>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="flex-1">
                    <Link to="/careers/new?mode=manager">Crear DT</Link>
                  </Button>
                </div>
              </div>
            </div>

            {/* Resumen de carrera */}
            <div className="mt-8 rounded-xl border border-border/50 bg-card p-5">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
                <LayoutGrid className="size-4 text-primary" />
                Resumen de carrera
              </h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="flex items-center gap-2.5">
                  <TrendingUp className="size-4 text-primary" />
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Total Carreras</p>
                    <p className="text-lg font-bold">{totals.careers}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Timer className="size-4 text-blue-400" />
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Horas jugadas (aprox.)</p>
                    <p className="text-lg font-bold">{totals.hours}h</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Trophy className="size-4 text-gold" />
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Títulos ganados</p>
                    <p className="text-lg font-bold">{totals.titles}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Gamepad2 className="size-4 text-emerald-400" />
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Partidos Totales</p>
                    <p className="text-lg font-bold">{totals.matches}</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  )
}
