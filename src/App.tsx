import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { ProtectedRoute } from '@/components/shared/ProtectedRoute'
import { AdminGuard } from '@/pages/admin/AdminGuard'
import { Toaster } from '@/components/ui/toast'
import { PageSpinner } from '@/components/ui/spinner'

// Layout — cargado de forma eager (necesario para todas las rutas anidadas)
import { CareerLayout } from '@/components/layout/CareerLayout'

// Auth
const LoginPage = lazy(() => import('@/pages/auth/LoginPage').then(m => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage').then(m => ({ default: m.RegisterPage })))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage').then(m => ({ default: m.ForgotPasswordPage })))

// Profile
const ProfileSetupPage = lazy(() => import('@/pages/profile/ProfileSetupPage').then(m => ({ default: m.ProfileSetupPage })))
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage').then(m => ({ default: m.ProfilePage })))

// Dashboard / Careers
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })))
const CareersPage = lazy(() => import('@/pages/careers/CareersPage').then(m => ({ default: m.CareersPage })))
const NewCareerPage = lazy(() => import('@/pages/careers/NewCareerPage').then(m => ({ default: m.NewCareerPage })))
const EditCareerPage = lazy(() => import('@/pages/careers/EditCareerPage').then(m => ({ default: m.EditCareerPage })))
const CareerDetailPage = lazy(() => import('@/pages/careers/CareerDetailPage').then(m => ({ default: m.CareerDetailPage })))
const GlobalStatisticsPage = lazy(() => import('@/pages/stats/GlobalStatisticsPage').then(m => ({ default: m.GlobalStatisticsPage })))

// Community
const CommunityPage = lazy(() => import('@/pages/community/CommunityPage').then(m => ({ default: m.CommunityPage })))
const PublicCareerPage = lazy(() => import('@/pages/community/PublicCareerPage').then(m => ({ default: m.PublicCareerPage })))

// Seasons
const SeasonsPage = lazy(() => import('@/pages/careers/seasons/SeasonsPage').then(m => ({ default: m.SeasonsPage })))
const NewSeasonPage = lazy(() => import('@/pages/careers/seasons/NewSeasonPage').then(m => ({ default: m.NewSeasonPage })))
const SeasonDetailPage = lazy(() => import('@/pages/careers/seasons/SeasonDetailPage').then(m => ({ default: m.SeasonDetailPage })))
const SeasonEditPage = lazy(() => import('@/pages/careers/seasons/SeasonEditPage').then(m => ({ default: m.SeasonEditPage })))

// Matches
const MatchesPage = lazy(() => import('@/pages/careers/matches/MatchesPage').then(m => ({ default: m.MatchesPage })))
const NewMatchPage = lazy(() => import('@/pages/careers/matches/NewMatchPage').then(m => ({ default: m.NewMatchPage })))
const MatchDetailPage = lazy(() => import('@/pages/careers/matches/MatchDetailPage').then(m => ({ default: m.MatchDetailPage })))
const MatchEditPage = lazy(() => import('@/pages/careers/matches/MatchEditPage').then(m => ({ default: m.MatchEditPage })))

// Transfers
const TransfersPage = lazy(() => import('@/pages/careers/transfers/TransfersPage').then(m => ({ default: m.TransfersPage })))
const NewTransferPage = lazy(() => import('@/pages/careers/transfers/NewTransferPage').then(m => ({ default: m.NewTransferPage })))
const TransferDetailPage = lazy(() => import('@/pages/careers/transfers/TransferDetailPage').then(m => ({ default: m.TransferDetailPage })))
const TransferEditPage = lazy(() => import('@/pages/careers/transfers/TransferEditPage').then(m => ({ default: m.TransferEditPage })))

// Statistics
const StatisticsPage = lazy(() => import('@/pages/careers/statistics/StatisticsPage').then(m => ({ default: m.StatisticsPage })))
const PlayerSeasonStatsEntryPage = lazy(() => import('@/pages/careers/statistics/PlayerSeasonStatsEntryPage').then(m => ({ default: m.PlayerSeasonStatsEntryPage })))
const ManagerSeasonStatsEntryPage = lazy(() => import('@/pages/careers/statistics/ManagerSeasonStatsEntryPage').then(m => ({ default: m.ManagerSeasonStatsEntryPage })))

// Titles
const TitlesPage = lazy(() => import('@/pages/careers/titles/TitlesPage').then(m => ({ default: m.TitlesPage })))
const NewTitlePage = lazy(() => import('@/pages/careers/titles/NewTitlePage').then(m => ({ default: m.NewTitlePage })))
const TitleDetailPage = lazy(() => import('@/pages/careers/titles/TitleDetailPage').then(m => ({ default: m.TitleDetailPage })))
const TitleEditPage = lazy(() => import('@/pages/careers/titles/TitleEditPage').then(m => ({ default: m.TitleEditPage })))

