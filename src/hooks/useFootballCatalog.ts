import { useEffect, useState } from 'react'
import { supabase } from '@/services/supabase/client'
import type { FootballLeagueRow, FootballClubRow, FootballCompetitionRow, StadiumRow, NationalTeamRow } from '@/types/database'

export function useFootballCatalog() {
  const [leagues, setLeagues] = useState<FootballLeagueRow[]>([])
  const [clubs, setClubs] = useState<FootballClubRow[]>([])
  const [competitions, setCompetitions] = useState<FootballCompetitionRow[]>([])
  const [stadiums, setStadiums] = useState<StadiumRow[]>([])
  const [nationalTeams, setNationalTeams] = useState<NationalTeamRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase.from('leagues').select('*').order('country').order('name'),
      supabase.from('football_clubs').select('*').order('name'),
      supabase.from('football_competitions').select('*').order('type').order('name'),
      supabase.from('stadiums').select('*').order('name'),
      supabase.from('national_teams').select('*').order('name'),
    ]).then(([l, c, comp, st, nt]) => {
      setLeagues(l.data ?? [])
      setClubs(c.data ?? [])
      setCompetitions(comp.data ?? [])
      setStadiums(st.data ?? [])
      setNationalTeams(nt.data ?? [])
      setLoading(false)
    })
  }, [])

  return { leagues, clubs, competitions, stadiums, nationalTeams, loading }
}
