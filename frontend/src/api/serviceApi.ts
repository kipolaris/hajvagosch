import { apiRequest } from './apiClient'
import type { Service, ServiceRequest } from '../types/service'

export function getActiveServices(): Promise<Service[]> {
    return apiRequest<Service[]>('/services')
}

export function getAllServices(): Promise<Service[]> {
    return apiRequest<Service[]>('/services/all')
}

export function createService(
    request: ServiceRequest
): Promise<Service> {
    return apiRequest<Service>('/services', {
        method: 'POST',
        body: JSON.stringify(request)
    })
}

export function updateService(
    id: number,
    request: ServiceRequest
): Promise<Service> {
    return apiRequest<Service>(`/services/${id}`, {
        method: 'PUT',
        body: JSON.stringify(request)
    })
}

export function activateService(id: number): Promise<Service> {
    return apiRequest<Service>(`/services/${id}/activate`, {
        method: 'PATCH'
    })
}

export function deactivateService(id: number): Promise<Service> {
    return apiRequest<Service>(`/services/${id}/deactivate`, {
        method: 'PATCH'
    })
}