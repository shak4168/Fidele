import { useState, type SubmitEvent } from 'react'
import { api, ApiError } from '../api/client'
import { errorMessage } from '../api/attendance'
import PageLayout from '../components/PageLayout'

const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900'

export default function ChangePasswordPage() {
    const [current, setCurrent] = useState('')
    const [next, setNext] = useState('')
    const [confirm, setConfirm] = useState('')
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        setError('')
        if (next !== confirm) return setError('새 비밀번호가 서로 다릅니다.')
        if (next === current) return setError('지금과 다른 비밀번호를 입력해 주세요.')
        if (new TextEncoder().encode(next).length > 72) return setError('비밀번호가 너무 깁니다.')

        setSaving(true)
        try {
            await api('/api/me/password', { method: 'PATCH', json: { currentPassword: current, newPassword: next } })
            window.alert('비밀번호를 바꿨습니다. 새 비밀번호로 다시 로그인해 주세요.')
            window.location.assign('/') // 서버에서 로그아웃됐으므로 처음부터 다시 불러온다
        } catch (err) {
            // 화면에서 나머지는 걸렀으므로, 잘못된 요청은 현재 비밀번호가 틀린 경우다.
            const wrong = err instanceof ApiError && err.code === 'INVALID_REQUEST'
            setError(wrong ? '현재 비밀번호가 올바르지 않습니다.' : errorMessage(err))
            setSaving(false)
        }
    }

    return (
        <PageLayout title="비밀번호 변경" backTo="/me">
            <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                <input type="password" className={inputClass} aria-label="현재 비밀번호" placeholder="현재 비밀번호"
                       autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
                <input type="password" className={inputClass} aria-label="새 비밀번호" placeholder="새 비밀번호 (8자 이상)"
                       autoComplete="new-password" minLength={8} maxLength={72} value={next}
                       onChange={(e) => setNext(e.target.value)} required />
                <input type="password" className={inputClass} aria-label="새 비밀번호 확인" placeholder="새 비밀번호 확인"
                       autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
                {error && (
                    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
                )}
                <button type="submit" disabled={saving}
                        className="w-full rounded-xl bg-indigo-700 py-3 font-semibold text-white disabled:opacity-60">
                    {saving ? '변경 중…' : '비밀번호 변경'}
                </button>
            </form>
        </PageLayout>
    )
}