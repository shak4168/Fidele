import { useEffect, useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../api/client'
import { errorMessage, type Session } from '../api/attendance'
import PageLayout from '../components/PageLayout'

// toISOString()은 UTC라서 한국 오전 9시 전에는 어제 날짜가 된다. 'sv-SE'는 현지 시간 YYYY-MM-DD.
const today = () => new Date().toLocaleDateString('sv-SE')

export default function SessionListPage() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState<Session[]>([])
  const [title, setTitle] = useState('청년회 모임')
  const [meetingDate, setMeetingDate] = useState(today)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api<Session[]>('/api/attendance/sessions')
      .then(setSessions)
      .catch((e) => setError(errorMessage(e)))
  }, [])

  async function handleOpen(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const session = await api<Session>('/api/attendance/sessions', {
        method: 'POST',
        json: { title, meetingDate },
      })
      navigate(`/sessions/${session.id}`)
    } catch (err) {
      setError(errorMessage(err))
      setSaving(false)
    }
  }

  const sorted = [...sessions].sort((a, b) => b.meetingDate.localeCompare(a.meetingDate) || b.id - a.id)

  return (
    <PageLayout title="출석 관리">
      <form onSubmit={handleOpen} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <input
          aria-label="모임 이름"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          required
        />
        <input
          aria-label="모임 날짜"
          type="date"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base"
          value={meetingDate}
          onChange={(e) => setMeetingDate(e.target.value)}
          required
        />
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-indigo-700 py-3 font-semibold text-white disabled:opacity-60"
        >
          세션 열기
        </button>
      </form>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <ul className="space-y-2">
        {sorted.map((s) => (
          <li key={s.id}>
            <Link
              to={`/sessions/${s.id}`}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
            >
              <div>
                <p className="font-medium text-slate-900">{s.title}</p>
                <p className="text-sm text-slate-500">{s.meetingDate}</p>
              </div>
              <span className={`text-sm ${s.closedAt ? 'text-slate-400' : 'font-semibold text-emerald-600'}`}>
                {s.closedAt ? '마감' : '진행 중'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageLayout>
  )
}