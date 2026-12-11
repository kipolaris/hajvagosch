import { Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { hasRole } from '../utils/roles'
import type { UserRole } from '../types/user'

interface ProtectedRouteProps {
    requiredRole?: UserRole
}

function ProtectedRoute({
                            requiredRole
                        }: ProtectedRouteProps) {
    const { user, loading, error } = useAuth()

    if (loading) {
        return <p>Betöltés...</p>
    }

    if (error) {
        return <p>{error}</p>
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    if (requiredRole && !hasRole(user.role, requiredRole)) {
        return <h1>Nincs jogosultságod az oldal megtekintéséhez.</h1>
    }

    return <Outlet />
}

export default ProtectedRoute