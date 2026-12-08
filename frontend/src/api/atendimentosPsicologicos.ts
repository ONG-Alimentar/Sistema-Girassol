import { apiFetch } from './client'
import type { DocumentoApresentado, Modalidade } from './atendimentosJuridicos'

export interface AtendimentoPsicologico {
    id: number
    familiaId: number
    familiaNome: string
    profissionalId: number
    profissionalNome: string
    dependenteId: number | null
    dependenteNome: string | null
    dataHora: string
    dataHoraRetorno: string | null
    modalidade: Modalidade | null
    descricaoDoCaso: string | null
    condicoesInvestigadas: string | null
    diagnosticosPrevios: string | null
    historicoSubstancias: string | null
    internacao: string | null
    documentos: DocumentoApresentado[]
}

export interface AtendimentoPsicologicoListItem {
    id: number
    familiaNome: string
    profissionalNome: string
    dependenteNome: string | null
    dataHora: string
    modalidade: Modalidade | null
}

export interface AtendimentoPsicologicoRequest {
    familiaId: number
    profissionalId: number
    dependenteId: number | null
    dataHora: string
    dataHoraRetorno: string | null
    modalidade: Modalidade | null
    descricaoDoCaso: string | null
    condicoesInvestigadas: string | null
    diagnosticosPrevios: string | null
    historicoSubstancias: string | null
    internacao: string | null
}

export function getAtendimentoPsicologico(id: string | number): Promise<AtendimentoPsicologico> {
    return apiFetch<AtendimentoPsicologico>(`/api/atendimentos-psicologicos/${id}`)
}

export function createAtendimentoPsicologico(
    req: AtendimentoPsicologicoRequest,
): Promise<AtendimentoPsicologico> {
    return apiFetch<AtendimentoPsicologico>('/api/atendimentos-psicologicos', {
        method: 'POST',
        body: req,
    })
}

export function updateAtendimentoPsicologico(
    id: string | number,
    req: AtendimentoPsicologicoRequest,
): Promise<AtendimentoPsicologico> {
    return apiFetch<AtendimentoPsicologico>(`/api/atendimentos-psicologicos/${id}`, {
        method: 'PUT',
        body: req,
    })
}

export function deleteAtendimentoPsicologico(id: string | number): Promise<unknown> {
    return apiFetch(`/api/atendimentos-psicologicos/${id}`, { method: 'DELETE' })
}

export function addDocumentoPsicologico(
    atendimentoId: string | number,
    arquivo: File,
    tipoDocumento: string,
): Promise<AtendimentoPsicologico> {
    const body = new FormData()
    body.append('arquivo', arquivo)
    body.append('tipoDocumento', tipoDocumento)
    return apiFetch<AtendimentoPsicologico>(`/api/atendimentos-psicologicos/${atendimentoId}/documentos`, {
        method: 'POST',
        body,
    })
}

export function removeDocumentoPsicologico(
    atendimentoId: string | number,
    documentoId: number,
): Promise<unknown> {
    return apiFetch(`/api/atendimentos-psicologicos/${atendimentoId}/documentos/${documentoId}`, {
        method: 'DELETE',
    })
}

export function getDocumentoPsicologicoArquivoUrl(atendimentoId: string | number, documentoId: number): string {
    const base = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')
    return `${base}/api/atendimentos-psicologicos/${atendimentoId}/documentos/${documentoId}/arquivo`
}