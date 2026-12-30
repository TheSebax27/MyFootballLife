import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Trophy, Target, Gamepad2 } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Badge } from '@/components/ui/badge'
import { PageSpinner } from '@/components/ui/spinner'
import { useGames } from '@/hooks/useGames'
import { supabase } from '@/services/supabase/client'
import { MODE_LABEL } from '@/contexts/CareerContext'
import type { CareerRow, ProfileRow } from '@/types/database'

type PublicCareer = CareerRow & {
  gameName: string | undefined
  ownerName: string
  matches: number
  wins: number
  titles: number
}

export function CommunityPage() {
  const games = useGames()
  const [careers, setCareers] = useState<PublicCareer[]>([])
  const [loading, setLoading] = useState(true)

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

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Comunidad</h1>
          <p className="mt-1 text-muted-foreground">Carreras que otros usuarios hicieron públicas.</p>
        </div>

        {loading ? (
          <PageSpinner className="justify-center py-20" />
        ) : careers.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-20 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-muted">
              <Users className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">Todavía no hay carreras públicas</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Marca una carrera como "Pública" al crearla o editarla para que aparezca acá.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {careers.map((career) => (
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
      </div>
    </AppShell>
  )
}
