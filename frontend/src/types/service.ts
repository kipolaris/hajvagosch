export interface Service {
    id: number
    name: string
    defaultDurationMinutes: number
    active: boolean
}

export interface ServiceRequest {
    name: string
    defaultDurationMinutes: number
}