import { useState } from 'react'
import { Link } from 'react-router'
import { roleLabel } from '../api/members'
import { hasRole, useAuth, type Me, type Role } from '../auth/auth'
import InstallButton from '../components/InstallButton'

// 아이콘은 선 그림의 경로(d)만 적는다. 라이브러리를 설치하지 않는다.
const icons = {
    qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 20h1',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1.5-3.500 4.500-5 8-5s6.500 1.500 8 5',
    check: 'M8 4h8v3H8zM8 5H5v15h14V5h-3M9 13l2 2 4-4',
    users: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c1-3.500 3.500-5 6.500-5s5.500 1.500 6.500 5M16 4.500a3.500 3.500 0 0 1 0 6.500M18 15c2 .700 3.200 2.300 3.800 5',
    link: 'M10 14a4 4 0 0 0 6 .400l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-6-.400l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500',
}

function Icon({ name, className }: { name: keyof typeof icons; className: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
             strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
            <path d={icons[name]} />
        </svg>
    )
}

const menus: { title: string; description: string; role: Role; to: string; icon: keyof typeof icons }[] = [
    { title: '내 정보', description: '세례명, 연락처 수정', role: 'MEMBER', to: '/me', icon: 'user' },
    { title: '출석 관리', description: '세션 개설과 명단 확인', role: 'OFFICER', to: '/sessions', icon: 'check' },
    { title: '회원 목록', description: '회원 조회와 관리', role: 'OFFICER', to: '/members', icon: 'users' },
    { title: '초대 링크', description: '가입 링크 만들기', role: 'PRESIDENT', to: '/invite', icon: 'link' },
]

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
        <div className="min-h-dvh bg-stone-50">
            <header className="rounded-b-[2rem] bg-linear-to-br from-indigo-950 to-indigo-800 px-5 pb-20 pt-6 text-white">
                <div className="mx-auto max-w-md">
                    <div className="flex items-center justify-between">
                        <img src="/logo.svg" alt="Fidele" className="h-12" />
                        <button type="button" onClick={handleLogout} className="text-sm text-indigo-200">
                            로그아웃
                        </button>
                    </div>
                    <h1 className="mt-6 text-2xl font-bold">{me.loginId}님, 반갑습니다</h1>
                    <span className="mt-2 inline-block rounded-full bg-white/10 px-3 py-1 text-xs text-indigo-100">
            {roleLabel[me.role]}
          </span>
                </div>
            </header>

            <main className="mx-auto -mt-12 max-w-md space-y-4 px-5 pb-8">
                {error && (
                    <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                {/* 가장 자주 쓰는 기능은 크게 */}
                <Link to="/check-in"
                      className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-lg shadow-indigo-950/10 active:scale-[0.98]">
          <span className="rounded-2xl bg-amber-400 p-4 text-indigo-950">
            <Icon name="qr" className="size-8" />
          </span>
                    <span className="flex-1">
            <span className="block text-lg font-bold text-slate-900">QR 출석</span>
            <span className="block text-sm text-slate-500">QR을 찍어 출석합니다</span>
          </span>
                    <span className="text-2xl text-slate-300">›</span>
                </Link>

                <ul className="divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white shadow-sm">
                    {menus
                        .filter((menu) => hasRole(me, menu.role))
                        .map((menu) => (
                            <li key={menu.title}>
                                <Link to={menu.to} className="flex items-center gap-4 px-5 py-4 active:bg-indigo-50">
                  <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-800">
                    <Icon name={menu.icon} className="size-6" />
                  </span>
                                    <span className="flex-1">
                    <span className="block font-semibold text-slate-900">{menu.title}</span>
                    <span className="block text-sm text-slate-500">{menu.description}</span>
                  </span>
                                    <span className="text-xl text-slate-300">›</span>
                                </Link>
                            </li>
                        ))}
                </ul>

                <InstallButton />
            </main>
        </div>
    )
}