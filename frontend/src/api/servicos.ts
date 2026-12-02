import { apiFetch } from './client'

export interface ServicoResponse {
  id: number
  nome: string
}

export function getServicos(): Promise<ServicoResponse[]> {
  return apiFetch<ServicoResponse[]>('/api/servicos')
}