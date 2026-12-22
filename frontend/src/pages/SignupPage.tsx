import { useEffect, useState, type ReactNode, type SubmitEvent } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api/client'
import { errorMessage } from '../api/attendance'
import type { SignupRequest } from '../api/signup'

const inputClass =
    'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 ' +
    'outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100'

const initialForm = {
    name: '',
    loginId: '',
    password: '',
    passwordConfirm: '',
    baptismalName: '',
    birthDate: '',
    phone: '',
    district: '',
    feastMonth: '',
    feastDay: '',
    confirmed: '',
    privacyAgreed: false,
    religionAgreed: false,
}

type LinkState = 'checking' | 'valid' | 'invalid'

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
            {children}
        </label>
    )
}

function Screen({ children }: { children: ReactNode }) {
    return (
        <main className="min-h-dvh bg-indigo-950 p-5">
            <div className="mx-auto max-w-sm">
                <h1 className="mb-5 text-center text-2xl font-bold text-white">Fidele 가입</h1>
                <div className="rounded-3xl bg-white p-6">{children}</div>
            </div>
        </main>
    )
}

export default function SignupPage() {
    const { token = '' } = useParams()
    const path = `/api/signup/${encodeURIComponent(token)}`
    const [linkState, setLinkState] = useState<LinkState>('checking')
    const [linkError, setLinkError] = useState('')
    const [form, setForm] = useState(initialForm)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const [done, setDone] = useState(false)
    // 생년월일은 과거만 가능하다(@Past). 처음 한 번만 계산한다.
    const [yesterday] = useState(() => new Date(Date.now() - 86_400_000).toLocaleDateString('sv-SE'))

    useEffect(() => {
        api(path)
            .then(() => setLinkState('valid'))
            .catch((e) => {
                setLinkError(errorMessage(e))
                setLinkState('invalid')
            })
    }, [path])

    // keyof: form에 있는 이름만 받는다. 오타는 컴파일 에러가 된다.
    function set<K extends keyof typeof initialForm>(key: K, value: (typeof initialForm)[K]) {
        setForm((prev) => ({ ...prev, [key]: value }))
    }

    // 윤년(2000)을 기준으로 해서 2월 29일 축일도 고를 수 있게 한다.
    const daysInMonth = form.feastMonth ? new Date(2000, Number(form.feastMonth), 0).getDate() : 31

    // 종교를 알 수 있는 항목을 적었으면 별도 동의를 받는다.
    const hasReligionInfo = Boolean(form.baptismalName.trim() || form.feastMonth || form.confirmed)

    function validate() {
        if (!form.name.trim()) return '이름을 입력해 주세요.'
        if (form.password !== form.passwordConfirm) return '비밀번호가 서로 다릅니다.'
        if (new TextEncoder().encode(form.password).length > 72) return '비밀번호가 너무 깁니다.'
        if (form.phone && !/^[0-9]{9,11}$/.test(form.phone)) return '연락처는 숫자 9~11자리입니다.'
        if (!form.feastMonth !== !form.feastDay) return '축일은 월과 일을 함께 선택해 주세요.'
        if (hasReligionInfo && !form.religionAgreed) return '종교 관련 정보 수집에 동의하거나, 해당 항목을 비워 주세요.'
        return ''
    }

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        const invalid = validate()
        setError(invalid)
        if (invalid) return

        const body: SignupRequest = {
            name: form.name.trim(),
            loginId: form.loginId,
            password: form.password,
            baptismalName: form.baptismalName.trim() || null,
            birthDate: form.birthDate || null,
            phone: form.phone || null,
            district: form.district.trim() || null,
            feastMonth: form.feastMonth ? Number(form.feastMonth) : null,
            feastDay: form.feastDay ? Number(form.feastDay) : null,
            confirmed: form.confirmed === '' ? null : form.confirmed === 'yes',
            privacyAgreed: form.privacyAgreed,
        }

        setSaving(true)
        try {
            await api(path, { method: 'POST', json: body })
            setDone(true)
        } catch (err) {
            setError(errorMessage(err))
        } finally {
            setSaving(false)
        }
    }

    if (linkState === 'checking') {
        return <Screen>링크를 확인하는 중…</Screen>
    }

    if (linkState === 'invalid') {
        return (
            <Screen>
                <p className="font-semibold text-slate-900">{linkError}</p>
                <p className="mt-2 text-sm text-slate-500">회장에게 새 링크를 요청해 주세요.</p>
            </Screen>
        )
    }

    if (done) {
        return (
            <Screen>
                <p className="text-center font-semibold text-emerald-700">가입이 완료됐습니다.</p>
                <Link to="/" className="mt-4 block rounded-xl bg-indigo-700 py-3 text-center font-semibold text-white">
                    로그인하러 가기
                </Link>
            </Screen>
        )
    }

    return (
        <Screen>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Field label="이름 *">
                    <input className={inputClass} value={form.name} onChange={(e) => set('name', e.target.value)}
                           maxLength={50} autoComplete="name" required />
                </Field>
                <Field label="아이디 * (영문 소문자, 숫자, _ 4~20자)">
                    <input className={inputClass} value={form.loginId}
                           onChange={(e) => set('loginId', e.target.value.toLowerCase())}
                           pattern="[a-z0-9_]{4,20}" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
                </Field>
                <Field label="비밀번호 * (8자 이상)">
                    <input className={inputClass} type="password" value={form.password}
                           onChange={(e) => set('password', e.target.value)}
                           minLength={8} maxLength={72} autoComplete="new-password" required />
                </Field>
                <Field label="비밀번호 확인 *">
                    <input className={inputClass} type="password" value={form.passwordConfirm}
                           onChange={(e) => set('passwordConfirm', e.target.value)} autoComplete="new-password" required />
                </Field>

                <p className="border-t border-slate-200 pt-4 text-sm font-semibold text-slate-900">선택 항목</p>

                <Field label="세례명">
                    <input className={inputClass} value={form.baptismalName}
                           onChange={(e) => set('baptismalName', e.target.value)} maxLength={50} />
                </Field>
                <Field label="생년월일">
                    <input className={inputClass} type="date" max={yesterday} value={form.birthDate}
                           onChange={(e) => set('birthDate', e.target.value)} />
                </Field>
                <Field label="연락처">
                    <input className={inputClass} type="tel" inputMode="numeric" value={form.phone}
                           onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))}
                           maxLength={13} placeholder="01012345678" autoComplete="tel-national" />
                </Field>
                <Field label="구역">
                    <input className={inputClass} value={form.district}
                           onChange={(e) => set('district', e.target.value)} maxLength={50} />
                </Field>

                <div>
                    <span className="mb-1.5 block text-sm font-medium text-slate-700">축일</span>
                    <div className="grid grid-cols-2 gap-2">
                        <select aria-label="축일 월" className={inputClass} value={form.feastMonth}
                                onChange={(e) => setForm((prev) => ({ ...prev, feastMonth: e.target.value, feastDay: '' }))}>
                            <option value="">월</option>
                            {Array.from({ length: 12 }, (_, i) => (
                                <option key={i + 1} value={i + 1}>{i + 1}월</option>
                            ))}
                        </select>
                        <select aria-label="축일 일" className={inputClass} value={form.feastDay}
                                onChange={(e) => set('feastDay', e.target.value)}>
                            <option value="">일</option>
                            {Array.from({ length: daysInMonth }, (_, i) => (
                                <option key={i + 1} value={i + 1}>{i + 1}일</option>
                            ))}
                        </select>
                    </div>
                </div>

                <Field label="견진성사">
                    <select className={inputClass} value={form.confirmed} onChange={(e) => set('confirmed', e.target.value)}>
                        <option value="">선택 안 함</option>
                        <option value="yes">받았음</option>
                        <option value="no">받지 않았음</option>
                    </select>
                </Field>

                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                    <p className="font-semibold text-red-600">[임시 문구 - 확정 전]</p>
                    <p>수집 항목: 이름, 아이디, 비밀번호, 세례명, 생년월일, 연락처, 구역, 축일, 견진 여부, 출석 기록</p>
                    <p>이용 목적: 청년회 회원 관리와 출석 확인</p>
                    <p>보관 기간: 탈퇴 시까지</p>
                    <p>동의를 거부할 수 있으며, 거부하면 가입할 수 없습니다.</p>
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" className="size-5" checked={form.privacyAgreed}
                           onChange={(e) => set('privacyAgreed', e.target.checked)} required />
                    개인정보 수집·이용에 동의합니다. *
                </label>

                {hasReligionInfo && (
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input type="checkbox" className="size-5 shrink-0" checked={form.religionAgreed}
                               onChange={(e) => set('religionAgreed', e.target.checked)} />
                        종교 관련 정보(세례명, 축일, 견진) 수집·이용에 별도로 동의합니다.
                    </label>
                )}

                {error && (
                    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
                )}

                <button type="submit" disabled={saving}
                        className="w-full rounded-xl bg-indigo-700 py-3.5 font-semibold text-white disabled:opacity-60">
                    {saving ? '가입 중…' : '가입하기'}
                </button>
            </form>
        </Screen>
    )
}