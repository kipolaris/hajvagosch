import { apiRequest } from './apiClient'
import type {
    Application,
    ApplicationRequest
} from '../types/application'

export function getMyApplications(): Promise<Application[]> {
    return apiRequest<Application[]>('/applications/me')
}

export function getApplicationsForOpening(
    openingId: number
): Promise<Application[]> {
    return apiRequest<Application[]>(
        `/applications/opening/${openingId}`
    )
}

export function createApplication(
    openingId: number,
    request: ApplicationRequest
): Promise<Application> {
    return apiRequest<Application>(
        `/applications/opening/${openingId}`,
        {
            method: 'POST',
            body: JSON.stringify(request)
        }
    )
}

export function updateApplication(
    id: number,
    request: ApplicationRequest
): Promise<Application> {
    return apiRequest<Application>(`/applications/${id}`, {
        method: 'PUT',
        body: JSON.stringify(request)
    })
}

export function cancelApplication(
    id: number
): Promise<Application> {
    return apiRequest<Application>(
        `/applications/${id}/cancel`,
        {
            method: 'PATCH'
        }
    )
}