import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CatalogSelect } from '@/components/shared/CatalogSelect'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'
import { filterClubsByLeague } from '@/utils/catalog'
import { matchSchema, type MatchFormValues } from '@/schemas/match'
import type { SeasonRow } from '@/types/database'

type Props = {
  defaultValues?: Partial<MatchFormValues>
  seasons: SeasonRow[]
  leagueName?: string | null
  nationalTeamName?: string | null
  onSubmit: (values: MatchFormValues) => Promise<void>
  serverError: string | null
  submitLabel: string
  onCancel: () => void
}

export function MatchForm({ defaultValues, seasons, leagueName, nationalTeamName, onSubmit, serverError, submitLabel, onCancel }: Props) {
  const { clubs, leagues, competitions, loading: catalogLoading } = useFootballCatalog()
  // "Tu club" se limita a la liga de la carrera; el rival puede ser de cualquier liga/copa/torneo.
  // Si la carrera tiene selección, también se puede elegir como "club" del partido.
  const myClubOptions = filterClubsByLeague(clubs, leagues, leagueName).map((c) => ({ id: c.id, name: c.name }))
  if (nationalTeamName && !myClubOptions.some((o) => o.name === nationalTeamName)) {
    myClubOptions.push({ id: 'national-team', name: nationalTeamName })
  }
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MatchFormValues>({
    resolver: zodResolver(matchSchema),
    defaultValues: {
      is_home: true,
      goals_for: '0',
      goals_against: '0',
      ...defaultValues,
    },
  })

  // Auto-select first season if only one and no default
  useEffect(() => {
    if (!defaultValues?.season_id && seasons.length === 1) {
      setValue('season_id', seasons[0].id)
    }
  }, [seasons])

  const isHome = watch('is_home')
  const competitionName = watch('competition_name')
  const clubName = watch('club_name')
  const opponentName = watch('opponent_name')
  const seasonId = watch('season_id')

  // La temporada ya sabe en qué club jugabas: no hagas que el usuario lo vuelva a elegir en cada partido
  const autoClubRef = useRef('')
  useEffect(() => {
    const seasonClub = seasons.find((s) => s.id === seasonId)?.club_name
    if (!seasonClub) return
    const currentClub = watch('club_name')
    if (!currentClub || currentClub === autoClubRef.current) {
      setValue('club_name', seasonClub, { shouldValidate: false })
      autoClubRef.current = seasonClub
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seasonId])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        {/* Columna izquierda */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Partido</h2>

            {/* Season */}
            <div className="space-y-1.5">
              <Label htmlFor="season_id">Temporada *</Label>
              <div className="relative">
                <select
                  id="season_id"
                  aria-invalid={!!errors.season_id}
                  className="flex h-9 w-full appearance-none rounded-md border border-input bg-transparent px-3 py-1 pr-8 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm"
                  {...register('season_id')}
                >
                  <option value="">Selecciona una temporada</option>
                  {seasons.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} {s.club_name ? `— ${s.club_name}` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              </div>
              {errors.season_id && (
                <p className="text-sm text-destructive">{errors.season_id.message}</p>
              )}
            </div>

            {/* Opponent */}
            <CatalogSelect
              label="Rival"
              required
              htmlFor="opponent_name"
              value={opponentName ?? ''}
              onChange={(v) => setValue('opponent_name', v, { shouldValidate: true })}
              options={clubs.map((c) => ({ id: c.id, name: c.name }))}
              placeholder="Selecciona el equipo rival"
              error={errors.opponent_name?.message}
              loading={catalogLoading}
            />

            {/* Home/Away */}
            <div className="space-y-2">
              <Label>Localía</Label>
              <div className="flex gap-2">
                {([{ value: true, label: 'Local' }, { value: false, label: 'Visitante' }] as const).map(
                  ({ value, label }) => (
                    <label
                      key={String(value)}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm transition-colors ${
                        isHome === value
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-input bg-transparent text-foreground hover:bg-accent'
                      }`}
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        checked={isHome === value}
                        onChange={() => setValue('is_home', value)}
                      />
                      {label}
                    </label>
                  ),
                )}
              </div>
            </div>

            {/* Match date */}
            <div className="space-y-1.5">
              <Label htmlFor="match_date">Fecha (opcional)</Label>
              <Input
                id="match_date"
                type="date"
                aria-invalid={!!errors.match_date}
                {...register('match_date')}
              />
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Resultado</h2>

            {/* Score */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="goals_for">Goles a favor *</Label>
                <Input
                  id="goals_for"
                  inputMode="numeric"
                  placeholder="0"
                  aria-invalid={!!errors.goals_for}
                  {...register('goals_for')}
                />
                {errors.goals_for && (
                  <p className="text-sm text-destructive">{errors.goals_for.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="goals_against">Goles en contra *</Label>
                <Input
                  id="goals_against"
                  inputMode="numeric"
                  placeholder="0"
                  aria-invalid={!!errors.goals_against}
                  {...register('goals_against')}
                />
                {errors.goals_against && (
                  <p className="text-sm text-destructive">{errors.goals_against.message}</p>
                )}
              </div>
            </div>

            {/* Penalties */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="penalties_for">Penales a favor (opcional)</Label>
                <Input
                  id="penalties_for"
                  inputMode="numeric"
                  placeholder="—"
                  aria-invalid={!!errors.penalties_for}
                  {...register('penalties_for')}
                />
                {errors.penalties_for && (
                  <p className="text-sm text-destructive">{errors.penalties_for.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="penalties_against">Penales en contra (opcional)</Label>
                <Input
                  id="penalties_against"
                  inputMode="numeric"
                  placeholder="—"
                  aria-invalid={!!errors.penalties_against}
                  {...register('penalties_against')}
                />
                {errors.penalties_against && (
                  <p className="text-sm text-destructive">{errors.penalties_against.message}</p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Columna derecha */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Competición y club</h2>

            {/* Competition + Round */}
            <div className="grid grid-cols-2 gap-4">
              <CatalogSelect
                label="Competición"
                optional
                htmlFor="competition_name"
                value={competitionName ?? ''}
                onChange={(v) => setValue('competition_name', v, { shouldValidate: true })}
                options={competitions.map((c) => ({ id: c.id, name: c.name }))}
                placeholder="Liga, Copa, Champions..."
                error={errors.competition_name?.message}
                loading={catalogLoading}
              />
              <div className="space-y-1.5">
                <Label htmlFor="round">Jornada / Ronda (opcional)</Label>
                <Input
                  id="round"
                  placeholder="Jornada 1, Cuartos..."
                  aria-invalid={!!errors.round}
                  {...register('round')}
                />
                {errors.round && (
                  <p className="text-sm text-destructive">{errors.round.message}</p>
                )}
              </div>
            </div>

            {/* Club name */}
            <CatalogSelect
              label="Tu club ese día"
              optional
              htmlFor="club_name"
              value={clubName ?? ''}
              onChange={(v) => setValue('club_name', v, { shouldValidate: true })}
              options={myClubOptions}
              placeholder="Selecciona un club"
              error={errors.club_name?.message}
              loading={catalogLoading}
            />
          </section>

          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Notas</h2>

            {/* Notes */}
            <div className="space-y-1.5">
              <Label htmlFor="notes">Notas (opcional)</Label>
              <Textarea
                id="notes"
                placeholder="Resumen del partido, jugadas destacadas..."
                rows={3}
                aria-invalid={!!errors.notes}
                {...register('notes')}
              />
              {errors.notes && (
                <p className="text-sm text-destructive">{errors.notes.message}</p>
              )}
            </div>
          </section>
        </div>
      </div>

      {serverError && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{serverError}</p>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
