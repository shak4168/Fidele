export class ApiError extends Error {
    status: number
    code: string

    constructor(status: number, code: string, message: string) {
        super(message)
        this.status = status
        this.code = code
    }
}

type RequestOptions = {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
    json?: unknown
    form?: Record<string, string>
}

function readCookie(name: string): string | null {
    const found = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))
    return found ? decodeURIComponent(found.slice(name.length + 1)) : null
}

async function getCsrfToken(): Promise<string | null> {
    // 첫 방문, 로그아웃 직후에는 쿠키가 없다. 아무 GET이나 보내면 서버가 내려준다.
    if (!readCookie('XSRF-TOKEN')) {
        await fetch('/api/me')
    }
    return readCookie('XSRF-TOKEN')
}

function parseBody(text: string): unknown {
    if (!text) return undefined
    try {
        return JSON.parse(text)
    } catch {
        return undefined
    }
}

export async function api<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', json, form } = options
    const headers = new Headers()
    let body: BodyInit | undefined

    if (method !== 'GET') {
        const token = await getCsrfToken()
        if (token) headers.set('X-XSRF-TOKEN', token)
    }

    if (json !== undefined) {
        headers.set('Content-Type', 'application/json')
        body = JSON.stringify(json)
    } else if (form) {
        body = new URLSearchParams(form) // Content-Type은 브라우저가 자동으로 붙인다
    }

    const res = await fetch(path, { method, headers, body })
    const data = parseBody(await res.text())

    if (!res.ok) {
        // 사용 중에 세션이 만료되면 AuthProvider가 로그인 화면으로 돌린다.
        if (res.status === 401 && path !== '/api/login' && path !== '/api/me') {
            window.dispatchEvent(new Event('auth:expired'))
        }
        const error = data as { code?: string; message?: string } | undefined
        throw new ApiError(
            res.status,
            error?.code ?? 'UNKNOWN',
            error?.message ?? `요청에 실패했습니다. (${res.status})`,
        )
    }

    return data as T
}