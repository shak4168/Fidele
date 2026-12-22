import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api/client'
import { errorMessage } from '../api/attendance'
import { roleLabel, statusLabel, type MemberSummary } from '../api/members'
import PageLayout from '../components/PageLayout'

export default function MemberListPage() {
    const [members, setMembers] = useState<MemberSummary[] | null>(null)
    const [error, setError] = useState('')

    useEffect(() => {
        api<MemberSummary[]>('/api/members')
            .then(setMembers)
            .catch((e) => setError(errorMessage(e)))
    }, [])

    return (
        <PageLayout title="회원 목록">
            {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                </p>
            )}
            {!members && !error && <p className="text-center text-slate-500">불러오는 중…</p>}
            {members && <p className="text-sm text-slate-500">총 {members.length}명</p>}
            <ul className="space-y-2">
                {members?.map((m) => (
                    <li key={m.id}>
                        <Link to={`/members/${m.id}`} className="block rounded-xl border border-slate-200 bg-white px-4 py-3 active:bg-indigo-50">
                            <p className="text-slate-900">
                                {m.name}
                                {m.baptismalName && <span className="ml-1.5 text-sm text-slate-500">{m.baptismalName}</span>}
                            </p>
                            <p className="text-xs text-slate-500">
                                {roleLabel[m.role]} · {statusLabel[m.status]}
                                {m.district && ` · ${m.district}`}
                            </p>
                        </Link>
                    </li>
                ))}
            </ul>
        </PageLayout>
    )
}