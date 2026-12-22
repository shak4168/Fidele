import { useState, type SubmitEvent } from 'react'
import { api, ApiError } from '../api/client'

type LoginPageProps = {
    onSuccess: () => void
}

const inputClass =
    'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 ' +
    'outline-none placeholder:text-slate-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100'

export default function LoginPage({ onSuccess }: LoginPageProps) {
    const [loginId, setLoginId] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault() // 폼 기본 동작(페이지 새로고침) 막기
        setError('')
        setLoading(true)
        try {
            await api('/api/login', { method: 'POST', form: { loginId, password } })
            onSuccess()
        } catch (err) {
            setError(err instanceof ApiError ? err.message : '서버에 연결할 수 없습니다.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="flex min-h-dvh items-center justify-center bg-linear-to-b from-indigo-950 to-indigo-800 p-5">
            <div className="w-full max-w-sm">
                <header className="mb-8 text-center text-white">
                    <h1>
                        <img src="/logo.svg" alt="Fidele" className="mx-auto h-24" />
                    </h1>
                    <p className="mt-3 text-sm text-indigo-200">초지동 성당 청년회</p>
                </header>

                <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl bg-white p-6 shadow-2xl">
                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-slate-700">아이디</span>
                        <input
                            className={inputClass}
                            value={loginId}
                            onChange={(e) => setLoginId(e.target.value)}
                            placeholder="아이디를 입력하세요"
                            autoComplete="username"
                            autoCapitalize="none"
                            spellCheck={false}
                            required
                        />
                    </label>

                    <div>
                        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                            비밀번호
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                className={`${inputClass} pr-16`}
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="비밀번호를 입력하세요"
                                autoComplete="current-password"
                                autoCapitalize="none"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 px-4 text-sm text-slate-500"
                            >
                                {showPassword ? '숨김' : '보기'}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-indigo-700 py-3.5 font-semibold text-white hover:bg-indigo-800 active:bg-indigo-900 disabled:opacity-60"
                    >
                        {loading ? '로그인 중…' : '로그인'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-indigo-200">
                    가입은 초대 링크로만 할 수 있습니다.
                </p>
            </div>
        </main>
    )
}