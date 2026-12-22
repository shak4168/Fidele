import { createContext, useContext } from 'react'

export type Role = 'MEMBER' | 'OFFICER' | 'PRESIDENT' | 'ADMIN'

// 백엔드 MeResponse와 같은 모양
export type Me = {
    id: number
    loginId: string
    role: Role
}

const roleRank: Record<Role, number> = { MEMBER: 1, OFFICER: 2, PRESIDENT: 3, ADMIN: 4 }

export function hasRole(me: Me, required: Role) {
    return roleRank[me.role] >= roleRank[required]
}

// 서버의 Role.canAssign과 같은 규칙: 나보다 낮은 역할만
export function outranks(mine: Role, target: Role) {
    return roleRank[mine] > roleRank[target]
}

export type AuthState =
    | { status: 'loading' }
    | { status: 'error' }
    | { status: 'anonymous' }
    | { status: 'authenticated'; me: Me }

export type AuthContextValue = {
    state: AuthState
    refresh: () => Promise<void>
    logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
    const value = useContext(AuthContext)
    if (!value) throw new Error('AuthProvider 안에서만 쓸 수 있습니다.')
    return value
}