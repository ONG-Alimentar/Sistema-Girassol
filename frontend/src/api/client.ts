const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')
const TOKEN_STORAGE_KEY = 'girassol.token'

type UnauthorizedHandler = () => void
let onUnauthorized: UnauthorizedHandler | null = null

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
}

export class ApiError extends Error {
  readonly status?: number
  readonly body?: unknown

  constructor(message: string, options: { status?: number; body?: unknown } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = options.status
    this.body = options.body
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  body?: BodyInit | object | null
  responseType?: 'json' | 'blob'
}

async function parseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    return response.json()
  }
  const text = await response.text()
  return text || null
}

export async function apiFetch<T = unknown>(
    path: string,
    options: ApiFetchOptions = {},
): Promise<T> {
  const {
    body,
    headers,
    responseType = 'json',
    ...rest
  } = options

  const isJsonBody =
      body !== undefined &&
      body !== null &&
      typeof body !== 'string' &&
      !(body instanceof FormData)

  const token = getToken()

  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      Accept: responseType === 'blob' ? '*/*' : 'application/json',
      ...(isJsonBody ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(body !== undefined
        ? { body: isJsonBody ? JSON.stringify(body) : (body as BodyInit) }
        : {}),
    ...rest,
  })

  if (!response.ok) {
    if (
        response.status === 401 &&
        !path.startsWith('/api/auth/login') &&
        !path.startsWith('/api/auth/me')
    ) {
      clearToken()
      onUnauthorized?.()
    }

    const errorBody = await parseBody(response).catch(() => null)
    let message = `Requisição falhou (${response.status})`
    if (
        errorBody &&
        typeof errorBody === 'object' &&
        'message' in errorBody &&
        typeof errorBody.message === 'string'
    ) {
      message = errorBody.message
    }
    throw new ApiError(message, { status: response.status, body: errorBody })
  }

  if (response.status === 204) return null as T
  if (responseType === 'blob') {
    return (await response.blob()) as T
  }
  return parseBody(response) as Promise<T>
}