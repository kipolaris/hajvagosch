import { apiRequest } from './apiClient'
import type {
    User,
    UpdateProfileRequest
} from '../types/user'

export function updateProfile(
    request: UpdateProfileRequest
): Promise<User> {
    return apiRequest<User>('/users/me/profile', {
        method: 'PUT',
        body: JSON.stringify(request)
    })
}