import { useAuth } from './auth/auth'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'

function App() {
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

    return <HomePage me={state.me} />
}

export default App