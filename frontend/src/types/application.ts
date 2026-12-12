import type { Service } from './service'

export type ApplicationStatus = 'ACTIVE' | 'CANCELLED'

export interface ApplicationRequest {
    serviceIds: number[]
    availableFrom: string
    availableUntil: string
}

export interface Application {
    id: number
    openingId: number
    userId: number
    name: string | null
    nickname: string | null
    email: string | null
    availableFrom: string
    availableUntil: string
    services: Service[]
    estimatedDurationMinutes: number
    status: ApplicationStatus
    createdAt: string
}