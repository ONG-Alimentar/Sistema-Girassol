import { apiFetch } from './client'

export interface VoluntarioExterno {
  id: number
  nome: string
  contato: string | null
  frequencia: string | null
  ativo: boolean | null
  atividades: string | null
  areaAtuacao: string | null
}

export interface VoluntarioExternoRequest {
  nome: string
  contato: string
  frequencia: string
  ativo: boolean
  atividades: string
  areaAtuacao: string
}

export function getVoluntarioExterno(id: number): Promise<VoluntarioExterno> {
  return apiFetch(`/api/voluntarios-externos/${id}`)
}

export function createVoluntarioExterno(
  request: VoluntarioExternoRequest,
): Promise<VoluntarioExterno> {
  return apiFetch('/api/voluntarios-externos', { method: 'POST', body: request })
}

export function updateVoluntarioExterno(
  id: number,
  request: VoluntarioExternoRequest,
): Promise<VoluntarioExterno> {
  return apiFetch(`/api/voluntarios-externos/${id}`, { method: 'PUT', body: request })
}

export function deleteVoluntarioExterno(id: number): Promise<void> {
  return apiFetch(`/api/voluntarios-externos/${id}`, { method: 'DELETE' })
}
