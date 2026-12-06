import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider, RequireAuth } from './lib/auth'
import { LangProvider } from './lib/i18n'
import { ToastProvider } from './components/ui'
import PanelLayout from './components/PanelLayout'
import {
  AwardIcon,
  BookIcon,
  BuildingIcon,
  ChartIcon,
  ClipboardIcon,
  CreditCardIcon,
  FireIcon,
  HomeIcon,
  ListIcon,
  MessageIcon,
  SendIcon,
  TargetIcon,
  TrophyIcon,
  UserIcon,
  UsersIcon,
} from './components/Icons'

import Landing from './pages/Landing'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Exam from './pages/Exam'
import Result from './pages/Result'

import StudentHome from './pages/student/StudentHome'
import StudentResults from './pages/student/StudentResults'
import StudentGroups from './pages/student/StudentGroups'
import StudentAnalytics from './pages/student/StudentAnalytics'
import StudentDailyPractice from './pages/student/StudentDailyPractice'
import StudentVocabulary from './pages/student/StudentVocabulary'
import StudentLeaderboard from './pages/student/StudentLeaderboard'
import StudentAchievements from './pages/student/StudentAchievements'
import StudentSubscription from './pages/student/StudentSubscription'
import StudentProfilePage from './pages/student/StudentProfile'

import CenterOverview from './pages/center/CenterOverview'
import CenterGroups from './pages/center/CenterGroups'
import GroupDetail from './pages/center/GroupDetail'
import AssignmentDetail from './pages/center/AssignmentDetail'
import StudentProfile from './pages/center/StudentProfile'
import Teachers from './pages/center/Teachers'

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminCenters from './pages/admin/AdminCenters'
import AdminTests from './pages/admin/AdminTests'
import TestEditor from './pages/admin/TestEditor'
import AdminAttempts from './pages/admin/AdminAttempts'
import AdminFeedback from './pages/admin/AdminFeedback'
import AdminPromoCodes from './pages/admin/AdminPromoCodes'
import { useAuth } from './lib/auth'

const studentNav = [
  { to: '/app', label: 'Bosh sahifa', icon: HomeIcon, end: true },
  { to: '/app/daily-practice', label: 'Kunlik mashq', icon: FireIcon },
  { to: '/app/results', label: 'Natijalarim', icon: ChartIcon },
  { to: '/app/analytics', label: 'Analitika', icon: TargetIcon },
  { to: '/app/vocabulary', label: "Lug'at", icon: BookIcon },
  { to: '/app/leaderboard', label: 'Reyting', icon: TrophyIcon },
  { to: '/app/achievements', label: 'Yutuqlar', icon: AwardIcon },
  { to: '/app/subscription', label: 'Obuna', icon: CreditCardIcon },
  { to: '/app/profile', label: 'Profil', icon: UserIcon },
]

function CenterNav() {
  const { user } = useAuth()
  const nav = [
    { to: '/center', label: 'Umumiy', icon: HomeIcon, end: true },
    { to: '/center/groups', label: 'Guruhlar', icon: UsersIcon },
    ...(user?.role === 'CENTER_ADMIN' ? [{ to: '/center/teachers', label: 'O‘qituvchilar', icon: ClipboardIcon }] : []),
  ]
  return <PanelLayout nav={nav} title={user?.center?.name ?? 'O‘quv markazi'} />
}

const adminNav = [
  { to: '/admin', label: 'Dashboard', icon: HomeIcon, end: true },
  { to: '/admin/users', label: 'Foydalanuvchilar', icon: UsersIcon },
  { to: '/admin/centers', label: 'O‘quv markazlari', icon: BuildingIcon },
  { to: '/admin/tests', label: 'Testlar', icon: BookIcon },
  { to: '/admin/attempts', label: 'Natijalar', icon: ListIcon },
  { to: '/admin/feedback', label: 'Fikr-mulohazalar', icon: MessageIcon },
  { to: '/admin/promo-codes', label: 'Promo kodlar', icon: CreditCardIcon },
  { to: '/admin/broadcast', label: 'Xabar yuborish', icon: SendIcon },
]

export default function App() {
  return (
    <BrowserRouter>
      <LangProvider>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />

            {/* Test oynasi — to'liq ekran, panelsiz */}
            <Route path="/app/test/:id" element={<RequireAuth><Exam /></RequireAuth>} />

            <Route element={<RequireAuth><PanelLayout nav={studentNav} title="Talaba" /></RequireAuth>}>
              <Route path="/app" element={<StudentHome />} />
              <Route path="/app/daily-practice" element={<StudentDailyPractice />} />
              <Route path="/app/results" element={<StudentResults />} />
              <Route path="/app/analytics" element={<StudentAnalytics />} />
              <Route path="/app/vocabulary" element={<StudentVocabulary />} />
              <Route path="/app/leaderboard" element={<StudentLeaderboard />} />
              <Route path="/app/achievements" element={<StudentAchievements />} />
              <Route path="/app/subscription" element={<StudentSubscription />} />
              <Route path="/app/profile" element={<StudentProfilePage />} />
              <Route path="/app/groups" element={<StudentGroups />} />
              <Route path="/app/result/:id" element={<Result />} />
            </Route>

            <Route element={<RequireAuth roles={['CENTER_ADMIN', 'TEACHER']}><CenterNav /></RequireAuth>}>
              <Route path="/center" element={<CenterOverview />} />
              <Route path="/center/groups" element={<CenterGroups />} />
              <Route path="/center/groups/:id" element={<GroupDetail />} />
              <Route path="/center/assignments/:id" element={<AssignmentDetail />} />
              <Route path="/center/students/:id" element={<StudentProfile />} />
              <Route path="/center/teachers" element={<Teachers />} />
              <Route path="/center/result/:id" element={<Result />} />
            </Route>

            <Route element={<RequireAuth roles={['ADMIN']}><PanelLayout nav={adminNav} title="Administrator" /></RequireAuth>}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/centers" element={<AdminCenters />} />
              <Route path="/admin/tests" element={<AdminTests />} />
              <Route path="/admin/tests/new" element={<TestEditor />} />
              <Route path="/admin/tests/:id" element={<TestEditor />} />
              <Route path="/admin/attempts" element={<AdminAttempts />} />
              <Route path="/admin/feedback" element={<AdminFeedback />} />
              <Route path="/admin/promo-codes" element={<AdminPromoCodes />} />
              <Route path="/admin/broadcast" element={<AdminDashboard broadcastOnly />} />
              <Route path="/admin/result/:id" element={<Result />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
      </LangProvider>
    </BrowserRouter>
  )
}
