export type UserRole = 'CLIENT' | 'MEMBER' | 'ADMIN'

export interface User {
    id: number
    name: string | null
    nickname: string | null
    email: string | null
    role: UserRole
    profileComplete: boolean
}

export interface UpdateProfileRequest {
    name: string
    nickname: string | null
    email: string
}