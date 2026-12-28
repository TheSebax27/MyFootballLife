import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Target, TrendingUp, Gamepad2, BarChart2 } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Badge } from '@/components/ui/badge'
import { PageSpinner } from '@/components/ui/spinner'
import { useAuth } from '@/hooks/useAuth'
import { useGames } from '@/hooks/useGames'
import { supabase } from '@/services/supabase/client'
import { MODE_LABEL } from '@/contexts/CareerContext'
import { cn } from '@/utils/cn'
import type { CareerRow } from '@/types/database'

type CareerAgg = {
  id: string
  name: string
  mode: string
  gameName: string | undefined
  matches: number
  wins: number
  draws: number
  losses: number
  goalsFor: number
  goalsAgainst: number
  titles: number
}

type SortKey = 'goalsFor' | 'wins' | 'titles' | 'matches'

const EMPTY_AGG = { matches: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, titles: 0 }

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string | number; color?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-4">
      <div className={cn('rounded-lg bg-background p-2.5', color)}>{icon}</div>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className={cn('text-2xl font-bold tabular-nums', color)}>{value}</p>
      </div>
    </div>
  )
}

function RankBar({ rows, valueKey, color, format }: {
  rows: CareerAgg[]
  valueKey: SortKey
  color: string
  format?: (n: number) => string
}) {
  const sorted = [...rows].sort((a, b) => b[valueKey] - a[valueKey]).filter((r) => r[valueKey] > 0)
  const max = Math.max(...sorted.map((r) => r[valueKey]), 1)

  if (sorted.length === 0) {
    return <p className="text-sm text-muted-foreground">Sin datos todavía.</p>
  }

  return (
    <div className="space-y-3">
      {sorted.slice(0, 8).map((r) => (
        <div key={r.id} className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <Link to={`/careers/${r.id}`} className="truncate text-xs font-medium hover:text-primary hover:underline">
              {r.name}
            </Link>
            <span className="shrink-0 text-xs font-semibold tabular-nums">{format ? format(r[valueKey]) : r[valueKey]}</span>
          </div>
          <div className="h-2 rounded-full bg-muted/60">
            <div
              className={cn('h-2 rounded-full', color)}
              style={{ width: `${Math.max(4, (r[valueKey] / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export function GlobalStatisticsPage() {
  const { user } = useAuth()
  const games = useGames()
  const [rows, setRows] = useState<CareerAgg[]>([])
  const [loading, setLoading] = useState(true)
  const [sortKey, setSortKey] = useState<SortKey>('goalsFor')

  useEffect(() => {
    if (!user) return
    async function load() {
      const { data: careers } = await supabase
        .from('careers')
        .select('*')
        .eq('owner_id', user!.id)
        .order('created_at', { ascending: false })

      const careerList = (careers as CareerRow[]) ?? []
      const ids = careerList.map((c) => c.id)

      const agg: Record<string, CareerAgg> = {}
      for (const c of careerList) {
        agg[c.id] = {
          id: c.id,
          name: c.name,
          mode: c.mode,
          gameName: games.find((g) => g.id === c.game_id)?.name,
          ...EMPTY_AGG,
        }
      }

      if (ids.length > 0) {
        const [{ data: matchRows }, { data: titleRows }] = await Promise.all([
          supabase.from('matches').select('career_id, result, goals_for, goals_against').in('career_id', ids),
          supabase.from('career_titles').select('career_id').in('career_id', ids),
        ])

        for (const m of matchRows ?? []) {
          const a = agg[m.career_id]
          if (!a) continue
          a.matches += 1
          if (m.result === 'W') a.wins += 1
          else if (m.result === 'D') a.draws += 1
          else if (m.result === 'L') a.losses += 1
          a.goalsFor += m.goals_for ?? 0
          a.goalsAgainst += m.goals_against ?? 0
        }
        for (const t of titleRows ?? []) {
          const a = agg[t.career_id]
          if (a) a.titles += 1
        }
      }

      setRows(Object.values(agg))
      setLoading(false)
    }
    load()
  }, [user?.id, games])

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, r) => ({
          careers: acc.careers + 1,
          matches: acc.matches + r.matches,
          goals: acc.goals + r.goalsFor,
          titles: acc.titles + r.titles,
        }),
        { careers: 0, matches: 0, goals: 0, titles: 0 },
      ),
    [rows],
  )

  const sortedRows = useMemo(() => [...rows].sort((a, b) => b[sortKey] - a[sortKey]), [rows, sortKey])

  const SORT_OPTIONS: { key: SortKey; label: string }[] = [
    { key: 'goalsFor', label: 'Goles' },
    { key: 'wins', label: 'Victorias' },
    { key: 'titles', label: 'Títulos' },
    { key: 'matches', label: 'Partidos' },
  ]

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Estadísticas globales</h1>
          <p className="mt-1 text-muted-foreground">Compara goles, victorias y títulos entre todas tus carreras.</p>
        </div>

        {loading ? (
          <PageSpinner className="min-h-[40vh]" />
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-20 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-muted">
              <BarChart2 className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">Todavía no hay datos que comparar</p>
              <p className="mt-1 text-sm text-muted-foreground">Crea una carrera y registra partidos para ver tus estadísticas aquí.</p>
            </div>
            <Link to="/careers/new" className="text-sm text-primary hover:underline">
              Crear carrera
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Totales */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard icon={<Trophy className="size-5" />} label="Carreras" value={totals.careers} color="text-primary" />
              <StatCard icon={<Gamepad2 className="size-5" />} label="Partidos" value={totals.matches} color="text-blue-400" />
              <StatCard icon={<Target className="size-5" />} label="Goles" value={totals.goals} color="text-emerald-400" />
              <StatCard icon={<Trophy className="size-5" />} label="Títulos" value={totals.titles} color="text-yellow-400" />
            </div>

            {/* Rankings */}
            <div className="grid gap-6 sm:grid-cols-2">
              <section className="rounded-xl border bg-card p-4">
                <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  <Target className="size-4 text-primary" /> Goles por carrera
                </h2>
                <RankBar rows={rows} valueKey="goalsFor" color="bg-primary" />
              </section>
              <section className="rounded-xl border bg-card p-4">
                <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  <TrendingUp className="size-4 text-emerald-400" /> Victorias por carrera
                </h2>
                <RankBar rows={rows} valueKey="wins" color="bg-emerald-400" />
              </section>
              <section className="rounded-xl border bg-card p-4">
                <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  <Trophy className="size-4 text-yellow-400" /> Títulos por carrera
                </h2>
                <RankBar rows={rows} valueKey="titles" color="bg-yellow-400" />
              </section>
              <section className="rounded-xl border bg-card p-4">
                <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  <Gamepad2 className="size-4 text-blue-400" /> Partidos por carrera
                </h2>
                <RankBar rows={rows} valueKey="matches" color="bg-blue-400" />
              </section>
            </div>

            {/* Tabla comparativa */}
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold">
                  <span className="font-black text-primary">//</span>
                  Todas las carreras
                </h2>
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-muted-foreground">Ordenar por:</span>
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setSortKey(opt.key)}
                      className={cn(
                        'rounded-md px-2 py-1 font-medium transition-colors',
                        sortKey === opt.key
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Carrera</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">PJ</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">V</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">E</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">D</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">GF</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">GC</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">Títulos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {sortedRows.map((r) => (
                      <tr key={r.id} className="hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <Link to={`/careers/${r.id}`} className="font-medium hover:text-primary hover:underline">
                            {r.name}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-1.5">
                            <Badge variant="outline" className="text-[10px]">{MODE_LABEL[r.mode] ?? r.mode}</Badge>
                            {r.gameName && <span className="text-[11px] text-muted-foreground">{r.gameName}</span>}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center tabular-nums">{r.matches}</td>
                        <td className="px-3 py-3 text-center tabular-nums text-emerald-400">{r.wins}</td>
                        <td className="px-3 py-3 text-center tabular-nums text-muted-foreground">{r.draws}</td>
                        <td className="px-3 py-3 text-center tabular-nums text-red-400">{r.losses}</td>
                        <td className="px-3 py-3 text-center font-semibold tabular-nums text-primary">{r.goalsFor}</td>
                        <td className="px-3 py-3 text-center tabular-nums text-muted-foreground">{r.goalsAgainst}</td>
                        <td className="px-3 py-3 text-center font-semibold tabular-nums text-yellow-400">{r.titles}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                PJ = Partidos · V/E/D = Victoria/Empate/Derrota · GF/GC = Goles a favor/en contra
              </p>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  )
}
