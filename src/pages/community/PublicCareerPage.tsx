import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Flag, Gamepad2, Shield, Target, Trophy, TrendingUp, Users } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Badge } from '@/components/ui/badge'
import { PageSpinner } from '@/components/ui/spinner'
import { useGames } from '@/hooks/useGames'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'
import { supabase } from '@/services/supabase/client'
import { MODE_LABEL } from '@/contexts/CareerContext'
import { cn } from '@/utils/cn'
import type { CareerRow } from '@/types/database'

type Stats = { seasons: number; matches: number; wins: number; draws: number; losses: number; goals: number; titles: number }
type TeamBreakdown = { name: string; matches: number; wins: number; draws: number; losses: number; goalsFor: number; titles: number }

export function PublicCareerPage() {
  const { id } = useParams<{ id: string }>()
  const games = useGames()
  const { clubs, nationalTeams } = useFootballCatalog()
  const [career, setCareer] = useState<CareerRow | null>(null)
  const [ownerName, setOwnerName] = useState('Entrenador anónimo')
  const [stats, setStats] = useState<Stats | null>(null)
  const [teamBreakdown, setTeamBreakdown] = useState<TeamBreakdown[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    async function load(careerId: string) {
      const { data: careerRow } = await supabase
        .from('careers')
        .select('*')
        .eq('id', careerId)
        .eq('visibility', 'public')
        .maybeSingle()

      if (!careerRow) {
        setNotFound(true)
        setLoading(false)
        return
      }
      setCareer(careerRow as CareerRow)

      const [{ data: profile }, { count: seasonsCount }, { data: matchRows }, { data: titleRows }] = await Promise.all([
        supabase.from('profiles').select('username, display_name').eq('id', careerRow.owner_id).maybeSingle(),
        supabase.from('seasons').select('id', { count: 'exact', head: true }).eq('career_id', careerRow.id),
        supabase.from('matches').select('result, goals_for, club_name').eq('career_id', careerRow.id),
        supabase.from('career_titles').select('club_name').eq('career_id', careerRow.id),
      ])

      if (profile) setOwnerName(profile.display_name || profile.username)

      const matches = matchRows ?? []
      const titles = titleRows ?? []
      const wins = matches.filter((m) => m.result === 'W').length
      const draws = matches.filter((m) => m.result === 'D').length
      const losses = matches.filter((m) => m.result === 'L').length
      const goals = matches.reduce((sum, m) => sum + (m.goals_for ?? 0), 0)
      setStats({
        seasons: seasonsCount ?? 0,
        matches: matches.length,
        wins,
        draws,
        losses,
        goals,
        titles: titles.length,
      })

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
      setLoading(false)
    }
    load(id)
  }, [id])

  if (loading) {
    return (
      <AppShell>
        <PageSpinner className="min-h-[60vh]" />
      </AppShell>
    )
  }

  if (notFound || !career) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <p className="font-medium">Esta carrera no existe o ya no es pública.</p>
          <Link to="/community" className="mt-3 inline-block text-sm text-primary hover:underline">
            Volver a Comunidad
          </Link>
        </div>
      </AppShell>
    )
  }

  const gameName = games.find((g) => g.id === career.game_id)?.name
  const isPlayer = career.mode === 'player'
  const crestUrl = career.club_name
    ? clubs.find((c) => c.name === career.club_name)?.badge_url ?? nationalTeams.find((t) => t.name === career.club_name)?.flag_url ?? null
    : null

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Link to="/community" className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Comunidad
        </Link>

        <div className="mb-6 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {gameName && <Badge variant="secondary">{gameName}</Badge>}
            <Badge variant="outline">{MODE_LABEL[career.mode] ?? career.mode}</Badge>
            <Badge variant="default">Pública</Badge>
          </div>
          <div className="flex items-center gap-3">
            {crestUrl && (
              <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/50 bg-background">
                <img src={crestUrl} alt="" className="h-full w-full object-contain p-1" />
              </div>
            )}
            <h1 className="text-3xl font-bold tracking-tight">{career.name}</h1>
          </div>
          <p className="text-muted-foreground">por {ownerName}</p>
          {career.manager_name && <p className="text-muted-foreground">{career.manager_name}</p>}
          {career.national_team && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Flag className="size-3.5 text-primary" />
              Selección: <span className="font-medium text-foreground">{career.national_team}</span>
            </p>
          )}
          {career.description && <p className="max-w-xl text-sm text-muted-foreground">{career.description}</p>}
        </div>

        {stats && (
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-4">
              <div className="rounded-lg bg-background p-2 text-primary">
                <CalendarDays className="size-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Temporadas</p>
                <p className="text-2xl font-bold tabular-nums text-primary">{stats.seasons}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-4">
              <div className="rounded-lg bg-background p-2 text-blue-400">
                <Gamepad2 className="size-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Partidos</p>
                <p className="text-2xl font-bold tabular-nums text-blue-400">{stats.matches}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-4">
              <div className="rounded-lg bg-background p-2 text-emerald-400">
                {isPlayer ? <Target className="size-4" /> : <TrendingUp className="size-4" />}
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {isPlayer ? 'Goles' : 'Victorias'}
                </p>
                <p className="text-2xl font-bold tabular-nums text-emerald-400">{isPlayer ? stats.goals : stats.wins}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-4">
              <div className="rounded-lg bg-background p-2 text-yellow-400">
                <Trophy className="size-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Títulos</p>
                <p className="text-2xl font-bold tabular-nums text-yellow-400">{stats.titles}</p>
              </div>
            </div>
          </div>
        )}

        {teamBreakdown.length > 0 && (
          <div>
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
                      <p className={cn('flex items-center gap-1.5 truncate text-sm font-semibold')}>
                        {t.name}
                        {isNationalTeam && <Badge variant="default" className="text-[10px]">Selección</Badge>}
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
          </div>
        )}

        {stats && stats.matches === 0 && (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center text-muted-foreground">
            <Users className="size-6" />
            <p className="text-sm">Esta carrera todavía no tiene partidos registrados.</p>
          </div>
        )}
      </div>
    </AppShell>
  )
}
