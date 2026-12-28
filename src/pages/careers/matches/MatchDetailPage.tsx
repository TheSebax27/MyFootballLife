import { useEffect, useMemo, useState } from 'react'
import { PageSpinner } from '@/components/ui/spinner'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Pencil, Trash2, Plus, Target, Zap, Square, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/components/ui/toast'
import { useCareer } from '@/hooks/useCareer'
import { supabase } from '@/services/supabase/client'
import { matchEventSchema, MATCH_EVENT_TYPES, MATCH_EVENT_TYPE_LABEL, type MatchEventFormValues } from '@/schemas/matchEvent'
import { RESULT_VARIANT, RESULT_LABEL_LONG } from '@/constants/matchLabels'
import type { MatchRow, SeasonRow, MatchEventRow, CareerSquadRow } from '@/types/database'

const EVENT_ICON: Record<string, React.ReactNode> = {
  goal: <Target className="size-4 text-primary" />,
  assist: <Zap className="size-4 text-blue-400" />,
  yellow_card: <Square className="size-3 fill-yellow-400 text-yellow-400" />,
  red_card: <Square className="size-3 fill-red-500 text-red-500" />,
}

function MatchEventsSection({ matchId, careerId, seasonId }: { matchId: string; careerId: string; seasonId: string }) {
  const [events, setEvents] = useState<MatchEventRow[]>([])
  const [squad, setSquad] = useState<CareerSquadRow[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MatchEventFormValues>({
    resolver: zodResolver(matchEventSchema),
    defaultValues: { event_type: 'goal', player_name: '' },
  })

  const eventType = watch('event_type')
  const playerName = watch('player_name')

  async function load() {
    const [{ data: evData }, { data: squadData }] = await Promise.all([
      supabase.from('match_events').select('*').eq('match_id', matchId).order('minute', { ascending: true, nullsFirst: false }),
      supabase.from('career_squads').select('*').eq('season_id', seasonId).order('player_name'),
    ])
    setEvents(evData ?? [])
    setSquad(squadData ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [matchId, seasonId])

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => (a.minute ?? 999) - (b.minute ?? 999)),
    [events],
  )

  async function onSubmit(values: MatchEventFormValues) {
    const { error } = await supabase.from('match_events').insert({
      match_id: matchId,
      career_id: careerId,
      event_type: values.event_type,
      player_name: values.player_name.trim(),
      minute: values.minute ? parseInt(values.minute, 10) : null,
    })
    if (error) {
      toast.error('No se pudo agregar el evento.')
      return
    }
    toast.success('Evento agregado.')
    reset({ event_type: values.event_type, player_name: '', minute: '' })
    load()
  }

  async function handleDeleteEvent(id: string) {
    setDeletingId(id)
    const { error } = await supabase.from('match_events').delete().eq('id', id)
    setDeletingId(null)
    if (error) {
      toast.error('No se pudo eliminar el evento.')
      return
    }
    setEvents((prev) => prev.filter((e) => e.id !== id))
    toast.success('Evento eliminado.')
  }

  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Eventos del partido
      </p>

      {loading ? (
        <PageSpinner className="min-h-[15vh]" spinnerClassName="size-6" />
      ) : sortedEvents.length === 0 ? (
        <p className="mb-4 text-sm text-muted-foreground">Sin eventos registrados todavía.</p>
      ) : (
        <ul className="mb-4 space-y-1.5">
          {sortedEvents.map((ev) => (
            <li key={ev.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-accent/30">
              {EVENT_ICON[ev.event_type] ?? <Target className="size-4 text-muted-foreground" />}
              <span className="flex-1 truncate text-sm">
                <span className="font-medium">{ev.player_name ?? 'Jugador'}</span>
                <span className="text-muted-foreground"> — {MATCH_EVENT_TYPE_LABEL[ev.event_type as keyof typeof MATCH_EVENT_TYPE_LABEL] ?? ev.event_type}</span>
              </span>
              {ev.minute != null && (
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{ev.minute}'</span>
              )}
              <button
                type="button"
                onClick={() => handleDeleteEvent(ev.id)}
                disabled={deletingId === ev.id}
                className="shrink-0 text-muted-foreground hover:text-destructive"
                title="Eliminar evento"
              >
                {deletingId === ev.id ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-wrap items-end gap-2 border-t pt-3">
        <div className="w-36 space-y-1">
          <Select value={eventType} onValueChange={(v) => setValue('event_type', v as MatchEventFormValues['event_type'])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MATCH_EVENT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{MATCH_EVENT_TYPE_LABEL[t]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-40 flex-1 space-y-1">
          {squad.length > 0 ? (
            <Select value={playerName} onValueChange={(v) => setValue('player_name', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Jugador" />
              </SelectTrigger>
              <SelectContent>
                {squad.map((p) => (
                  <SelectItem key={p.id} value={p.player_name}>{p.player_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input placeholder="Nombre del jugador" aria-invalid={!!errors.player_name} {...register('player_name')} />
          )}
          {errors.player_name && <p className="text-xs text-destructive">{errors.player_name.message}</p>}
        </div>
        <div className="w-20 space-y-1">
          <Input placeholder="Min." inputMode="numeric" aria-invalid={!!errors.minute} {...register('minute')} />
          {errors.minute && <p className="text-xs text-destructive">{errors.minute.message}</p>}
        </div>
        <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5">
          {isSubmitting ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
          Agregar
        </Button>
      </form>
    </div>
  )
}

export function MatchDetailPage() {
  const { career } = useCareer()
  const { matchId } = useParams<{ matchId: string }>()
  const navigate = useNavigate()
  const [match, setMatch] = useState<MatchRow | null>(null)
  const [season, setSeason] = useState<SeasonRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!matchId) return
    supabase
      .from('matches')
      .select('*')
      .eq('id', matchId)
      .eq('career_id', career.id)
      .single()
      .then(async ({ data }) => {
        if (!data) { setLoading(false); return }
        setMatch(data)
        const { data: s } = await supabase
          .from('seasons')
          .select('*')
          .eq('id', data.season_id)
          .single()
        setSeason(s)
        setLoading(false)
      })
  }, [matchId, career.id])

  async function handleDelete() {
    if (!matchId) return
    setDeleting(true)
    const { error } = await supabase.from('matches').delete().eq('id', matchId).eq('career_id', career.id)
    if (error) {
      setDeleting(false)
      toast.error('No se pudo eliminar el partido.')
      return
    }
    toast.success('Partido eliminado.')
    navigate(`/careers/${career.id}/matches`, { replace: true })
  }

  if (loading) {
    return (
      <PageSpinner />
    )
  }

  if (!match) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="font-medium">Partido no encontrado.</p>
        <Link to={`/careers/${career.id}/matches`} className="mt-4 inline-block text-sm text-primary hover:underline">
          Volver a partidos
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link
        to={`/careers/${career.id}/matches`}
        className="mb-6 flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="size-4" />
        Partidos
      </Link>

      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={RESULT_VARIANT[match.result] ?? 'secondary'}>
              {RESULT_LABEL_LONG[match.result] ?? match.result}
            </Badge>
            {season && <Badge variant="outline">{season.label}</Badge>}
            {match.competition_name && (
              <Badge variant="outline">{match.competition_name}</Badge>
            )}
          </div>

          {/* Score */}
          <div>
            <p className="text-sm text-muted-foreground mb-1">
              {match.is_home ? 'Local' : 'Visitante'} · {match.round ?? ''}
            </p>
            <div className="flex items-baseline gap-3">
              <span className="text-5xl font-bold tabular-nums">{match.goals_for}</span>
              <span className="text-2xl text-muted-foreground">–</span>
              <span className="text-5xl font-bold tabular-nums">{match.goals_against}</span>
            </div>
            {match.penalties_for != null && (
              <p className="mt-1 text-sm text-muted-foreground">
                Penales: {match.penalties_for} – {match.penalties_against}
              </p>
            )}
            <p className="mt-2 text-xl font-semibold">
              {match.is_home ? 'vs' : '@'} {match.opponent_name}
            </p>
            {match.club_name && (
              <p className="text-sm text-muted-foreground">{match.club_name}</p>
            )}
            {match.match_date && (
              <p className="mt-1 text-sm text-muted-foreground">
                {new Date(match.match_date + 'T00:00:00').toLocaleDateString('es-ES', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/careers/${career.id}/matches/${match.id}/edit`}>
              <Pencil className="size-4" />
              Editar
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="size-4" />
            Eliminar
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <MatchEventsSection matchId={match.id} careerId={career.id} seasonId={match.season_id} />

        {/* Notes */}
        {match.notes && (
          <div className="rounded-xl border bg-card p-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Notas
            </p>
            <p className="whitespace-pre-wrap text-sm">{match.notes}</p>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="¿Eliminar este partido?"
        description="Esta acción no se puede deshacer."
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
