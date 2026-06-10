import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import HomePage from '@/pages/HomePage'
import ProbePage from '@/pages/ProbePage'
import DashboardPage from '@/pages/DashboardPage'
import CommunityPage from '@/pages/CommunityPage'
import SoundtrackPage from '@/pages/SoundtrackPage'
import LoginPage from '@/pages/LoginPage'
import SearchPage from '@/pages/SearchPage'
import GenrePage from '@/pages/GenrePage'
import MoviePage from '@/pages/MoviePage'
import ProfilePage from '@/pages/ProfilePage'
import AdminPage from '@/pages/AdminPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/probe" element={<ProbePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/soundtrack" element={<SoundtrackPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/genre" element={<GenrePage />} />
          <Route path="/movie/:id" element={<MoviePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  )
}