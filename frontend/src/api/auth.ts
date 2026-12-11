import type { Permission } from '../auth/permissions.ts'
import { ApiError, apiFetch, clearToken, setToken } from './client.ts'

export interface Credenciais {
  email: string
  senha: string
}

export interface Usuario {
  id: number
  email: string
  nome?: string
  permissions: Permission[]
  cargos?: string[]
}

interface LoginResponse extends Usuario {
  token: string
}

export async function login(credenciais: Credenciais): Promise<Usuario> {
  const { token, ...usuario } = await apiFetch<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: credenciais,
  })
  setToken(token)
  return usuario
}

export async function logout(): Promise<void> {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' })
  } finally {
    clearToken()
  }
}

export async function me(): Promise<Usuario | null> {
  try {
    return await apiFetch<Usuario>('/api/auth/me')
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

export function solicitarRecuperacaoSenha(email: string): Promise<unknown> {
  return apiFetch('/api/auth/recuperacao-senha/solicitar', { method: 'POST', body: { email } })
}

export function validarCodigoRecuperacao(email: string, codigo: string): Promise<unknown> {
  return apiFetch('/api/auth/recuperacao-senha/validar', { method: 'POST', body: { email, codigo } })
}

export interface RedefinirSenhaPayload {
  email: string
  codigo: string
  novaSenha: string
  confirmarSenha: string
}

export function redefinirSenha(payload: RedefinirSenhaPayload): Promise<unknown> {
  return apiFetch('/api/auth/recuperacao-senha/redefinir', { method: 'POST', body: payload })
}
