import type { FootballClubRow, FootballLeagueRow } from '@/types/database'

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
