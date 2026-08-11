import { createContext, useContext } from 'react'
import type { User } from '../lib/types'

export interface RegisterData {
  email: string
  password: string
  password2: string
  full_name: string
  household_size: number
  dietary_preferences?: string
  budget_range?: number
  location?: string
  profile_picture?: File | null
}

export interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  loading: boolean
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
