// SignupRequest와 같은 모양. 입력하지 않은 선택 항목은 ""가 아니라 null로 보낸다.
export type SignupRequest = {
    name: string
    loginId: string
    password: string
    baptismalName: string | null
    birthDate: string | null
    phone: string | null
    district: string | null
    feastMonth: number | null
    feastDay: number | null
    confirmed: boolean | null
    privacyAgreed: boolean
}