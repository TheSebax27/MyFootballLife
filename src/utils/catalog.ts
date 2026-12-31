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
 * Filtra las competiciones a las relevantes para la confederación del club (por su liga)
 * o de la selección nacional actual de la carrera. Una competición sin confederación
 * asignada (copa doméstica de un país puntual, o torneo global como el Mundial) se
 * muestra siempre. Si la liga no matchea el catálogo (club en modo "Otro"), se
 * muestran todas las competiciones, igual que filterClubsByLeague con los clubes.
 */
export function filterCompetitionsByConfederation(
  competitions: FootballCompetitionRow[],
  leagues: FootballLeagueRow[],
  leagueName?: string | null,
  nationalTeamConfederation?: string | null,
): FootballCompetitionRow[] {
  const league = leagues.find((l) => l.name === leagueName)
  if (!league) return competitions
  const clubConfederation = league.confederation
  return competitions.filter((c) => {
    if (!c.confederation) return true
    if (clubConfederation && c.confederation === clubConfederation) return true
    if (nationalTeamConfederation && c.confederation === nationalTeamConfederation) return true
    return false
  })
}
