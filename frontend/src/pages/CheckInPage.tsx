import QrScanner from 'qr-scanner'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../api/client'
import { errorMessage } from '../api/attendance'
import PageLayout from '../components/PageLayout'

type Result = { ok: boolean; message: string }

async function checkIn(code: string): Promise<Result> {
  try {
    await api(`/api/attendance/check-in/${encodeURIComponent(code)}`, { method: 'POST' })
    return { ok: true, message: '출석했습니다.' }
  } catch (e) {
    return { ok: false, message: errorMessage(e) }
  }
}

// QR 내용이 주소면 code 값만 꺼낸다. 스캔한 주소로 이동하지는 않는다.
function readCode(data: string) {
  try {
    return new URL(data).searchParams.get('code') ?? data
  } catch {
    return data // 주소가 아니면 코드 그 자체
  }
}

export default function CheckInPage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [cameraError, setCameraError] = useState('')
  const [params, setParams] = useSearchParams()
  const urlCode = params.get('code')
  const sentRef = useRef(false)
  const scanning = !urlCode && result === null

  // 카메라 앱으로 찍어 /check-in?code=... 로 들어온 경우
  useEffect(() => {
    if (!urlCode || sentRef.current) return
    sentRef.current = true // StrictMode가 effect를 두 번 실행해도 한 번만 요청
    void checkIn(urlCode).then(setResult)
  }, [urlCode])

  useEffect(() => {
    const container = containerRef.current
    if (!scanning || !container) return

    // 스캐너마다 video를 새로 만든다. 같이 쓰면 이전 스캐너가 정리되면서 새 영상까지 끈다.
    const video = document.createElement('video')
    video.className = 'aspect-square w-full object-cover'
    video.muted = true
    video.playsInline = true
    container.append(video)

    let handled = false // 같은 QR이 연속으로 읽혀도 한 번만 요청
    const scanner = new QrScanner(
        video,
        async ({ data }) => {
          if (handled) return
          handled = true
          scanner.stop()
          setResult(await checkIn(readCode(data)))
        },
        { preferredCamera: 'environment', highlightScanRegion: true },
    )

    scanner.start().catch(() => {
      if (!handled) {
        setCameraError('카메라를 열 수 없습니다. 권한을 허용했는지, https 주소로 접속했는지 확인해 주세요.')
      }
    })

    return () => {
      handled = true
      scanner.destroy() // 화면을 벗어나면 카메라 끄기
      video.remove()
    }
  }, [scanning])

  return (
      <PageLayout title="QR 출석">
        {cameraError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {cameraError}
            </p>
        )}

        <div
            ref={containerRef}
            className={scanning ? 'relative overflow-hidden rounded-2xl bg-black' : 'hidden'}
        />

        {scanning && <p className="text-center text-sm text-slate-500">QR를 비춰 주세요.</p>}

        {urlCode && !result && <p className="text-center text-slate-500">출석 처리 중…</p>}

        {result && (
            <div
                role="status"
                className={`rounded-2xl p-6 text-center ${result.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}
            >
              <p className="text-lg font-semibold">{result.message}</p>
              {!result.ok && (
                  <button
                      type="button"
                      onClick={() => {
                        setResult(null)
                        setParams({}, { replace: true }) // 주소의 code를 지우고 카메라로
                      }}
                      className="mt-4 rounded-lg bg-indigo-700 px-4 py-2 text-white"
                  >
                    다시 찍기
                  </button>
              )}
            </div>
        )}
      </PageLayout>
  )
}