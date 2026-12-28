import { useEffect, useState } from 'react'
import { PageSpinner } from '@/components/ui/spinner'
import { Link } from 'react-router-dom'
import { Plus, Search, Swords } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Pagination } from '@/components/shared/Pagination'
import { useCareer } from '@/hooks/useCareer'
import { usePagination } from '@/hooks/usePagination'
import { supabase } from '@/services/supabase/client'
import { RESULT_VARIANT, RESULT_LABEL_SHORT } from '@/constants/matchLabels'
import type { MatchRow, SeasonRow } from '@/types/database'

const PAGE_SIZE = 20

export function MatchesPage() {
  const { career } = useCareer()
  const [matches, setMatches] = useState<MatchRow[]>([])
  const [seasons, setSeasons] = useState<SeasonRow[]>([])
  const [filterSeason, setFilterSeason] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase
        .from('matches')
        .select('*')
        .eq('career_id', career.id)
        .order('match_date', { ascending: false }),
      supabase
        .from('seasons')
        .select('*')
        .eq('career_id', career.id)
        .order('start_year', { ascending: true }),
    ]).then(([{ data: m }, { data: s }]) => {
      setMatches(m ?? [])
      setSeasons(s ?? [])
      setLoading(false)
    })
  }, [career.id])

  const filtered = matches.filter((m) => {
    if (filterSeason !== 'all' && m.season_id !== filterSeason) return false
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      return (
        m.opponent_name.toLowerCase().includes(q) ||
        (m.competition_name ?? '').toLowerCase().includes(q)
      )
    }
    return true
  })

  const { page, pageCount, paginated, setPage } = usePagination(filtered, PAGE_SIZE, `${filterSeason}|${search}`)

  if (loading) {
    return (
      <PageSpinner />
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Partidos</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {filtered.length === 0
              ? 'Sin partidos'
              : `${filtered.length} partido${filtered.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar rival o competición..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-48 pl-8 text-sm sm:w-56"
            />
          </div>
          {seasons.length > 0 && (
            <Select value={filterSeason} onValueChange={setFilterSeason}>
              <SelectTrigger className="h-8 w-auto text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las temporadas</SelectItem>
                {seasons.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button asChild size="sm">
            <Link to={`/careers/${career.id}/matches/new`}>
              <Plus className="size-4" />
              Nuevo partido
            </Link>
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <Swords className="mx-auto size-10 text-muted-foreground/40" />
          <p className="mt-3 font-medium">No hay partidos</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Registra tu primer partido para empezar el historial.
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link to={`/careers/${career.id}/matches/new`}>
              <Plus className="size-4" />
              Nuevo partido
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {paginated.map((match) => {
            const season = seasons.find((s) => s.id === match.season_id)
            return (
              <Link
                key={match.id}
                to={`/careers/${career.id}/matches/${match.id}`}
                className="flex items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:bg-accent/50"
              >
                {/* Result badge */}
                <Badge
                  variant={RESULT_VARIANT[match.result] ?? 'secondary'}
                  className="w-8 justify-center text-base font-bold"
                >
                  {RESULT_LABEL_SHORT[match.result] ?? match.result}
                </Badge>

                {/* Score */}
                <div className="w-16 text-center text-lg font-bold tabular-nums">
                  {match.goals_for}–{match.goals_against}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {match.is_home ? 'vs' : '@'} {match.opponent_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[
                      match.competition_name,
                      match.round,
                      season?.label,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>

                {/* Date */}
                {match.match_date && (
                  <p className="shrink-0 text-sm text-muted-foreground">
                    {new Date(match.match_date + 'T00:00:00').toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                )}
              </Link>
            )
          })}
        </div>
      )}

      <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
    </div>
  )
}
