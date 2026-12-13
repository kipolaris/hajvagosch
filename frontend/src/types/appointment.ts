export interface Appointment {
    id: number
    applicationId: number
    openingId: number
    startTime: string
    endTime: string
    durationMinutes: number
}

export interface AppointmentRequest {
    startTime: string
    durationMinutes?: number
}