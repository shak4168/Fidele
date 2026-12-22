import { Navigate, Route, Routes } from 'react-router'
import { hasRole, useAuth } from './auth/auth'
import CheckInPage from './pages/CheckInPage'
import HomePage from './pages/HomePage'
import InvitePage from './pages/InvitePage.tsx'
import LoginPage from './pages/LoginPage'
import SessionDetailPage from './pages/SessionDetailPage'
import SessionListPage from './pages/SessionListPage'
import SignupPage from './pages/SignupPage'
import MemberDetailPage from './pages/MemberDetailPage'
import MemberListPage from './pages/MemberListPage'
import ProfilePage from './pages/ProfilePage'
import ChangePasswordPage from './pages/ChangePasswordPage'

// 가입 화면은 로그인 검사 밖에 둔다.
function App() {
    return (
        <Routes>
            <Route path="/signup/:token" element={<SignupPage />} />
            <Route path="*" element={<PrivateRoutes />} />
        </Routes>
    )
}

function PrivateRoutes() {
    const { state, refresh } = useAuth()

    if (state.status === 'loading') {
        return <p className="p-5 text-center text-slate-500">불러오는 중…</p>
    }

    if (state.status === 'error') {
        return (
            <div className="p-5 text-center">
                <p className="text-slate-700">서버에 연결할 수 없습니다.</p>
                <button type="button" onClick={refresh} className="mt-3 rounded-lg bg-indigo-700 px-4 py-2 text-white">
                    다시 시도
                </button>
            </div>
        )
    }

    if (state.status === 'anonymous') {
        return <LoginPage onSuccess={refresh} />
    }

    const { me } = state

    return (
        <Routes>
            <Route path="/" element={<HomePage me={me} />} />
            <Route path="/check-in" element={<CheckInPage />} />
            <Route path="/me" element={<ProfilePage />} />
            <Route path="/me/password" element={<ChangePasswordPage />} />
            {hasRole(me, 'OFFICER') && (
                <>
                    <Route path="/sessions" element={<SessionListPage />} />
                    <Route path="/sessions/:id" element={<SessionDetailPage />} />
                    <Route path="/members" element={<MemberListPage />} />
                    <Route path="/members/:id" element={<MemberDetailPage me={me} />} />
                </>
            )}
            {hasRole(me, 'PRESIDENT') && <Route path="/invite" element={<InvitePage />} />}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App