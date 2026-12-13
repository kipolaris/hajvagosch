import { apiRequest } from './apiClient'
import type {
    Opening,
    OpeningRequest
} from '../types/opening'

export function getPublishedOpenings(): Promise<Opening[]> {
    return apiRequest<Opening[]>('/openings')
}

export function getAllOpenings(): Promise<Opening[]> {
    return apiRequest<Opening[]>('/openings/all')
}

export function createOpening(
    request: OpeningRequest
): Promise<Opening> {
    return apiRequest<Opening>('/openings', {
        method: 'POST',
        body: JSON.stringify(request)
    })
}

export function updateOpening(
    id: number,
    request: OpeningRequest
): Promise<Opening> {
    return apiRequest<Opening>(`/openings/${id}`, {
        method: 'PUT',
        body: JSON.stringify(request)
    })
}

export function publishOpening(id: number): Promise<Opening> {
    return apiRequest<Opening>(`/openings/${id}/publish`, {
        method: 'PATCH'
    })
}

export function unpublishOpening(
    id: number
): Promise<Opening> {
    return apiRequest<Opening>(
        `/openings/${id}/unpublish`,
        {
            method: 'PATCH'
        }
    )
}

export function cancelOpening(id: number): Promise<Opening> {
    return apiRequest<Opening>(`/openings/${id}/cancel`, {
        method: 'PATCH'
    })
}

export function restoreOpening(
    id: number
): Promise<Opening> {
    return apiRequest<Opening>(
        `/openings/${id}/restore`,
        {
            method: 'PATCH'
        }
    )
}