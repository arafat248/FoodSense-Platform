import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // 60 seconds timeout for file uploads
})

// Public endpoints that should not have an Authorization header attached
const PUBLIC_ENDPOINTS = ['/auth/register/', '/auth/login/', '/auth/token/refresh/']

// Add token to requests
api.interceptors.request.use((config) => {
  const url = config.url || ''
  const isPublicEndpoint = PUBLIC_ENDPOINTS.some((endpoint) => url.includes(endpoint))
  
  // Only attach token to non-public endpoints
  if (!isPublicEndpoint) {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  
  // For FormData, let the browser set Content-Type automatically (with boundary)
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  
  return config
})

// Handle token refresh on 401 and network errors
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: unknown) => void
  reject: (reason?: unknown) => void
}> = []

const processQueue = (error: unknown = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve()
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Handle network errors
    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        error.message = 'Request timeout. Please try again.'
      } else if (error.message === 'Network Error') {
        error.message = 'Network error. Please check your connection and try again.'
      }
      return Promise.reject(error)
    }

    // Handle 401 unauthorized - try to refresh token (skip for public endpoints)
    const requestUrl = originalRequest?.url || ''
    const isPublicEndpoint = PUBLIC_ENDPOINTS.some((endpoint) => requestUrl.includes(endpoint))
    
    if (error.response?.status === 401 && !originalRequest._retry && !isPublicEndpoint) {
      const refreshToken = localStorage.getItem('refresh_token')

      if (!refreshToken) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        window.location.href = '/login'
        return Promise.reject(error)
      }

      if (isRefreshing) {
        // Queue the request while token is being refreshed, then replay it with
        // whatever token the in-flight refresh produced.
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(() => {
          originalRequest.headers = originalRequest.headers || {}
          originalRequest.headers.Authorization = `Bearer ${localStorage.getItem('access_token')}`
          return api(originalRequest)
        }).catch((err) => {
          return Promise.reject(err)
        })
      }


      originalRequest._retry = true
      isRefreshing = true

      try {
        const response = await axios.post(`${API_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        })
        const newAccessToken = response.data.access
        localStorage.setItem('access_token', newAccessToken)

        // ROTATE_REFRESH_TOKENS is enabled on the backend, so the response may
        // carry a new refresh token. Persist it, otherwise the old one gets
        // blacklisted/expires and the next refresh fails.
        if (response.data.refresh) {
          localStorage.setItem('refresh_token', response.data.refresh)
        }

        api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`

        // The retried request still carries the OLD Authorization header that
        // axios resolved when it was first sent, and the request interceptor
        // won't overwrite an already-set header. Update it explicitly or the
        // retry fails with another 401.
        originalRequest.headers = originalRequest.headers || {}
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

        processQueue(null)
        return api(originalRequest)
      } catch (refreshError) {

        processQueue(refreshError)
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api

