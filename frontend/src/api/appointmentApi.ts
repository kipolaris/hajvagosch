import { apiRequest } from './apiClient'
import type {
    Appointment,
    AppointmentRequest
} from '../types/appointment'
import type { Opening } from '../types/opening'

export function getMyAppointments(): Promise<Appointment[]> {
    return apiRequest<Appointment[]>('/appointments/me')
}

export function getAppointmentsForOpening(
    openingId: number
): Promise<Appointment[]> {
    return apiRequest<Appointment[]>(
        `/appointments/opening/${openingId}`
    )
}

export function assignAppointment(
    applicationId: number,
    request: AppointmentRequest
): Promise<Appointment> {
    return apiRequest<Appointment>(
        `/appointments/application/${applicationId}`,
        {
            method: 'PUT',
            body: JSON.stringify(request)
        }
    )
}

export function deleteAppointment(
    applicationId: number
): Promise<void> {
    return apiRequest<void>(
        `/appointments/application/${applicationId}`,
        {
            method: 'DELETE'
        }
    )
}

export function publishSchedule(
    openingId: number
): Promise<Opening> {
    return apiRequest<Opening>(
        `/appointments/opening/${openingId}/publish`,
        {
            method: 'PATCH'
        }
    )
}

export function unpublishSchedule(
    openingId: number
): Promise<Opening> {
    return apiRequest<Opening>(
        `/appointments/opening/${openingId}/unpublish`,
        {
            method: 'PATCH'
        }
    )
}