// Squad
const SquadPage = lazy(() => import('@/pages/careers/squad/SquadPage').then(m => ({ default: m.SquadPage })))
const NewSquadPlayerPage = lazy(() => import('@/pages/careers/squad/NewSquadPlayerPage').then(m => ({ default: m.NewSquadPlayerPage })))
const SquadPlayerDetailPage = lazy(() => import('@/pages/careers/squad/SquadPlayerDetailPage').then(m => ({ default: m.SquadPlayerDetailPage })))
const SquadPlayerEditPage = lazy(() => import('@/pages/careers/squad/SquadPlayerEditPage').then(m => ({ default: m.SquadPlayerEditPage })))

// Awards
const PlayerAwardsPage = lazy(() => import('@/pages/careers/awards/PlayerAwardsPage').then(m => ({ default: m.PlayerAwardsPage })))
const NewPlayerAwardPage = lazy(() => import('@/pages/careers/awards/NewPlayerAwardPage').then(m => ({ default: m.NewPlayerAwardPage })))

// Admin
const AdminPage = lazy(() => import('@/pages/admin/AdminPage').then(m => ({ default: m.AdminPage })))
const AdminLeaguesPage = lazy(() => import('@/pages/admin/AdminLeaguesPage').then(m => ({ default: m.AdminLeaguesPage })))
const AdminClubsPage = lazy(() => import('@/pages/admin/AdminClubsPage').then(m => ({ default: m.AdminClubsPage })))
const AdminCompetitionsPage = lazy(() => import('@/pages/admin/AdminCompetitionsPage').then(m => ({ default: m.AdminCompetitionsPage })))
const AdminStadiumsPage = lazy(() => import('@/pages/admin/AdminStadiumsPage').then(m => ({ default: m.AdminStadiumsPage })))
const AdminNationalTeamsPage = lazy(() => import('@/pages/admin/AdminNationalTeamsPage').then(m => ({ default: m.AdminNationalTeamsPage })))

function App() {
  const { loading: authLoading } = useAuth()
  const { loading: profileLoading } = useProfile()

  if (authLoading || profileLoading) {
    return <PageSpinner className="min-h-svh" />
  }

  return (
    <BrowserRouter>
      <Toaster />
      <Suspense fallback={<PageSpinner className="min-h-svh" />}>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Solo autenticado (sin chequeo de onboarding) */}
          <Route element={<ProtectedRoute requireOnboarding={false} />}>
            <Route path="/setup-profile" element={<ProfileSetupPage />} />
          </Route>

          {/* Autenticado + onboarding completo */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="/stats" element={<GlobalStatisticsPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/community/:id" element={<PublicCareerPage />} />
            <Route path="/careers/new" element={<NewCareerPage />} />
            <Route path="/careers/:id/edit" element={<EditCareerPage />} />

            {/* Career nested layout */}
            <Route path="/careers/:id" element={<CareerLayout />}>
              <Route index element={<CareerDetailPage />} />
              <Route path="seasons" element={<SeasonsPage />} />
              <Route path="seasons/new" element={<NewSeasonPage />} />
              <Route path="seasons/:seasonId" element={<SeasonDetailPage />} />
              <Route path="seasons/:seasonId/edit" element={<SeasonEditPage />} />
              <Route path="matches" element={<MatchesPage />} />
              <Route path="matches/new" element={<NewMatchPage />} />
              <Route path="matches/:matchId" element={<MatchDetailPage />} />
              <Route path="matches/:matchId/edit" element={<MatchEditPage />} />
              <Route path="transfers" element={<TransfersPage />} />
              <Route path="transfers/new" element={<NewTransferPage />} />
              <Route path="transfers/:transferId" element={<TransferDetailPage />} />
              <Route path="transfers/:transferId/edit" element={<TransferEditPage />} />
              <Route path="squad" element={<SquadPage />} />
              <Route path="squad/new" element={<NewSquadPlayerPage />} />
              <Route path="squad/:squadId" element={<SquadPlayerDetailPage />} />
              <Route path="squad/:squadId/edit" element={<SquadPlayerEditPage />} />
              <Route path="titles" element={<TitlesPage />} />
              <Route path="titles/new" element={<NewTitlePage />} />
              <Route path="titles/:titleId" element={<TitleDetailPage />} />
              <Route path="titles/:titleId/edit" element={<TitleEditPage />} />
              <Route path="statistics" element={<StatisticsPage />} />
              <Route path="statistics/entry" element={<PlayerSeasonStatsEntryPage />} />
              <Route path="statistics/manager-entry" element={<ManagerSeasonStatsEntryPage />} />
              <Route path="player-awards" element={<PlayerAwardsPage />} />
              <Route path="player-awards/new" element={<NewPlayerAwardPage />} />
            </Route>
          </Route>

          {/* Admin — solo is_admin = true */}
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminGuard><AdminPage /></AdminGuard>} />
            <Route path="/admin/leagues" element={<AdminGuard><AdminLeaguesPage /></AdminGuard>} />
            <Route path="/admin/clubs" element={<AdminGuard><AdminClubsPage /></AdminGuard>} />
            <Route path="/admin/competitions" element={<AdminGuard><AdminCompetitionsPage /></AdminGuard>} />
            <Route path="/admin/stadiums" element={<AdminGuard><AdminStadiumsPage /></AdminGuard>} />
            <Route path="/admin/national-teams" element={<AdminGuard><AdminNationalTeamsPage /></AdminGuard>} />
          </Route>

          {/* Fallback */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
