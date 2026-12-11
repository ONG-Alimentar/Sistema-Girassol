import { apiFetch } from './client'

export interface PecaRoupa {
  id?: number
  descricao: string
  tamanho: string | null
  genero: string | null
}

export interface Roupa {
  id: number
  data: string | null
  quantidade: number
  familiaId: number
  familiaNome: string
  pecas: PecaRoupa[]
}

export interface RoupaListItem {
  id: number
  data: string | null
  quantidade: number
  familiaNome: string
  pecas: PecaRoupa[]
}

export interface RoupaRequest {
  familiaId: number
  data: string | null
  quantidade: number
  pecas: { descricao: string; tamanho: string | null; genero: string | null }[]
}

export function getRoupa(id: string | number): Promise<Roupa> {
  return apiFetch<Roupa>(`/api/roupas/${id}`)
}

export function createRoupa(req: RoupaRequest): Promise<Roupa> {
  return apiFetch<Roupa>('/api/roupas', { method: 'POST', body: req })
}

export function deleteRoupa(id: string | number): Promise<unknown> {
  return apiFetch(`/api/roupas/${id}`, { method: 'DELETE' })
}
