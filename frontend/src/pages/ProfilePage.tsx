import { useEffect, useState, type SubmitEvent } from 'react'
import { api } from '../api/client'
import { errorMessage } from '../api/attendance'
import type { MemberDetail } from '../api/members'
import PageLayout from '../components/PageLayout'
import { Link } from 'react-router'

const inputClass = 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900'
const labelClass = 'block text-sm font-medium text-slate-700'

// 서버 값(null 포함)을 입력칸 값(문자열)으로 바꾼다.
function toForm(m: MemberDetail) {
    return {
        baptismalName: m.baptismalName ?? '',
        birthDate: m.birthDate ?? '',
        phone: m.phone ?? '',
        district: m.district ?? '',
        feastMonth: m.feastMonth ? String(m.feastMonth) : '',
        feastDay: m.feastDay ? String(m.feastDay) : '',
        confirmed: m.confirmed === null ? '' : m.confirmed ? 'yes' : 'no',
    }
}

type Form = ReturnType<typeof toForm>

export default function ProfilePage() {
    const [form, setForm] = useState<Form | null>(null)
    const [error, setError] = useState('')
    const [saved, setSaved] = useState(false)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        api<MemberDetail>('/api/me/profile')
            .then((m) => setForm(toForm(m)))
            .catch((e) => setError(errorMessage(e)))
    }, [])

    function change(patch: Partial<Form>) {
        setSaved(false)
        setForm((prev) => prev && { ...prev, ...patch })
    }

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        if (!form) return
        setError('')
        setSaved(false)
        if (form.phone && !/^[0-9]{9,11}$/.test(form.phone)) return setError('연락처는 숫자 9~11자리입니다.')
        if (!form.feastMonth !== !form.feastDay) return setError('축일은 월과 일을 함께 선택해 주세요.')

        setSaving(true)
        try {
            // 서버가 전체를 덮어쓰므로 모든 항목을 보낸다. 빈 칸은 null.
            await api('/api/me', {
                method: 'PATCH',
                json: {
                    baptismalName: form.baptismalName.trim() || null,
                    birthDate: form.birthDate || null,
                    phone: form.phone || null,
                    district: form.district.trim() || null,
                    feastMonth: form.feastMonth ? Number(form.feastMonth) : null,
                    feastDay: form.feastDay ? Number(form.feastDay) : null,
                    confirmed: form.confirmed === '' ? null : form.confirmed === 'yes',
                },
            })
            setSaved(true)
        } catch (err) {
            setError(errorMessage(err))
        } finally {
            setSaving(false)
        }
    }

    // 윤년(2000) 기준이라 2월 29일도 고를 수 있다.
    const days = form?.feastMonth ? new Date(2000, Number(form.feastMonth), 0).getDate() : 31

    return (
        <PageLayout title="내 정보">
            {!form && !error && <p className="text-center text-slate-500">불러오는 중…</p>}

            {form && (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <label className={labelClass}>
                        세례명
                        <input className={inputClass} value={form.baptismalName} maxLength={50}
                               onChange={(e) => change({ baptismalName: e.target.value })} />
                    </label>
                    <label className={labelClass}>
                        생년월일
                        <input className={inputClass} type="date" value={form.birthDate}
                               onChange={(e) => change({ birthDate: e.target.value })} />
                    </label>
                    <label className={labelClass}>
                        연락처
                        <input className={inputClass} type="tel" inputMode="numeric" value={form.phone} maxLength={13}
                               onChange={(e) => change({ phone: e.target.value.replace(/\D/g, '') })} />
                    </label>
                    <label className={labelClass}>
                        구역
                        <input className={inputClass} value={form.district} maxLength={50}
                               onChange={(e) => change({ district: e.target.value })} />
                    </label>
                    <div>
                        <span className={labelClass}>축일</span>
                        <div className="grid grid-cols-2 gap-2">
                            <select aria-label="축일 월" className={inputClass} value={form.feastMonth}
                                    onChange={(e) => change({ feastMonth: e.target.value, feastDay: '' })}>
                                <option value="">월</option>
                                {Array.from({ length: 12 }, (_, i) => (
                                    <option key={i + 1} value={i + 1}>{i + 1}월</option>
                                ))}
                            </select>
                            <select aria-label="축일 일" className={inputClass} value={form.feastDay}
                                    onChange={(e) => change({ feastDay: e.target.value })}>
                                <option value="">일</option>
                                {Array.from({ length: days }, (_, i) => (
                                    <option key={i + 1} value={i + 1}>{i + 1}일</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <label className={labelClass}>
                        견진성사
                        <select className={inputClass} value={form.confirmed}
                                onChange={(e) => change({ confirmed: e.target.value })}>
                            <option value="">선택 안 함</option>
                            <option value="yes">받았음</option>
                            <option value="no">받지 않았음</option>
                        </select>
                    </label>
                    <button type="submit" disabled={saving}
                            className="w-full rounded-xl bg-indigo-700 py-3.5 font-semibold text-white disabled:opacity-60">
                        {saving ? '저장 중…' : '저장'}
                    </button>
                </form>
            )}

            {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
            )}
            {saved && (
                <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">저장했습니다.</p>
            )}
            <Link to="/me/password" className="block text-center text-sm text-slate-500 underline underline-offset-4">
                비밀번호 변경
            </Link>
        </PageLayout>
    )
}