import { useState } from 'react'
import { Link } from 'react-router'
import { hasRole, useAuth, type Me, type Role } from '../auth/auth'

const menus: { title: string; description: string; role: Role; to?: string }[] = [
    { title: 'QR 출석', description: 'QR을 찍어 출석합니다', role: 'MEMBER', to: '/check-in' },
    { title: '내 정보', description: '세례명, 연락처 등을 수정합니다', role: 'MEMBER' },
    { title: '출석 관리', description: '세션 개설, 마감, 명단 확인', role: 'OFFICER', to: '/sessions' },
    { title: '회원 목록', description: '회원 조회와 관리', role: 'OFFICER' },
    { title: '초대 링크', description: '가입 링크를 만듭니다', role: 'PRESIDENT', to: '/invite' },
    { title: '역할 변경', description: '임원을 임명합니다', role: 'PRESIDENT' },
]

const roleLabel: Record<Role, string> = {
    MEMBER: '일반 회원',
    OFFICER: '임원',
    PRESIDENT: '회장',
    ADMIN: '운영자',
}

export default function HomePage({ me }: { me: Me }) {
    const { logout } = useAuth()
    const [error, setError] = useState('')

    async function handleLogout() {
        try {
            await logout()
        } catch {
            setError('로그아웃하지 못했습니다. 잠시 후 다시 시도해 주세요.')
        }
    }

    return (
        <div className="min-h-dvh bg-slate-50">
            <header className="bg-indigo-950 px-5 py-5 text-white">
                <div className="mx-auto flex max-w-md items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold">Fidele</h1>
                        <p className="text-sm text-indigo-200">
                            {me.loginId} · {roleLabel[me.role]}
                        </p>
                    </div>
                    <button type="button" onClick={handleLogout} className="rounded-lg bg-white/10 px-3 py-2 text-sm">
                        로그아웃
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-md p-5">
                {error && (
                    <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </p>
                )}
                <ul className="grid grid-cols-2 gap-3">
                    {menus
                        .filter((menu) => hasRole(me, menu.role))
                        .map((menu) => {
                            const card = (
                                <>
                                    <h2 className="font-semibold text-slate-900">{menu.title}</h2>
                                    <p className="mt-1 text-sm text-slate-500">{menu.description}</p>
                                    {!menu.to && <p className="mt-3 text-xs text-indigo-600">준비 중</p>}
                                </>
                            )
                            const cardClass = 'block h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm'
                            return (
                                <li key={menu.title}>
                                    {menu.to ? (
                                        <Link to={menu.to} className={`${cardClass} active:bg-indigo-50`}>
                                            {card}
                                        </Link>
                                    ) : (
                                        <div className={cardClass}>{card}</div>
                                    )}
                                </li>
                            )
                        })}
                </ul>
            </main>
        </div>
    )
}