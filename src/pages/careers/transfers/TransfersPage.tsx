import { useEffect, useState } from 'react'
import { PageSpinner } from '@/components/ui/spinner'
import { Link } from 'react-router-dom'
import { Plus, ArrowLeftRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Pagination } from '@/components/shared/Pagination'
import { useCareer } from '@/hooks/useCareer'
import { usePagination } from '@/hooks/usePagination'
import { supabase } from '@/services/supabase/client'
import { TRANSFER_TYPE_LABEL } from '@/schemas/transfer'
import { TRANSFER_TYPE_VARIANT } from '@/constants/transferLabels'
import type { TransferRow, SeasonRow } from '@/types/database'

const PAGE_SIZE = 20

export function TransfersPage() {
  const { career } = useCareer()
  const [transfers, setTransfers] = useState<TransferRow[]>([])
  const [seasons, setSeasons] = useState<SeasonRow[]>([])
  const [filterSeason, setFilterSeason] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase
        .from('transfers')
        .select('*')
        .eq('career_id', career.id)
        .order('transfer_date', { ascending: false }),
      supabase
        .from('seasons')
        .select('*')
        .eq('career_id', career.id)
        .order('start_year', { ascending: true }),
    ]).then(([{ data: t }, { data: s }]) => {
      setTransfers(t ?? [])
      setSeasons(s ?? [])
      setLoading(false)
    })
  }, [career.id])

  const filtered =
    filterSeason === 'all' ? transfers : transfers.filter((t) => t.season_id === filterSeason)

  const { page, pageCount, paginated, setPage } = usePagination(filtered, PAGE_SIZE, filterSeason)

  if (loading) {
    return (
      <PageSpinner />
    )
  }

  const isPlayer = career.mode === 'player'
  const sectionTitle = isPlayer ? 'Traspasos' : 'Fichajes'
  const newLabel = isPlayer ? 'Nuevo movimiento' : 'Nuevo fichaje'
  const emptyDesc = isPlayer
    ? 'Registra tus traspasos, cesiones y movimientos.'
    : 'Registra tus altas, bajas y préstamos.'

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">{sectionTitle}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {filtered.length === 0
              ? `Sin ${isPlayer ? 'movimientos' : 'fichajes'}`
              : `${filtered.length} movimiento${filtered.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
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
            <Link to={`/careers/${career.id}/transfers/new`}>
              <Plus className="size-4" />
              {newLabel}
            </Link>
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <ArrowLeftRight className="mx-auto size-10 text-muted-foreground/40" />
          <p className="mt-3 font-medium">No hay {isPlayer ? 'movimientos' : 'fichajes'}</p>
          <p className="mt-1 text-sm text-muted-foreground">{emptyDesc}</p>
          <Button asChild size="sm" className="mt-4">
            <Link to={`/careers/${career.id}/transfers/new`}>
              <Plus className="size-4" />
              {newLabel}
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {paginated.map((transfer) => {
            const season = seasons.find((s) => s.id === transfer.season_id)
            return (
              <Link
                key={transfer.id}
                to={`/careers/${career.id}/transfers/${transfer.id}`}
                className="flex items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:bg-accent/50"
              >
                <Badge variant={TRANSFER_TYPE_VARIANT[transfer.type] ?? 'secondary'} className="shrink-0 whitespace-nowrap">
                  {TRANSFER_TYPE_LABEL[transfer.type] ?? transfer.type}
                </Badge>

                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{transfer.player_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {[
                      transfer.from_club_name && `De: ${transfer.from_club_name}`,
                      transfer.to_club_name && `A: ${transfer.to_club_name}`,
                      season?.label,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>

                {transfer.fee != null && (
                  <p className="shrink-0 text-sm font-medium">
                    {Number(transfer.fee).toLocaleString('es-ES')} {transfer.currency}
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
