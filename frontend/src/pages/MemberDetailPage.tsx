import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { api } from '../api/client'
import { errorMessage } from '../api/attendance'
import { roleLabel, statusLabel, type MemberDetail, type MemberStatus } from '../api/members'
import { hasRole, outranks, type Me, type Role } from '../auth/auth'
import PageLayout from '../components/PageLayout'

type ActionRowProps = {
    title: string
    description: string
    disabled: boolean
    onClick: () => void
}

function ActionRow({ title, description, disabled, onClick }: ActionRowProps) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-indigo-50 disabled:opacity-50"
        >
      <span className="flex-1">
        <span className="block font-semibold text-slate-900">{title}</span>
        <span className="block text-xs text-slate-500">{description}</span>
      </span>
            <span aria-hidden="true" className="text-xl text-slate-300">›</span>
        </button>
    )
}

export default function MemberDetailPage({ me }: { me: Me }) {
    const { id } = useParams()
    const base = `/api/members/${id}`
    const [member, setMember] = useState<MemberDetail | null>(null)
    const [tempPassword, setTempPassword] = useState('')
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const load = useCallback(
        () =>
            api<MemberDetail>(base)
                .then(setMember)
                .catch((e) => setError(errorMessage(e))),
        [base],
    )

    useEffect(() => {
        void load()
    }, [load])

    async function run(action: () => Promise<unknown>) {
        setError('')
        setBusy(true) // 연속 클릭으로 요청이 두 번 나가지 않게
        try {
            await action()
            await load()
        } catch (e) {
            setError(errorMessage(e))
        } finally {
            setBusy(false)
        }
    }

    function changeStatus(status: MemberStatus) {
        void run(() => api(`${base}/status`, { method: 'PATCH', json: { status } }))
    }

    function withdraw(name: string) {
        const typed = window.prompt(`탈퇴하면 개인정보가 지워지고 되돌릴 수 없습니다.\n진행하려면 "${name}"을 입력하세요.`)
        if (typed === null) return
        if (typed !== name) {
            setError('이름이 달라 탈퇴 처리하지 않았습니다.')
            return
        }
        changeStatus('WITHDRAWN')
    }

    function changeRole(role: Role) {
        const notice = role === 'PRESIDENT' ? '\n기존 회장은 일반 회원이 됩니다.' : ''
        if (!window.confirm(`${member?.name}님을 '${roleLabel[role]}'(으)로 바꿀까요?${notice}`)) return
        void run(() => api(`${base}/role`, { method: 'PATCH', json: { role } }))
    }

    function resetPassword() {
        if (!window.confirm(`${member?.name}님의 비밀번호를 초기화할까요?`)) return
        void run(async () => {
            const res = await api<{ temporaryPassword: string }>(`${base}/reset-password`, { method: 'POST' })
            setTempPassword(res.temporaryPassword)
        })
    }

    async function transferPresident(name: string) {
        const typed = window.prompt(
            `회장을 넘기면 내 역할은 일반 회원이 되고 로그아웃됩니다.\n진행하려면 "${name}"을 입력하세요.`,
        )
        if (typed === null) return
        if (typed !== name) {
            setError('이름이 달라 회장을 넘기지 않았습니다.')
            return
        }
        setError('')
        setBusy(true)
        try {
            await api(`${base}/transfer-president`, { method: 'POST' })
            window.location.assign('/') // 서버에서 로그아웃됐으므로 처음부터 다시 불러온다
        } catch (e) {
            setError(errorMessage(e))
            setBusy(false)
        }
    }

    // 나보다 낮은 역할이고 탈퇴하지 않은 회원만 관리한다. 실제 차단은 서버가 한다.
    const manageable = member !== null && member.status !== 'WITHDRAWN' && outranks(me.role, member.role)
    const assignable = (['MEMBER', 'OFFICER', 'PRESIDENT'] as const).filter((r) => outranks(me.role, r))

    const info: [string, string | null][] = member
        ? [
            ['세례명', member.baptismalName],
            ['아이디', member.loginId],
            ['역할', roleLabel[member.role]],
            ['상태', statusLabel[member.status]],
            ['직책', member.positionTitle],
            ['생년월일', member.birthDate],
            ['연락처', member.phone],
            ['구역', member.district],
            ['축일', member.feastMonth && member.feastDay ? `${member.feastMonth}월 ${member.feastDay}일` : null],
            ['견진', member.confirmed === null ? null : member.confirmed ? '받음' : '안 받음'],
            ['가입일', member.joinedAt],
        ]
        : []

    return (
        <PageLayout title={member?.name ?? '회원 정보'} backTo="/members">
            {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                </p>
            )}

            {tempPassword && (
                <div role="status" className="rounded-2xl bg-amber-50 p-4 text-amber-900">
                    <p className="text-sm">임시 비밀번호 (이 화면을 벗어나면 다시 볼 수 없습니다)</p>
                    <p className="mt-1 select-all font-mono text-2xl">{tempPassword}</p>
                </div>
            )}

            {member && (
                <dl className="divide-y divide-slate-100 rounded-2xl bg-white shadow-sm px-4">
                    {info.map(([label, value]) => (
                        <div key={label} className="flex justify-between py-2 text-sm">
                            <dt className="text-slate-500">{label}</dt>
                            <dd className="text-slate-900">{value || '-'}</dd>
                        </div>
                    ))}
                </dl>
            )}

            {manageable && hasRole(me, 'PRESIDENT') && (
                <section className="space-y-2">
                    <h2 className="px-1 text-sm font-semibold text-slate-500">역할</h2>
                    <div className="flex gap-1 rounded-2xl bg-white p-1.5 shadow-sm">
                        {assignable.map((r) => (
                            <button
                                key={r}
                                type="button"
                                disabled={busy}
                                aria-pressed={r === member.role}
                                onClick={() => r !== member.role && changeRole(r)}
                                className={`flex-1 rounded-xl py-2.5 text-sm font-semibold ${
                                    r === member.role ? 'bg-indigo-700 text-white' : 'text-slate-500 active:bg-indigo-50'
                                }`}
                            >
                                {roleLabel[r]}
                            </button>
                        ))}
                    </div>
                </section>
            )}

            {manageable && (
                <section className="space-y-2">
                    <h2 className="px-1 text-sm font-semibold text-slate-500">회원 관리</h2>
                    <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-sm">
                        <ActionRow
                            title={member.status === 'ACTIVE' ? '휴면으로 전환' : '활동으로 복귀'}
                            description={member.status === 'ACTIVE' ? '당분간 활동하지 않는 회원' : '다시 활동하는 회원'}
                            disabled={busy}
                            onClick={() => changeStatus(member.status === 'ACTIVE' ? 'DORMANT' : 'ACTIVE')}
                        />
                        {hasRole(me, 'PRESIDENT') && (
                            <ActionRow title="비밀번호 초기화" description="임시 비밀번호를 만듭니다" disabled={busy} onClick={resetPassword} />
                        )}
                        {me.role === 'PRESIDENT' && member.status === 'ACTIVE' && (
                            <ActionRow
                                title="회장 넘기기"
                                description="내 역할은 일반 회원이 됩니다"
                                disabled={busy}
                                onClick={() => transferPresident(member.name)}
                            />
                        )}
                    </div>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => withdraw(member.name)}
                        className="block w-full py-3 text-center text-sm text-red-600 underline underline-offset-4 disabled:opacity-50"
                    >
                        탈퇴 처리
                    </button>
                </section>
            )}
        </PageLayout>
    )
}