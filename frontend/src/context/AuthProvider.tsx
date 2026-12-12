import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './AuthContext.ts'
import type { User } from '../types/user'
import * as authApi from '../api/authApi'
import { ApiError } from '../api/apiClient'

interface AuthProviderProps {
    children: ReactNode
}

function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const refreshUser = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            const currentUser = await authApi.getCurrentUser()
            setUser(currentUser)
        } catch (error) {
            setUser(null)

            if (!(error instanceof ApiError && error.status === 401)) {
                setError('Nem sikerült lekérni a felhasználó adatait.')
            }
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void refreshUser()
    }, [refreshUser])

    async function logout() {
        await authApi.logout()
        setUser(null)
    }

    function updateUser(updatedUser: User) {
        setUser(updatedUser)
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                error,
                login: authApi.login,
                logout,
                refreshUser,
                updateUser
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider