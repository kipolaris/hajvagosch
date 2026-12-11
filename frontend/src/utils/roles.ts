import type { UserRole } from '../types/user'

const roleLevels: Record<UserRole, number> = {
    CLIENT: 0,
    MEMBER: 1,
    ADMIN: 2
}

export function hasRole(
    actualRole: UserRole,
    requiredRole: UserRole
): boolean {
    return roleLevels[actualRole] >= roleLevels[requiredRole]
}