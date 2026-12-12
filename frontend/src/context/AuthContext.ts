import { createContext } from 'react'
import type { User } from '../types/user'

export interface AuthContextValue {
    user: User | null
    loading: boolean
    error: string | null
    login: () => void
    logout: () => Promise<void>
    refreshUser: () => Promise<void>
    updateUser: (user: User) => void
}

export const AuthContext =
    createContext<AuthContextValue | undefined>(undefined)