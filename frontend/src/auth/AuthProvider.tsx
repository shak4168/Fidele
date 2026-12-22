import { useEffect, useState, type ReactNode } from 'react'
import { api, ApiError } from '../api/client'
import { AuthContext, type AuthState, type Me } from './auth'

async function fetchAuthState(): Promise<AuthState> {
    try {
        const me = await api<Me>('/api/me')
        return { status: 'authenticated', me }
    } catch (e) {
        // 401만 "로그인 안 됨". 서버가 꺼진 경우(502 등)와 구분한다.
        const unauthorized = e instanceof ApiError && e.status === 401
        return { status: unauthorized ? 'anonymous' : 'error' }
    }
}

export default function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({ status: 'loading' })

    async function refresh() {
        setState(await fetchAuthState())
    }

    async function logout() {
        await api('/api/logout', { method: 'POST' })
        setState({ status: 'anonymous' })
    }

    useEffect(() => {
        fetchAuthState().then(setState)

        const onExpired = () => setState({ status: 'anonymous' })
        window.addEventListener('auth:expired', onExpired)
        return () => window.removeEventListener('auth:expired', onExpired)
    }, [])

    return <AuthContext value={{ state, refresh, logout }}>{children}</AuthContext>
}