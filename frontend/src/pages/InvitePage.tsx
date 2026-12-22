import { useState } from 'react'
import { api } from '../api/client'
import { errorMessage } from '../api/attendance'
import PageLayout from '../components/PageLayout'

type InviteLink = { token: string; expiresAt: string }

export default function InvitePage() {
  const [link, setLink] = useState<InviteLink | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const url = link ? `${window.location.origin}/signup/${link.token}` : ''

  async function create() {
    setError('')
    setMessage('')
    try {
      setLink(await api<InviteLink>('/api/admin/invite-links', { method: 'POST' }))
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url) // https 또는 localhost에서만 동작
      setMessage('복사했습니다.')
    } catch {
      setMessage('복사하지 못했습니다. 주소를 길게 눌러 직접 복사해 주세요.')
    }
  }

  return (
    <PageLayout title="초대 링크">
      <button type="button" onClick={create} className="w-full rounded-lg bg-indigo-700 py-3 font-semibold text-white">
        새 링크 만들기
      </button>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {link && (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="select-all break-all text-sm text-slate-900">{url}</p>
          <p className="text-sm text-slate-500">만료: {new Date(link.expiresAt).toLocaleString('ko-KR')}</p>
          <button type="button" onClick={copy} className="w-full rounded-lg border border-indigo-300 py-2 text-indigo-700">
            링크 복사
          </button>
          {message && <p role="status" className="text-sm text-slate-600">{message}</p>}
          {window.location.hostname === 'localhost' && (
            <p className="text-sm text-red-600">localhost 주소는 다른 사람 기기에서 열리지 않습니다.</p>
          )}
          <p className="text-xs text-slate-500">
            만료 전까지 이 링크를 가진 누구나 가입할 수 있고, 취소할 수 없습니다.
          </p>
        </section>
      )}
    </PageLayout>
  )
}