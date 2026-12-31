import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Pencil, Archive, Trash2, Share2,
  CalendarDays, Gamepad2, Trophy, TrendingUp,
  ArrowLeftRight, Users, BarChart2, Star, Target, Square, Flag, Shield,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/components/ui/toast'
import { ShareCareerDialog } from '@/components/career/ShareCareerDialog'
import { useAuth } from '@/hooks/useAuth'
import { useCareer } from '@/hooks/useCareer'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'
import { MODE_LABEL, STATUS_VARIANT, STATUS_LABEL } from '@/contexts/CareerContext'
import { supabase } from '@/services/supabase/client'
import { cn } from '@/utils/cn'
import type { SeasonRow } from '@/types/database'

type CareerStats = {
  seasons: number
  matches: number
  wins: number
  titles: number
  goals: number
  yellow_cards: number
}

type TeamBreakdown = { name: string; matches: number; wins: number; draws: number; losses: number; goalsFor: number; titles: number }

export function CareerDetailPage() {
  const { career, refreshCareer } = useCareer()
  const { user } = useAuth()
  const { clubs, nationalTeams } = useFootballCatalog()
  const navigate = useNavigate()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [stats, setStats] = useState<CareerStats | null>(null)
  const [currentSeason, setCurrentSeason] = useState<SeasonRow | null>(null)
  const [teamBreakdown, setTeamBreakdown] = useState<TeamBreakdown[]>([])

  useEffect(() => {
    async function load() {
      const [
        { count: seasonsCount },
        { data: matchRows },
        { data: titleRows },
        { data: seasonRows },
        { data: matchEvents },
      ] = await Promise.all([
        supabase.from('seasons').select('id', { count: 'exact', head: true }).eq('career_id', career.id),
        supabase.from('matches').select('result, goals_for, club_name').eq('career_id', career.id),
        supabase.from('career_titles').select('club_name').eq('career_id', career.id),
        supabase.from('seasons').select('*').eq('career_id', career.id).order('start_year', { ascending: false }).limit(5),
        supabase.from('match_events').select('event_type').eq('career_id', career.id).in('event_type', ['goal', 'yellow_card']),
      ])

      const matches = matchRows ?? []
      const titles = titleRows ?? []
      const wins = matches.filter((m) => m.result === 'W').length
      const goals = (matchEvents ?? []).filter((e) => e.event_type === 'goal').length
      const yellowCards = (matchEvents ?? []).filter((e) => e.event_type === 'yellow_card').length

      setStats({
        seasons: seasonsCount ?? 0,
        matches: matches.length,
        wins,
        titles: titles.length,
        goals,
        yellow_cards: yellowCards,
      })

      // Resumen por equipo/selección: agrupa los partidos y títulos ya registrados
      // por el club (o selección) con el que se jugaron/ganaron.
      const byTeam: Record<string, TeamBreakdown> = {}
      function teamRow(name: string) {
        return byTeam[name] ?? { name, matches: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, titles: 0 }
      }
      for (const m of matches) {
        if (!m.club_name) continue
        const t = teamRow(m.club_name)
        t.matches += 1
        if (m.result === 'W') t.wins += 1
        else if (m.result === 'D') t.draws += 1
        else if (m.result === 'L') t.losses += 1
        t.goalsFor += m.goals_for ?? 0
        byTeam[m.club_name] = t
      }
      for (const ti of titles) {
        if (!ti.club_name) continue
        const t = teamRow(ti.club_name)
        t.titles += 1
        byTeam[ti.club_name] = t
      }
      setTeamBreakdown(Object.values(byTeam).sort((a, b) => b.matches - a.matches))

      const seasons = seasonRows ?? []
      const active = seasons.find((s) => s.status === 'in_progress') ?? seasons[0] ?? null
      setCurrentSeason(active)
    }
    load()
  }, [career.id])

  async function handleDelete() {
    if (!user) return
    setDeleting(true)
    const { error } = await supabase.from('careers').delete().eq('id', career.id).eq('owner_id', user.id)
    if (error) {
      setDeleting(false)
      toast.error('No se pudo eliminar la carrera.')
      return
    }
    toast.success('Carrera eliminada.')
    navigate('/careers', { replace: true })
  }

  async function handleArchive() {
    if (!user) return
    const nextStatus = career.status === 'active' ? 'finished' : 'active'
    const { error } = await supabase.from('careers').update({ status: nextStatus }).eq('id', career.id).eq('owner_id', user.id)
    if (error) {
      toast.error('No se pudo actualizar el estado de la carrera.')
      return
    }
    await refreshCareer()
  }

  const isPlayer = career.mode === 'player'

  const quickNav = isPlayer
    ? [
        { label: 'Temporadas', path: 'seasons', icon: CalendarDays, color: 'text-blue-400' },
        { label: 'Partidos', path: 'matches', icon: Gamepad2, color: 'text-primary' },
        { label: 'Traspasos', path: 'transfers', icon: ArrowLeftRight, color: 'text-orange-400' },
        { label: 'Títulos', path: 'titles', icon: Trophy, color: 'text-yellow-400' },
        { label: 'Premios', path: 'player-awards', icon: Star, color: 'text-pink-400' },
        { label: 'Estadísticas', path: 'statistics', icon: BarChart2, color: 'text-emerald-400' },
      ]
    : [
        { label: 'Temporadas', path: 'seasons', icon: CalendarDays, color: 'text-blue-400' },
        { label: 'Partidos', path: 'matches', icon: Gamepad2, color: 'text-primary' },
        { label: 'Fichajes', path: 'transfers', icon: ArrowLeftRight, color: 'text-orange-400' },
        { label: 'Plantilla', path: 'squad', icon: Users, color: 'text-cyan-400' },
        { label: 'Títulos', path: 'titles', icon: Trophy, color: 'text-yellow-400' },
        { label: 'Estadísticas', path: 'statistics', icon: BarChart2, color: 'text-emerald-400' },
      ]

  const statCards = isPlayer
    ? [
        { label: 'Temporadas', value: stats?.seasons ?? '—', icon: CalendarDays, color: 'text-blue-400' },
        { label: 'Partidos', value: stats?.matches ?? '—', icon: Gamepad2, color: 'text-primary' },
        { label: 'Goles', value: stats?.goals ?? '—', icon: Target, color: 'text-primary' },
        { label: 'Títulos', value: stats?.titles ?? '—', icon: Trophy, color: 'text-yellow-400' },
      ]
    : [
        { label: 'Temporadas', value: stats?.seasons ?? '—', icon: CalendarDays, color: 'text-blue-400' },
        { label: 'Partidos', value: stats?.matches ?? '—', icon: Gamepad2, color: 'text-primary' },
        { label: 'Victorias', value: stats?.wins ?? '—', icon: TrendingUp, color: 'text-emerald-400' },
        { label: 'Títulos', value: stats?.titles ?? '—', icon: Trophy, color: 'text-yellow-400' },
      ]

  const figureImg = isPlayer ? '/images/griz.png' : '/images/mou.png'

  const crestUrl = (() => {
    const name = currentSeason?.club_name || career.club_name
    if (!name) return null
    const club = clubs.find((c) => c.name === name)
    if (club?.badge_url) return club.badge_url
    const team = nationalTeams.find((t) => t.name === name)
    return team?.flag_url ?? null
  })()

  return (
    <div className="lg:flex">

      {/* ── Left: content ── */}
      <div className="flex-1 px-4 py-8">
      <div className="mx-auto max-w-4xl">

      {/* Header */}
      <div className="mb-6 flex flex-col gap-3">
        {/* Action buttons — always visible at top */}
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/careers/${career.id}/edit`}>
              <Pencil className="size-4" />
              Editar
            </Link>
          </Button>
          <Button variant="outline" size="sm" onClick={handleArchive} title={career.status === 'active' ? 'Finalizar' : 'Reactivar'}>
            <Archive className="size-4" />
            {career.status === 'active' ? 'Finalizar' : 'Reactivar'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShareOpen(true)}>
            <Share2 className="size-4" />
            Compartir
          </Button>
          <Button
            variant="outline" size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="size-4" />
            Eliminar
          </Button>
        </div>
        {/* Career info */}
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {career.game && <Badge variant="secondary">{career.game.name}</Badge>}
            <Badge variant="outline">{MODE_LABEL[career.mode] ?? career.mode}</Badge>
            <Badge variant={STATUS_VARIANT[career.status] ?? 'secondary'}>
              {STATUS_LABEL[career.status] ?? career.status}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            {crestUrl && (
              <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/50 bg-background">
                <img src={crestUrl} alt="" className="h-full w-full object-contain p-1" />
              </div>
            )}
            <h1 className="text-3xl font-bold tracking-tight">{career.name}</h1>
          </div>
          {career.manager_name && <p className="text-muted-foreground">{career.manager_name}</p>}
          {career.national_team && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Flag className="size-3.5 text-primary" />
              Selección: <span className="font-medium text-foreground">{career.national_team}</span>
            </p>
          )}
          {career.description && (
            <p className="max-w-xl text-sm text-muted-foreground">{career.description}</p>
          )}
        </div>
      </div>

      {/* Current season banner */}
      {currentSeason && (
        <div className="mb-6 flex items-center gap-4 rounded-xl border border-primary/20 bg-primary/5 px-5 py-3.5">
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/15">
            {crestUrl ? (
              <img src={crestUrl} alt="" className="h-full w-full object-contain p-1" />
            ) : (
              <CalendarDays className="size-4 text-primary" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary/70">
              {currentSeason.status === 'in_progress' ? 'Temporada en curso' : 'Última temporada'}
            </p>
            <p className="font-semibold leading-tight">
              {currentSeason.label}
              {currentSeason.club_name && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  · {currentSeason.club_name}
                </span>
              )}
            </p>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0 border-primary/30 text-primary hover:bg-primary/10">
            <Link to={`/careers/${career.id}/seasons`}>Ver temporadas</Link>
          </Button>
        </div>
      )}

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-4">
            <div
              className={cn(
                'rounded-lg bg-background p-2',
                color,
                label === 'Títulos' && typeof value === 'number' && value > 0 && 'achievement-glow',
              )}
            >
              <Icon className="size-4" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
              <p className={cn('text-2xl font-bold tabular-nums', color)}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick nav */}
      <div className="mb-2 flex items-center gap-2">
        <span className="font-black text-primary">//</span>
        <h2 className="text-base font-bold">Secciones</h2>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {quickNav.map(({ label, path, icon: Icon, color }) => (
          <Link
            key={path}
            to={`/careers/${career.id}/${path}`}
            className="card-interactive group flex flex-col items-center gap-2 rounded-xl border border-border/50 bg-card px-4 py-5 hover:bg-primary/5"
          >
            <div className={cn('rounded-xl bg-background p-3 transition-colors group-hover:bg-primary/10', color)}>
              <Icon className="size-5" />
            </div>
            <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground">
              {label}
            </span>
          </Link>
        ))}
      </div>

      {/* Player extra stats */}
      {isPlayer && stats && (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-border/40 bg-card px-5 py-3.5">
          <div className="flex flex-1 flex-col items-center gap-0.5 border-r border-border/40">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Target className="size-3" /> Goles
            </span>
            <span className="text-lg font-bold text-primary">{stats.goals}</span>
          </div>
          <div className="flex flex-1 flex-col items-center gap-0.5 border-r border-border/40">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Square className="size-3 fill-yellow-400 text-yellow-400" /> Tarjetas
            </span>
            <span className="text-lg font-bold text-yellow-400">{stats.yellow_cards}</span>
          </div>
          <div className="flex flex-1 flex-col items-center gap-0.5">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="size-3" /> Victorias
            </span>
            <span className="text-lg font-bold text-emerald-400">{stats.wins}</span>
          </div>
        </div>
      )}

      {/* Resumen por equipo y selección */}
      {teamBreakdown.length > 0 && (
        <div className="mt-8">
          <div className="mb-2 flex items-center gap-2">
            <span className="font-black text-primary">//</span>
            <h2 className="text-base font-bold">Resumen por equipo y selección</h2>
          </div>
          <div className="divide-y divide-border/40 overflow-hidden rounded-xl border border-border/50 bg-card">
            {teamBreakdown.map((t) => {
              const isNationalTeam = !!career.national_team && t.name === career.national_team
              return (
                <div key={t.name} className="flex items-center gap-3 px-4 py-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background ring-1 ring-border/50">
                    {isNationalTeam ? (
                      <Flag className="size-4 text-primary" />
                    ) : (
                      <Shield className="size-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                      {t.name}
                      {isNationalTeam && (
                        <Badge variant="default" className="text-[10px]">Selección</Badge>
                      )}
                      {t.titles > 0 && (
                        <Badge variant="outline" className="flex items-center gap-1 border-gold/30 bg-gold/15 text-[10px] text-gold">
                          <Trophy className="size-2.5" /> {t.titles}
                        </Badge>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.matches > 0
                        ? `${t.matches} PJ · ${t.wins}V ${t.draws}E ${t.losses}D · ${t.goalsFor} goles`
                        : 'Sin partidos registrados'}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Se arma a partir del club (o selección) que elegís en cada partido y título registrado.
            {career.national_team && ' Elegí tu selección ahí para que también aparezca separada.'}
          </p>
        </div>
      )}
      </div>
      </div>

      {/* ── Right figure panel ── */}
      <div className="relative hidden w-[520px] shrink-0 overflow-hidden lg:sticky lg:top-0 lg:block lg:h-svh lg:self-start xl:w-[680px]">
        <img
          src={figureImg}
          alt=""
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-1/2 h-full w-auto min-w-full -translate-x-1/2 select-none object-contain object-bottom"
          style={{ filter: 'drop-shadow(-12px 0 40px rgba(0,0,0,0.7))' }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[25%]"
          style={{ background: 'linear-gradient(to top, var(--background) 0%, var(--background) 8%, transparent 100%)' }}
        />
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="¿Eliminar esta carrera?"
        description="Se eliminarán todas las temporadas, partidos, fichajes y estadísticas. Esta acción no se puede deshacer."
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />

      <ShareCareerDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        career={career}
        stats={stats}
        clubName={currentSeason?.club_name}
      />
    </div>
  )
}
