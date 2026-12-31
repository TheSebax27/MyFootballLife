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
import { filterClubsByLeague, filterCompetitionsByScope } from '@/utils/catalog'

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
      // Por defecto se asume "club" (el formulario precarga el club actual de la carrera);
      // si en el futuro se precarga la selección, este default también la detecta bien.
      ...defaultValues,
    },
  })

  const seasonId = watch('season_id')
  const competitionName = watch('competition_name')
  const clubName = watch('club_name')

  // La competición se limita al scope (club o selección) elegido en "Club o selección",
  // y dentro de ese scope, a su confederación. Así no se puede cargar una Champions League
  // con un club sudamericano, ni una Copa América con un club europeo, ni una copa de club
  // apareciendo cuando lo que se cargó fue un título con la selección nacional.
  const isNationalTeamSelected = !!nationalTeamName && clubName === nationalTeamName
  const league = leagues.find((l) => l.name === leagueName)
  const clubConfederation = league?.confederation ?? null
  const nationalTeamConfederation = nationalTeams.find((nt) => nt.name === nationalTeamName)?.confederation ?? null
  const competitionOptions = (
    isNationalTeamSelected
      ? filterCompetitionsByScope(competitions, 'national_team', nationalTeamConfederation)
      // Si la liga no matchea el catálogo (club en modo "Otro"), se muestran todas las
      // competiciones de clubes, igual que filterClubsByLeague con los clubes.
      : league
        ? filterCompetitionsByScope(competitions, 'club', clubConfederation)
        : competitions
  ).map((c) => ({ id: c.id, name: c.name }))

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Título</h2>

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
      </section>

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
