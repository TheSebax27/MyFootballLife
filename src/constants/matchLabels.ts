export const RESULT_VARIANT: Record<string, 'success' | 'destructive' | 'secondary'> = {
  W: 'success',
  L: 'destructive',
  D: 'secondary',
}

export const RESULT_LABEL_SHORT: Record<string, string> = { W: 'V', L: 'D', D: 'E' }

export const RESULT_LABEL_LONG: Record<string, string> = {
  W: 'Victoria',
  L: 'Derrota',
  D: 'Empate',
}
