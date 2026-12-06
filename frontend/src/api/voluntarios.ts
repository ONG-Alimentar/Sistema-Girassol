import { apiFetch } from './client'

export interface VoluntarioExterno {
  id: number
  nomeCompleto: string
  contato: string | null
  frequencia: string | null
  ativo: boolean
  atividadesDesenvolvidas: string | null
  areaAtuacao: string | null
  atualizadoEm: string | null
}

export type VoluntarioExternoListItem = VoluntarioExterno

export interface VoluntarioExternoRequest {
  nomeCompleto: string
  contato: string | null
  frequencia: string | null
  ativo: boolean
  atividadesDesenvolvidas: string | null
  areaAtuacao: string | null
}

export function getVoluntarioExterno(id: string | number): Promise<VoluntarioExterno> {
  return apiFetch<VoluntarioExterno>(`/api/voluntarios-externos/${id}`)
}

export function createVoluntarioExterno(req: VoluntarioExternoRequest): Promise<VoluntarioExterno> {
  return apiFetch<VoluntarioExterno>('/api/voluntarios-externos', { method: 'POST', body: req })
}

export function updateVoluntarioExterno(
  id: string | number,
  req: VoluntarioExternoRequest,
): Promise<VoluntarioExterno> {
  return apiFetch<VoluntarioExterno>(`/api/voluntarios-externos/${id}`, { method: 'PUT', body: req })
}

export function deleteVoluntarioExterno(id: string | number): Promise<unknown> {
  return apiFetch(`/api/voluntarios-externos/${id}`, { method: 'DELETE' })
}
