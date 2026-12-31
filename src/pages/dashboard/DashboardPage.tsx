import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus, Briefcase, Trophy, TrendingUp, Gamepad2,
  ChevronRight, Clock, Shield, User, Play, Pencil,
  MoreHorizontal, Calendar, CheckCircle, XCircle, Target, Square, Trash2,
  ArrowLeftRight,
} from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/components/ui/toast'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { useGames } from '@/hooks/useGames'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'
import { supabase } from '@/services/supabase/client'
import { cn } from '@/utils/cn'
import { TRANSFER_TYPE_LABEL } from '@/schemas/transfer'
import type { CareerRow, SeasonRow } from '@/types/database'

type Stats = { careers: number; titles: number; matches: number; wins: number }
type CareerStats = { matches: number; wins: number; losses: number; goals: number; yellowCards: number }
type ActivityItem =
  | { kind: 'match'; id: string; careerId: string; createdAt: string; opponentName: string; result: 'W' | 'D' | 'L'; goalsFor: number; goalsAgainst: number }
  | { kind: 'transfer'; id: string; careerId: string; createdAt: string; type: string; playerName: string }
  | { kind: 'title'; id: string; careerId: string; createdAt: string; competitionName: string }

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `hace ${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `hace ${hrs}h`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `hace ${days}d`
  return new Date(dateStr).toLocaleDateString('es', { day: 'numeric', month: 'short' })
}


export function DashboardPage() {
  const { user } = useAuth()
  const { profile } = useProfile()
  const games = useGames()
  const { clubs, nationalTeams } = useFootballCatalog()
  const [stats, setStats] = useState<Stats>({ careers: 0, titles: 0, matches: 0, wins: 0 })
  const [recentCareers, setRecentCareers] = useState<CareerRow[]>([])
  const [currentSeasons, setCurrentSeasons] = useState<Record<string, SeasonRow>>({})
  const [careerStats, setCareerStats] = useState<Record<string, CareerStats>>({})
  const [careerNames, setCareerNames] = useState<Record<string, string>>({})
  const [activity, setActivity] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CareerRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const greeting = profile?.display_name || profile?.username || 'Entrenador'
  const hour = new Date().getHours()
  const saludo = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'
  const dateLabel = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })

  const gameMap = Object.fromEntries(games.map((g) => [g.id, g.name]))
  const clubBadgeMap = Object.fromEntries(
    clubs.filter((c) => c.badge_url).map((c) => [c.name, c.badge_url as string]),
  )
  const teamFlagMap = Object.fromEntries(
    nationalTeams.filter((t) => t.flag_url).map((t) => [t.name, t.flag_url as string]),
  )
  function crestFor(career: CareerRow) {
    const name = currentSeasons[career.id]?.club_name || career.club_name
    if (!name) return null
    return clubBadgeMap[name] ?? teamFlagMap[name] ?? null
  }

  useEffect(() => {
    if (!user) return
    async function load() {
      // Una sola consulta trae todas las carreras del usuario; de ahí se derivan
      // el conteo, las 4 recientes para las tarjetas y los ids para todo lo demás
      // (antes eran 2 consultas separadas y parcialmente redundantes).
      const { data: allCareerRows } = await supabase
        .from('careers')
        .select('*')
        .eq('owner_id', user!.id)
        .order('updated_at', { ascending: false })

      const careers = allCareerRows ?? []
      const allIds = careers.map((c) => c.id)
      const nameMap = Object.fromEntries(careers.map((c) => [c.id, c.name]))

      let titlesCount = 0
      let seasonRows: SeasonRow[] = []
      let totalMatches = 0
      let totalWins = 0
      const perCareer: Record<string, CareerStats> = {}
      const activityItems: ActivityItem[] = []

      if (allIds.length > 0) {
        const [
          { count },
          { data: seasons },
          { data: matchRows },
          { data: eventRows },
          { data: recentMatches },
          { data: recentTransfers },
          { data: recentTitles },
        ] = await Promise.all([
          supabase.from('career_titles').select('id', { count: 'exact', head: true }).in('career_id', allIds),
          supabase.from('seasons').select('*').in('career_id', allIds).order('start_year', { ascending: false }),
          supabase.from('matches').select('career_id, result').in('career_id', allIds),
          supabase.from('match_events').select('career_id, event_type').in('career_id', allIds).in('event_type', ['goal', 'yellow_card']),
          supabase.from('matches').select('id, career_id, opponent_name, result, goals_for, goals_against, created_at').in('career_id', allIds).order('created_at', { ascending: false }).limit(5),
          supabase.from('transfers').select('id, career_id, type, player_name, created_at').in('career_id', allIds).order('created_at', { ascending: false }).limit(5),
          supabase.from('career_titles').select('id, career_id, competition_name, created_at').in('career_id', allIds).order('created_at', { ascending: false }).limit(5),
        ])
        titlesCount = count ?? 0
        seasonRows = seasons ?? []

        for (const m of matchRows ?? []) {
          totalMatches += 1
          if (m.result === 'W') totalWins += 1
          const c = perCareer[m.career_id] ?? { matches: 0, wins: 0, losses: 0, goals: 0, yellowCards: 0 }
          c.matches += 1
          if (m.result === 'W') c.wins += 1
          if (m.result === 'L') c.losses += 1
          perCareer[m.career_id] = c
        }
        for (const e of eventRows ?? []) {
          const c = perCareer[e.career_id] ?? { matches: 0, wins: 0, losses: 0, goals: 0, yellowCards: 0 }
          if (e.event_type === 'goal') c.goals += 1
          if (e.event_type === 'yellow_card') c.yellowCards += 1
          perCareer[e.career_id] = c
        }

        for (const m of recentMatches ?? []) {
          activityItems.push({
            kind: 'match', id: m.id, careerId: m.career_id, createdAt: m.created_at,
            opponentName: m.opponent_name, result: m.result, goalsFor: m.goals_for, goalsAgainst: m.goals_against,
          })
        }
        for (const t of recentTransfers ?? []) {
          activityItems.push({
            kind: 'transfer', id: t.id, careerId: t.career_id, createdAt: t.created_at,
            type: t.type, playerName: t.player_name,
          })
        }
        for (const ti of recentTitles ?? []) {
          activityItems.push({
            kind: 'title', id: ti.id, careerId: ti.career_id, createdAt: ti.created_at,
            competitionName: ti.competition_name,
          })
        }
        activityItems.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      }

      // Mapa career_id -> temporada actual (prefiere en curso, si no la más reciente)
      const seasonMap: Record<string, SeasonRow> = {}
      for (const s of seasonRows) {
        if (s.status === 'in_progress' && !seasonMap[s.career_id]) {
          seasonMap[s.career_id] = s
        }
      }
      for (const s of seasonRows) {
        if (!seasonMap[s.career_id]) {
          seasonMap[s.career_id] = s
        }
      }

      setStats({ careers: careers.length, titles: titlesCount, matches: totalMatches, wins: totalWins })
      setRecentCareers(careers.slice(0, 4))
      setCurrentSeasons(seasonMap)
      setCareerStats(perCareer)
      setCareerNames(nameMap)
      setActivity(activityItems.slice(0, 6))
      setLoading(false)
    }
    load()
  }, [user?.id])

  async function handleDeleteCareer() {
    if (!deleteTarget || !user) return
    setDeleting(true)
    const { error } = await supabase.from('careers').delete().eq('id', deleteTarget.id).eq('owner_id', user.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (error) {
      toast.error('No se pudo eliminar la carrera.')
      return
    }
    toast.success('Carrera eliminada.')
    setRecentCareers((prev) => prev.filter((c) => c.id !== deleteTarget.id))
    setStats((prev) => ({ ...prev, careers: Math.max(0, prev.careers - 1) }))
  }

  const statCards = [
    { label: 'Carreras', value: stats.careers, icon: Briefcase, color: 'text-primary' },
    { label: 'Partidos', value: stats.matches, icon: Gamepad2, color: 'text-blue-400' },
    { label: 'Victorias', value: stats.wins, icon: TrendingUp, color: 'text-emerald-400' },
    { label: 'Títulos', value: stats.titles, icon: Trophy, color: 'text-gold' },
  ]
  const winRate = stats.matches > 0 ? Math.round((stats.wins / stats.matches) * 100) : 0

  return (
    <AppShell>
      <div className="flex">

        {/* ── Left: content ── */}
        <div className="flex-1 px-6 py-6 lg:px-8">

          {/* Header */}
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-primary/70 capitalize">
                {dateLabel}
              </p>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                {saludo},{' '}
                <span className="text-primary">{greeting}</span>
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Tu historia futbolística en un solo lugar.
              </p>
            </div>
            <Button
              asChild
              className="shrink-0 gap-2 bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Link to="/careers/new">
                <Plus className="size-4" />
                Nueva carrera
              </Link>
            </Button>
          </div>

          {/* Stat cards */}
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
            {statCards.map(({ label, value, icon: Icon, color }) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-4 transition-colors hover:border-primary/30"
              >
                <div
                  className={cn(
                    'rounded-lg bg-background/80 p-2.5 ring-1 ring-border/50',
                    color,
                    label === 'Títulos' && !loading && value > 0 && 'achievement-glow',
                  )}
                >
                  <Icon className="size-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {label}
                  </p>
                  <p className={cn('text-2xl font-bold tabular-nums', color)}>
                    {loading ? '—' : value}
                  </p>
                </div>
              </div>
            ))}

            {/* Rendimiento — % de victorias, panel con anillo de progreso (CSS puro) */}
            <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-4 transition-colors hover:border-primary/30">
              <div
                className="relative flex size-12 shrink-0 items-center justify-center rounded-full"
                style={{
                  background: loading
                    ? 'color-mix(in oklch, var(--foreground) 10%, transparent)'
                    : `conic-gradient(var(--primary) ${winRate * 3.6}deg, color-mix(in oklch, var(--foreground) 10%, transparent) 0deg)`,
                }}
              >
                <div className="flex size-9 items-center justify-center rounded-full bg-card text-[11px] font-bold text-primary">
                  {loading ? '—' : `${winRate}%`}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Rendimiento
                </p>
                <p className="text-xs text-muted-foreground">% de victorias</p>
              </div>
            </div>
          </div>

          {/* Recent careers */}
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <span className="font-black text-primary">//</span>
              Carreras recientes
            </h2>
            {recentCareers.length > 0 && (
              <Link
                to="/careers"
                className="flex items-center gap-1 text-sm text-primary hover:underline"
              >
                Ver todas las carreras <ChevronRight className="size-3.5" />
              </Link>
            )}
          </div>

          {recentCareers.length > 0 ? (
            <div className="mb-6 grid gap-3 sm:grid-cols-2">
              {recentCareers.map((career) => {
                const cStats = careerStats[career.id] ?? { matches: 0, wins: 0, losses: 0, goals: 0, yellowCards: 0 }
                const crestUrl = crestFor(career)
                return (
                <div
                  key={career.id}
                  className="card-interactive overflow-hidden rounded-xl border border-border/50 bg-card"
                >
                  <div className="px-4 pt-4 pb-3">
                    <div className="flex items-start gap-3">
                      {/* Escudo del equipo/selección actual, si lo tenemos en el catálogo */}
                      <div
                        className={cn(
                          'flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/50',
                          crestUrl ? 'bg-background' : career.mode === 'manager' ? 'bg-blue-500/20' : 'bg-emerald-500/20',
                        )}
                      >
                        {crestUrl ? (
                          <img src={crestUrl} alt="" className="h-full w-full object-contain p-1" />
                        ) : career.mode === 'manager' ? (
                          <Shield className="size-5 text-blue-400" fill="currentColor" />
                        ) : (
                          <User className="size-5 text-emerald-400" fill="currentColor" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          <span
                            className={cn(
                              'rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                              career.mode === 'manager'
                                ? 'bg-blue-500/15 text-blue-400'
                                : 'bg-emerald-500/15 text-emerald-400',
                            )}
                          >
                            {career.mode === 'manager' ? 'DT' : 'Jugador'}
                          </span>
                          {career.updated_at && (
                            <span className="ml-auto flex items-center gap-1 text-[10px] text-muted-foreground">
                              <Clock className="size-3" />
                              {timeAgo(career.updated_at)}
                            </span>
                          )}
                        </div>

                        <p className="truncate font-bold leading-tight">{career.name}</p>

                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Gamepad2 className="size-3" />
                            {gameMap[career.game_id] ?? 'EA FC 25'}
                          </span>
                          {currentSeasons[career.id] && (
                            <span className="flex items-center gap-1">
                              <Calendar className="size-3" />
                              {currentSeasons[career.id].label}
                            </span>
                          )}
                          {currentSeasons[career.id]?.club_name && (
                            <span className="flex items-center gap-1 font-medium text-foreground/70">
                              {currentSeasons[career.id].club_name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Stats row */}
                    <div className="mt-3 flex items-stretch border-t border-border/40 pt-3">
                      <div className="flex flex-1 flex-col items-center gap-0.5">
                        <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Gamepad2 className="size-3" /> Partidos
                        </span>
                        <span className="text-sm font-bold">{cStats.matches}</span>
                      </div>
                      <div className="mx-1 w-px self-stretch bg-border/40" />
                      {career.mode === 'manager' ? (
                        <>
                          <div className="flex flex-1 flex-col items-center gap-0.5">
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                              <CheckCircle className="size-3" /> Victorias
                            </span>
                            <span className="text-sm font-bold text-emerald-400">{cStats.wins}</span>
                          </div>
                          <div className="mx-1 w-px self-stretch bg-border/40" />
                          <div className="flex flex-1 flex-col items-center gap-0.5">
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                              <XCircle className="size-3" /> Derrotas
                            </span>
                            <span className="text-sm font-bold text-red-400">{cStats.losses}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex flex-1 flex-col items-center gap-0.5">
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Target className="size-3" /> Goles
                            </span>
                            <span className="text-sm font-bold text-primary">{cStats.goals}</span>
                          </div>
                          <div className="mx-1 w-px self-stretch bg-border/40" />
                          <div className="flex flex-1 flex-col items-center gap-0.5">
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Square className="size-3 fill-yellow-400 text-yellow-400" /> Tarjetas
                            </span>
                            <span className="text-sm font-bold text-yellow-400">{cStats.yellowCards}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Card footer */}
                  <div className="flex items-center gap-2 border-t border-border/40 px-3 py-2.5">
                    <Button
                      asChild
                      size="sm"
                      className="flex-1 gap-1.5 border-0 bg-primary/10 text-xs font-semibold text-primary hover:bg-primary/20"
                    >
                      <Link to={`/careers/${career.id}`}>
                        <Play className="size-3 fill-current" />
                        Continuar carrera
                      </Link>
                    </Button>
                    <div className="relative z-20 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-foreground"
                        onClick={() => setOpenMenuId((id) => (id === career.id ? null : career.id))}
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                      {openMenuId === career.id && (
                        <div className="animate-in fade-in zoom-in-95 absolute right-0 bottom-full z-20 mb-1 w-36 overflow-hidden rounded-lg border border-border/60 bg-card shadow-lg">
                          <Link
                            to={`/careers/${career.id}/edit`}
                            onClick={() => setOpenMenuId(null)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-foreground hover:bg-accent"
                          >
                            <Pencil className="size-3.5" /> Editar
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null)
                              setDeleteTarget(career)
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="size-3.5" /> Eliminar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )})}
            </div>
          ) : (
            !loading && (
              <div className="mb-6 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border/50 py-14 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Trophy className="size-7 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">Tu historia comienza aquí</p>
                  <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                    Crea tu primera carrera y empieza a registrar cada temporada, título y estadística.
                  </p>
                </div>
                <Button asChild className="bg-primary font-semibold text-primary-foreground hover:bg-primary/90">
                  <Link to="/careers/new">
                    <Plus className="size-4" />
                    Crear primera carrera
                  </Link>
                </Button>
              </div>
            )
          )}

          {/* Activity feed */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <span className="font-black text-primary">//</span>
                Última actividad
              </h2>
            </div>
            {!loading && activity.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-border/50 bg-card px-4 py-8 text-center">
                <Clock className="size-8 text-muted-foreground/25" />
                <p className="text-sm text-muted-foreground">
                  Todavía no hay partidos, fichajes ni títulos registrados.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border/40 overflow-hidden rounded-xl border border-border/50 bg-card">
                {activity.map((item) => {
                  const careerName = careerNames[item.careerId] ?? 'Carrera'
                  if (item.kind === 'match') {
                    const resultColor = item.result === 'W' ? 'text-emerald-400' : item.result === 'L' ? 'text-red-400' : 'text-muted-foreground'
                    const resultLabel = item.result === 'W' ? 'Victoria' : item.result === 'L' ? 'Derrota' : 'Empate'
                    return (
                      <Link
                        key={`match-${item.id}`}
                        to={`/careers/${item.careerId}/matches/${item.id}`}
                        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent"
                      >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background ring-1 ring-border/50">
                          <Gamepad2 className="size-4 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm">
                            <span className={cn('font-semibold', resultColor)}>{resultLabel}</span>{' '}
                            vs {item.opponentName} ({item.goalsFor}-{item.goalsAgainst})
                          </p>
                          <p className="truncate text-xs text-muted-foreground">{careerName}</p>
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(item.createdAt)}</span>
                      </Link>
                    )
                  }
                  if (item.kind === 'transfer') {
                    return (
                      <Link
                        key={`transfer-${item.id}`}
                        to={`/careers/${item.careerId}/transfers/${item.id}`}
                        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent"
                      >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background ring-1 ring-border/50">
                          <ArrowLeftRight className="size-4 text-orange-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm">
                            <span className="font-semibold">{TRANSFER_TYPE_LABEL[item.type] ?? 'Movimiento'}</span>{' '}
                            — {item.playerName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">{careerName}</p>
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(item.createdAt)}</span>
                      </Link>
                    )
                  }
                  return (
                    <Link
                      key={`title-${item.id}`}
                      to={`/careers/${item.careerId}/titles`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent"
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background ring-1 ring-border/50">
                        <Trophy className="size-4 text-gold" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm">
                          <span className="font-semibold">Título</span> — {item.competitionName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">{careerName}</p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(item.createdAt)}</span>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── Right panel: player (integrated, no bg) ── */}
        <div className="relative hidden w-[380px] shrink-0 overflow-hidden lg:sticky lg:top-0 lg:block lg:h-svh lg:self-start xl:w-[440px]">

          {/* Green diagonal swoosh — right edge accent */}
          <div
            aria-hidden
            className="pointer-events-none absolute right-0 top-0 h-full w-28 overflow-hidden"
          >
            <div
              className="absolute inset-y-0 right-0 w-full origin-top-right"
              style={{
                background: 'linear-gradient(to left, color-mix(in oklch, var(--primary) 55%, transparent) 0%, color-mix(in oklch, var(--primary) 15%, transparent) 50%, transparent 100%)',
                clipPath: 'polygon(55% 8%, 100% 0%, 100% 100%, 45% 92%)',
              }}
            />
          </div>

          {/* Player image */}
          <img
            src="/images/hero-player.png"
            alt=""
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-1/2 h-[75%] max-h-[560px] w-auto -translate-x-1/2 select-none object-contain object-bottom"
            style={{ filter: 'drop-shadow(-8px 0 32px rgba(0,0,0,0.6))' }}
          />

          {/* Leg fade */}
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[32%]"
            style={{ background: 'linear-gradient(to top, var(--background) 0%, var(--background) 15%, transparent 100%)' }}
          />

          {/* Tagline */}
          <div className="absolute bottom-5 left-0 right-0 flex items-center justify-center gap-2">
            <img src="/images/logo.webp" alt="" aria-hidden className="h-5 w-auto object-contain opacity-70" />
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary/60">
              Juega • Gestiona • Conquista
            </p>
          </div>
        </div>
      </div>

      {openMenuId && (
        <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={`¿Eliminar "${deleteTarget?.name}"?`}
        description="Se eliminarán todas las temporadas, partidos, fichajes y estadísticas. Esta acción no se puede deshacer."
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onConfirm={handleDeleteCareer}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  )
}
