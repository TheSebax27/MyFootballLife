import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { titleSchema, type TitleFormValues } from '@/schemas/title'
import type { SeasonRow } from '@/types/database'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { CatalogSelect } from '@/components/shared/CatalogSelect'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'
import { filterClubsByLeague, filterCompetitionsByConfederation } from '@/utils/catalog'

interface Props {
  defaultValues?: Partial<TitleFormValues>
  seasons: SeasonRow[]
  leagueName?: string | null
  nationalTeamName?: string | null
  onSubmit: (values: TitleFormValues) => Promise<void>
  serverError: string | null
  submitLabel: string
  onCancel: () => void
}

export function TitleForm({ defaultValues, seasons, leagueName, nationalTeamName, onSubmit, serverError, submitLabel, onCancel }: Props) {
  const { clubs, leagues, competitions, nationalTeams, loading: catalogLoading } = useFootballCatalog()
  // El club del título se limita a la liga de la carrera, igual que en partidos;
  // si hay selección cargada, también se puede elegir como "club" del título.
  const clubOptions = filterClubsByLeague(clubs, leagues, leagueName).map((c) => ({ id: c.id, name: c.name }))
  if (nationalTeamName && !clubOptions.some((o) => o.name === nationalTeamName)) {
    clubOptions.push({ id: 'national-team', name: nationalTeamName })
  }
  // La competición se limita a la confederación del club (por su liga) o de la selección,
  // así no se puede cargar una Champions League con un club sudamericano, por ejemplo.
  const nationalTeamConfederation = nationalTeams.find((nt) => nt.name === nationalTeamName)?.confederation ?? null
  const competitionOptions = filterCompetitionsByConfederation(competitions, leagues, leagueName, nationalTeamConfederation)
    .map((c) => ({ id: c.id, name: c.name }))

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TitleFormValues>({
    resolver: zodResolver(titleSchema),
    defaultValues: {
      season_id: seasons.length === 1 ? seasons[0].id : '',
      ...defaultValues,
    },
  })

  const seasonId = watch('season_id')
  const competitionName = watch('competition_name')
  const clubName = watch('club_name')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Temporada */}
      <div className="space-y-1.5">
        <Label htmlFor="season_id">Temporada *</Label>
        <Select value={seasonId} onValueChange={(v: string) => setValue('season_id', v, { shouldValidate: true })}>
          <SelectTrigger id="season_id">
            <SelectValue placeholder="Selecciona temporada" />
          </SelectTrigger>
          <SelectContent>
            {seasons.map((s) => (
              <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.season_id && <p className="text-xs text-destructive">{errors.season_id.message}</p>}
      </div>

      {/* Competición */}
      <CatalogSelect
        label="Competición *"
        htmlFor="competition_name"
        value={competitionName ?? ''}
        onChange={(v) => setValue('competition_name', v, { shouldValidate: true })}
        options={competitionOptions}
        placeholder="Ej. Liga, Champions League, Copa del Rey…"
        error={errors.competition_name?.message}
        loading={catalogLoading}
      />

      {/* Club / selección */}
      <CatalogSelect
        label="Club o selección"
        htmlFor="club_name"
        value={clubName ?? ''}
        onChange={(v) => setValue('club_name', v, { shouldValidate: true })}
        options={clubOptions}
        placeholder="Con quién ganaste este título"
        error={errors.club_name?.message}
        loading={catalogLoading}
        optional
      />

      {/* Notas */}
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notas</Label>
        <Textarea id="notes" placeholder="Detalles del título…" rows={3} {...register('notes')} />
        {errors.notes && <p className="text-xs text-destructive">{errors.notes.message}</p>}
      </div>

      {serverError && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{serverError}</p>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting ? 'Guardando…' : submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
