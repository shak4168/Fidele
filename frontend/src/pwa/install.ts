// Chrome이 "설치할 수 있음"을 알려 주는 이벤트. 표준 타입에 없어서 직접 적는다.
export type InstallPromptEvent = Event & {
    prompt: () => Promise<unknown>
}

let promptEvent: InstallPromptEvent | null = null
const listeners = new Set<() => void>()

function update(event: InstallPromptEvent | null) {
    promptEvent = event
    listeners.forEach((listener) => listener())
}

// 화면이 그려지기 전에 이벤트가 올 수 있어서, 파일이 불러와질 때 바로 듣기 시작한다.
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    update(e as InstallPromptEvent) // as: 타입을 직접 지정
})
window.addEventListener('appinstalled', () => update(null))

export function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

export function getPromptEvent() {
    return promptEvent
}

export async function install() {
    const event = promptEvent
    if (!event) return
    update(null) // 한 번 쓴 이벤트는 다시 쓸 수 없다
    await event.prompt()
}