import { lazy } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'

const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const CurriculumPage = lazy(() => import('@/pages/CurriculumPage'))
const LessonPage = lazy(() => import('@/pages/LessonPage'))
const PlaygroundPage = lazy(() => import('@/pages/PlaygroundPage'))
const ExercisesPage = lazy(() => import('@/pages/ExercisesPage'))
const ExerciseDetailPage = lazy(() => import('@/pages/ExerciseDetailPage'))
const QuizHubPage = lazy(() => import('@/pages/QuizHubPage'))
const QuizPage = lazy(() => import('@/pages/QuizPage'))
const ProgressPage = lazy(() => import('@/pages/ProgressPage'))
const GlossaryPage = lazy(() => import('@/pages/GlossaryPage'))
const WorkplacePage = lazy(() => import('@/pages/WorkplacePage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="curriculum" element={<CurriculumPage />} />
          <Route path="lessons/:chapterId" element={<LessonPage />} />
          <Route path="playground" element={<PlaygroundPage />} />
          <Route path="exercises" element={<ExercisesPage />} />
          <Route path="exercises/:exerciseId" element={<ExerciseDetailPage />} />
          <Route path="quiz" element={<QuizHubPage />} />
          <Route path="quiz/:quizKey" element={<QuizPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="glossary" element={<GlossaryPage />} />
          <Route path="workplace" element={<WorkplacePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
