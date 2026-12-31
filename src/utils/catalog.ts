import type { FootballClubRow, FootballCompetitionRow, FootballLeagueRow } from '@/types/database'

/** Filtra los clubes del catálogo a los que pertenecen a una liga (por nombre). Si la liga no matchea el catálogo, devuelve todos los clubes. */
export function filterClubsByLeague(
  clubs: FootballClubRow[],
  leagues: FootballLeagueRow[],
  leagueName?: string | null,
): FootballClubRow[] {
  const league = leagues.find((l) => l.name === leagueName)
  if (!league) return clubs
  return clubs.filter((c) => c.league_id === league.id)
}

/**
 * Filtra las competiciones a las relevantes para el "scope" elegido (club o selección
 * nacional) y su confederación. Una competición con scope distinto al pedido queda
 * afuera siempre (así una copa de club no aparece al elegir la selección, y viceversa).
 * Dentro del scope correcto, una competición sin confederación asignada (copa doméstica
 * de un país puntual, o torneo global como el Mundial) se muestra siempre; el resto solo
 * si su confederación coincide con la pedida.
 */
export function filterCompetitionsByScope(
  competitions: FootballCompetitionRow[],
  scope: 'club' | 'national_team',
  confederation?: string | null,
): FootballCompetitionRow[] {
  return competitions.filter((c) => {
    if (c.scope && c.scope !== scope) return false
    if (!c.confederation) return true
    return c.confederation === confederation
  })
}
