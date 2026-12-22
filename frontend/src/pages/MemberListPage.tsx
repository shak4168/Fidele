import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api/client'
import { errorMessage } from '../api/attendance'
import { roleLabel, statusLabel, type MemberSummary } from '../api/members'
import PageLayout from '../components/PageLayout'
import Avatar from '../components/Avatar'

export default function MemberListPage() {
    const [members, setMembers] = useState<MemberSummary[] | null>(null)
    const [error, setError] = useState('')
    const [query, setQuery] = useState('')

    useEffect(() => {
        api<MemberSummary[]>('/api/members')
            .then(setMembers)
            .catch((e) => setError(errorMessage(e)))
    }, [])

    // 이름이나 세례명에 검색어가 들어 있는 회원만. 이미 받은 목록에서 거른다.
    const keyword = query.trim()
    const filtered = members?.filter(
        (m) => m.name.includes(keyword) || (m.baptismalName ?? '').includes(keyword),
    )

    return (
        <PageLayout title="회원 목록">
            {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                </p>
            )}
            {!members && !error && <p className="text-center text-slate-500">불러오는 중…</p>}
            {members && (
                <>
                    <input
                        type="search"
                        aria-label="회원 검색"
                        placeholder="이름 또는 세례명 검색"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900"
                    />
                    <p className="text-sm text-slate-500">
                        {keyword ? `${filtered?.length}명 / 총 ${members.length}명` : `총 ${members.length}명`}
                    </p>
                    {filtered?.length === 0 && <p className="text-center text-slate-500">검색 결과가 없습니다.</p>}
                </>
            )}
            <ul className="space-y-2">
                {filtered?.map((m) => (
                    <li key={m.id}>
                        <Link
                            to={`/members/${m.id}`}
                            className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm active:bg-indigo-50"
                        >
                            <Avatar name={m.name} active={m.status === 'ACTIVE'} />
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium text-slate-900">
                                    {m.name}
                                    {m.baptismalName && <span className="ml-1.5 text-sm font-normal text-slate-500">{m.baptismalName}</span>}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                    {statusLabel[m.status]}
                                    {m.district && ` · ${m.district}`}
                                </p>
                            </div>
                            {m.role !== 'MEMBER' && (
                                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
      {roleLabel[m.role]}
    </span>
                            )}
                            <span aria-hidden="true" className="text-slate-300">›</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </PageLayout>
    )
}