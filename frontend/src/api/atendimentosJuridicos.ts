import { apiFetch } from './client'

export type Modalidade = 'PRESENCIAL' | 'REMOTO' | 'DOMICILIAR'

export interface DocumentoApresentado {
    id: number
    tipoDocumento: string
    nomeDocumento: string
    caminhoStorage: string
    contentType: string
    tamanhoBytes: number | null
    dataUpload: string
}

export interface DocumentoApresentadoRequest {
    tipoDocumento: string
    nomeDocumento: string
    caminhoStorage: string
    contentType: string
    tamanhoBytes: number | null
}

export interface AtendimentoJuridico {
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
    bens: string | null
    partesEnvolvidas: string | null
    orientacaoJuridica: string | null
    encaminhamento: string | null
    documentos: DocumentoApresentado[]
}

export interface AtendimentoJuridicoListItem {
    id: number
    familiaNome: string
    profissionalNome: string
    dependenteNome: string | null
    dataHora: string
    modalidade: Modalidade | null
    documentos: DocumentoApresentado[]
}

export interface AtendimentoJuridicoRequest {
    familiaId: number
    profissionalId: number
    dependenteId: number | null
    dataHora: string
    dataHoraRetorno: string | null
    modalidade: Modalidade | null
    descricaoDoCaso: string | null
    bens: string | null
    partesEnvolvidas: string | null
    orientacaoJuridica: string | null
    encaminhamento: string | null
}

export function getAtendimentoJuridico(id: string | number): Promise<AtendimentoJuridico> {
    return apiFetch<AtendimentoJuridico>(`/api/atendimentos-juridicos/${id}`)
}

export function createAtendimentoJuridico(req: AtendimentoJuridicoRequest): Promise<AtendimentoJuridico> {
    return apiFetch<AtendimentoJuridico>('/api/atendimentos-juridicos', { method: 'POST', body: req })
}

export function updateAtendimentoJuridico(
    id: string | number,
    req: AtendimentoJuridicoRequest,
): Promise<AtendimentoJuridico> {
    return apiFetch<AtendimentoJuridico>(`/api/atendimentos-juridicos/${id}`, { method: 'PUT', body: req })
}

export function deleteAtendimentoJuridico(id: string | number): Promise<unknown> {
    return apiFetch(`/api/atendimentos-juridicos/${id}`, { method: 'DELETE' })
}

export function addDocumentoJuridico(
    atendimentoId: string | number,
    req: DocumentoApresentadoRequest,
): Promise<AtendimentoJuridico> {
    return apiFetch<AtendimentoJuridico>(`/api/atendimentos-juridicos/${atendimentoId}/documentos`, {
        method: 'POST',
        body: req,
    })
}

export function removeDocumentoJuridico(
    atendimentoId: string | number,
    documentoId: number,
): Promise<unknown> {
    return apiFetch(`/api/atendimentos-juridicos/${atendimentoId}/documentos/${documentoId}`, {
        method: 'DELETE',
    })
}