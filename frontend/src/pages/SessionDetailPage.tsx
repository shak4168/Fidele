import { QRCodeSVG } from 'qrcode.react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { hasRole, useAuth } from '../auth/auth'
import { api } from '../api/client'
import { errorMessage, type AttendanceRow, type Session } from '../api/attendance'
import PageLayout from '../components/PageLayout'
import Avatar from '../components/Avatar'

export default function SessionDetailPage() {
    const { id } = useParams()
    const base = `/api/attendance/sessions/${id}`
    const [session, setSession] = useState<Session | null>(null)
    const [rows, setRows] = useState<AttendanceRow[]>([])
    const [error, setError] = useState('')
    const navigate = useNavigate()
    const { state } = useAuth()
    const canDelete = state.status === 'authenticated' && hasRole(state.me, 'PRESIDENT')


    const load = useCallback(
        () =>
            Promise.all([api<Session>(base), api<AttendanceRow[]>(`${base}/roster`)])
                .then(([nextSession, nextRows]) => {
                    setSession(nextSession)
                    setRows(nextRows)
                })
                .catch((e) => setError(errorMessage(e))),
        [base],
    )

    const isOpen = session !== null && session.closedAt === null

    useEffect(() => {
        void load()
    }, [load])

    // 진행 중이면 5초마다 명단 갱신
    useEffect(() => {
        if (!isOpen) return
        const timer = setInterval(load, 5000)
        return () => clearInterval(timer)
    }, [isOpen, load])

    async function run(action: () => Promise<unknown>) {
        setError('')
        try {
            await action()
        } catch (e) {
            setError(errorMessage(e))
        }
        await load()
    }

    function close() {
        if (!window.confirm('세션을 마감할까요?')) return
        void run(() => api(`${base}/close`, { method: 'PATCH' }))
    }

    function check(row: AttendanceRow) {
        void run(() => api(`${base}/manual-check`, { method: 'POST', json: { memberId: row.memberId } }))
    }

    function cancel(row: AttendanceRow) {
        if (!window.confirm(`${row.name}님의 출석을 취소할까요?`)) return
        void run(() => api(`${base}/members/${row.memberId}`, { method: 'DELETE' }))
    }

    async function remove(title: string) {
        const typed = window.prompt(`세션과 출석 기록이 삭제됩니다.\n진행하려면 "${title}"을 입력하세요.`)
        if (typed === null) return
        if (typed.trim() !== title.trim()) {
            setError('제목이 달라 삭제하지 않았습니다.')
            return
        }
        setError('')
        try {
            await api(base, { method: 'DELETE' })
            navigate('/sessions', { replace: true })
        } catch (e) {
            setError(errorMessage(e))
        }
    }

    const presentCount = rows.filter((r) => r.present).length

    return (
        <PageLayout title={session?.title ?? '출석 세션'} backTo="/sessions">
            {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                </p>
            )}

            {session && isOpen && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
                    <QRCodeSVG value={session.qrCode} marginSize={2} className="mx-auto h-auto w-full max-w-64" size={256} />
                    <p className="mt-2 text-sm text-slate-500">{session.meetingDate}</p>
                    <button type="button" onClick={close} className="mt-4 w-full rounded-lg border border-red-300 py-2 text-red-600">
                        세션 마감
                    </button>
                </section>
            )}

            <h2 className="font-semibold text-slate-900">
                참석 {presentCount} / {rows.length}
            </h2>
            <ul className="space-y-2">
                {rows.map((row) => (
                    <li key={row.memberId} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
                        <Avatar name={row.name} active={row.present} />
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-slate-900">
                                {row.name}
                                {row.baptismalName && <span className="ml-1.5 text-sm font-normal text-slate-500">{row.baptismalName}</span>}
                            </p>
                            <p className={`text-xs ${row.present ? 'text-emerald-600' : 'text-slate-400'}`}>
                                {row.present ? `참석 · ${row.method === 'QR' ? 'QR' : '수동'}` : '불참'}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => (row.present ? cancel(row) : check(row))}
                            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${row.present ? 'bg-slate-100 text-slate-600' : 'bg-indigo-700 text-white'}`}
                        >
                            {row.present ? '취소' : '출석'}
                        </button>
                    </li>
                ))}
            </ul>
            {canDelete && session && !isOpen && (
                <button
                    type="button"
                    onClick={() => remove(session.title)}
                    className="w-full rounded-lg border border-red-300 bg-white py-2 text-red-600"
                >
                    세션 삭제
                </button>
            )}
        </PageLayout>
    )
}