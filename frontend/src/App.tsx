import { useState } from 'react'
import { api, ApiError } from './api/client'

function App() {
    const [result, setResult] = useState('아직 확인 안 함')

    async function checkCsrf() {
        try {
            await api('/api/login', { method: 'POST', form: { loginId: 'nobody', password: 'wrong' } })
            setResult('로그인 성공')
        } catch (e) {
            setResult(e instanceof ApiError ? `${e.status} ${e.code} ${e.message}` : '네트워크 오류')
        }
    }

    return (
        <main className="mx-auto max-w-md p-4">
            <h1 className="text-2xl font-bold">Fidele</h1>
            <button
                type="button"
                onClick={checkCsrf}
                className="mt-4 w-full rounded-lg bg-blue-600 py-3 text-white"
            >
                CSRF 확인
            </button>
            <p className="mt-4 break-all text-sm text-gray-600">{result}</p>
        </main>
    )
}

export default App