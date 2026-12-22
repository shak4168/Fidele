import type { Role } from '../auth/auth'

export type MemberStatus = 'ACTIVE' | 'DORMANT' | 'WITHDRAWN'

// MemberListResponse
export type MemberSummary = {
    id: number
    name: string
    baptismalName: string | null
    positionTitle: string | null
    role: Role
    status: MemberStatus
    district: string | null
}

// MemberDetailResponse
export type MemberDetail = MemberSummary & {
    loginId: string | null
    birthDate: string | null
    phone: string | null
    feastMonth: number | null
    feastDay: number | null
    confirmed: boolean | null
    joinedAt: string | null
}

export const roleLabel: Record<Role, string> = {
    MEMBER: '일반 회원',
    OFFICER: '임원',
    PRESIDENT: '회장',
    ADMIN: '운영자',
}

export const statusLabel: Record<MemberStatus, string> = {
    ACTIVE: '활동',
    DORMANT: '휴면',
    WITHDRAWN: '탈퇴',
}