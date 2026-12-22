import { useSyncExternalStore } from 'react'
import { getPromptEvent, install, subscribe } from '../pwa/install'

export default function InstallButton() {
    // React 바깥의 값(설치 이벤트)이 바뀌면 다시 그린다.
    const promptEvent = useSyncExternalStore(subscribe, getPromptEvent)

    // 설치한 앱으로 열었으면 보여주지 않는다.
    if (window.matchMedia('(display-mode: standalone)').matches) return null

    const ua = navigator.userAgent
    let guide = ''
    if (/KAKAOTALK/i.test(ua)) guide = 'Chrome이나 Safari에서 열면 설치할 수 있어요'
    else if (/iPhone|iPad|iPod/.test(ua)) guide = '공유 버튼 → "홈 화면에 추가"'

    if (!promptEvent && !guide) return null

    return (
        <div className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-sm">
            <img src="/icon-192.png" alt="" className="size-12 shrink-0 rounded-2xl" />
            <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">Fidele 앱</p>
                <p className="text-xs text-slate-500">{promptEvent ? '홈 화면에서 바로 열어요' : guide}</p>
            </div>
            {promptEvent && (
                <button
                    type="button"
                    onClick={install}
                    className="shrink-0 rounded-full bg-indigo-700 px-4 py-2 text-sm font-semibold text-white active:bg-indigo-800"
                >
                    설치
                </button>
            )}
        </div>
    )
}