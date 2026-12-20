import axios, { AxiosInstance } from 'axios'

const owned = process.env.NEXT_PUBLIC_AUTH_PROVIDER === 'owned'
export const PUBLIC_API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL?.trim() || 'http://localhost:8000/api/v1').replace(/\/+$/, '')

export const API_BASE_URL = owned ? '/api/folio' : PUBLIC_API_BASE_URL

export interface ApiError {
  message: string
  code?: string
  details?: Record<string, unknown>
}

export type GetSessionToken = (forceRefresh?: boolean) => Promise<string | null>

let legacyRefresh: Promise<string | null> | null = null

export function createApiClient(getToken: GetSessionToken): AxiosInstance {
  const client = axios.create({ baseURL: API_BASE_URL, allowAbsoluteUrls: false })

  client.interceptors.request.use(async config => {
    if (!config.headers.has('Authorization')) {
      const token = await getToken()
      if (token) config.headers.set(owned ? 'X-Folio-CSRF' : 'Authorization', owned ? token : `Bearer ${token}`)
    }
    return config
  })

  client.interceptors.response.use(undefined, async error => {
    const config = error.config
    if (error.response?.status !== 401 || !config || config._retried) throw error

    const token = await getToken(true)
    if (!token) throw error

    config._retried = true
    config.headers.set(owned ? 'X-Folio-CSRF' : 'Authorization', owned ? token : `Bearer ${token}`)
    return client(config)
  })

  return client
}

export async function getLegacyToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh) return localStorage.getItem('access_token')

  if (!legacyRefresh) {
    legacyRefresh = (async () => {
      const refreshToken = localStorage.getItem('refresh_token')
      if (!refreshToken) return endLegacySession(refreshToken)

      try {
        const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refresh_token: refreshToken,
        })
        if (localStorage.getItem('refresh_token') !== refreshToken) return null
        localStorage.setItem('access_token', data.access_token)
        return data.access_token as string
      } catch {
        return endLegacySession(refreshToken)
      }
    })().finally(() => { legacyRefresh = null })
  }

  return legacyRefresh
}

function endLegacySession(refreshToken: string | null): null {
  if (localStorage.getItem('refresh_token') === refreshToken) {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
    window.location.assign('/auth/login')
  }
  return null
}

export function handleApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown>
    return {
      message: (Array.isArray(data?.detail) && typeof data.detail[0]?.msg === 'string'
        ? data.detail[0].msg.replace(/^Value error, /, '') : '') || (typeof data?.message === 'string' && data.message) || error.message || 'An error occurred',
      code: error.response?.status?.toString(),
      details: data?.details && typeof data.details === 'object' && !Array.isArray(data.details)
        ? data.details as Record<string, unknown>
        : undefined,
    }
  }

  return { message: error instanceof Error ? error.message : 'An unexpected error occurred' }
}
