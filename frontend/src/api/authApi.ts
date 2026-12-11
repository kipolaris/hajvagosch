import { apiRequest } from './apiClient'
import type { User } from '../types/user'

export function getCurrentUser(): Promise<User> {
    return apiRequest<User>('/auth/me')
}

export function login(): void {
    window.location.href =
        'http://localhost:8080/oauth2/authorization/google'
}

export function logout(): Promise<void> {
    return apiRequest<void>('/auth/logout', {
        method: 'POST'
    })
}