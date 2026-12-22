// 백엔드 DTO와 같은 모양. LocalDate와 Instant는 JSON에서 문자열이다.
export type Session = {
    id: number
    title: string
    meetingDate: string
    status: string
    qrCode: string
    openedAt: string
    closedAt: string | null
}

export type AttendanceRow = {
    memberId: number
    name: string
    baptismalName: string | null // 선택 항목이라 없을 수 있다
    present: boolean
    method: 'QR' | 'MANUAL' | null
}

export function errorMessage(e: unknown) {
    return e instanceof Error ? e.message : '요청에 실패했습니다.'
}