import { useState, useEffect, ReactNode } from 'react'
import api from '../lib/api'
import type { User } from '../lib/types'
import { AuthContext, type RegisterData } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    const userStr = localStorage.getItem('user')
    if (token && userStr) {
      setUser(JSON.parse(userStr))
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login/', { email, password })
    localStorage.setItem('access_token', response.data.access)
    localStorage.setItem('refresh_token', response.data.refresh)
    localStorage.setItem('user', JSON.stringify(response.data.user))
    setUser(response.data.user)
  }

  const register = async (data: RegisterData) => {
    const formData = new FormData()

    formData.append('email', data.email)
    formData.append('password', data.password)
    formData.append('password2', data.password2)
    formData.append('full_name', data.full_name)
    formData.append('household_size', data.household_size.toString())
    formData.append('dietary_preferences', data.dietary_preferences || '')

    if (data.budget_range !== undefined && data.budget_range !== null && data.budget_range !== 0) {
      formData.append('budget_range', data.budget_range.toString())
    }

    formData.append('location', data.location || '')

    if (data.profile_picture instanceof File) {
      formData.append('profile_picture', data.profile_picture)
    }

    const response = await api.post('/auth/register/', formData)
    localStorage.setItem('access_token', response.data.access)
    localStorage.setItem('refresh_token', response.data.refresh)
    localStorage.setItem('user', JSON.stringify(response.data.user))
    setUser(response.data.user)
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}
