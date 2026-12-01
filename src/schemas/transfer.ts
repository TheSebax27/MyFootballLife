import { z } from 'zod'

export const TRANSFER_TYPES = [
  'purchase',
  'sale',
  'loan_in',
  'loan_out',
  'free_in',
  'free_out',
  'youth_promotion',
  'retirement',
] as const

export const TRANSFER_TYPE_LABEL: Record<string, string> = {
  purchase: 'Compra',
  sale: 'Venta',
  loan_in: 'Préstamo (entrada)',
  loan_out: 'Préstamo (salida)',
  free_in: 'Libre (entrada)',
  free_out: 'Libre (salida)',
  youth_promotion: 'Ascenso cantera',
  retirement: 'Retirada',
  player_transfer: 'Traspaso',
  player_loan: 'Cesión',
  player_free: 'Libre',
  player_retirement: 'Retiro',
}

export const PLAYER_TRANSFER_TYPES = [
  'player_transfer',
  'player_loan',
  'player_free',
  'player_retirement',
] as const

export const PLAYER_TRANSFER_TYPE_LABEL: Record<string, string> = {
  player_transfer: 'Traspaso',
  player_loan: 'Cesión',
  player_free: 'Libre',
  player_retirement: 'Retiro',
}

export const WAGE_FREQUENCY_LABEL: Record<string, string> = {
  weekly: 'Semanal',
  monthly: 'Mensual',
  annual: 'Anual',
}

const feeField = z
  .string()
  .optional()
  .refine(
    (v) => !v || (/^\d+(\.\d{1,2})?$/.test(v) && parseFloat(v) >= 0),
    'Debe ser un número positivo',
  )

const yearField = z
  .string()
  .optional()
  .refine(
    (v) => !v || (/^\d{4}$/.test(v) && parseInt(v, 10) >= 1990 && parseInt(v, 10) <= 2100),
    'Año entre 1990 y 2100',
  )

const dateField = z
  .string()
  .optional()
  .refine((v) => !v || !isNaN(Date.parse(v)), 'Fecha inválida')

export const playerTransferSchema = z
  .object({
    season_id: z.string().uuid('Selecciona una temporada'),
    type: z.enum(PLAYER_TRANSFER_TYPES),
    to_club_name: z.string().max(80).optional(),
    fee: feeField,
    currency: z.string().length(3),
    wage: feeField,
    wage_frequency: z.enum(['weekly', 'monthly', 'annual']).optional(),
    transfer_date: dateField,
    notes: z.string().max(1000).optional(),
  })
  .superRefine((data, ctx) => {
    if ((data.type === 'player_transfer' || data.type === 'player_loan') && !data.to_club_name?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['to_club_name'],
        message: 'El club de destino es requerido para este tipo de movimiento',
      })
    }
  })

export type PlayerTransferFormValues = z.infer<typeof playerTransferSchema>

export const transferSchema = z.object({
  season_id: z.string().uuid('Selecciona una temporada'),
  type: z.enum(TRANSFER_TYPES),
  player_name: z.string().min(1, 'El nombre del jugador es requerido').max(100),
  from_club_name: z.string().max(80).optional(),
  to_club_name: z.string().max(80).optional(),
  fee: feeField,
  currency: z.string().length(3),
  wage_weekly: feeField,
  contract_until: yearField,
  transfer_date: dateField,
  notes: z.string().max(1000).optional(),
})

export type TransferFormValues = z.infer<typeof transferSchema>
