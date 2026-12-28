import { z } from 'zod'

export const MATCH_EVENT_TYPES = ['goal', 'assist', 'yellow_card', 'red_card'] as const
export type MatchEventFormType = (typeof MATCH_EVENT_TYPES)[number]

export const MATCH_EVENT_TYPE_LABEL: Record<MatchEventFormType, string> = {
  goal: 'Gol',
  assist: 'Asistencia',
  yellow_card: 'Tarjeta amarilla',
  red_card: 'Tarjeta roja',
}

export const matchEventSchema = z.object({
  event_type: z.enum(MATCH_EVENT_TYPES),
  player_name: z.string().min(1, 'Selecciona o escribe un jugador').max(100),
  minute: z
    .string()
    .optional()
    .refine((v) => !v || (/^\d+$/.test(v) && parseInt(v, 10) >= 0 && parseInt(v, 10) <= 120), 'Minuto entre 0 y 120'),
})

export type MatchEventFormValues = z.infer<typeof matchEventSchema>
