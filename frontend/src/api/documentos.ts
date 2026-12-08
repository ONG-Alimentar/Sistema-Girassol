import { apiFetch } from './client'

export interface DocumentoRequest {
  nome: string
  descricao?: string | null
}

export interface DocumentoResponse {
  id: number
  nome: string
  descricao: string | null
  nomeArquivo: string
  contentType: string
  dataUpload: string
}

export interface DocumentoListParams {
  q?: string
  page?: number
  size?: number
  sort?: string
}

const BASE_PATH = '/api/documentos'

function criarFormData(
  data: DocumentoRequest,
  arquivo?: File | null
): FormData {
  const formData = new FormData()

  formData.append(
    'dados',
    new Blob(
      [JSON.stringify(data)],
      { type: 'application/json' }
    )
  )

  if (arquivo) {
    formData.append('arquivo', arquivo)
  }

  return formData
}

export function getDocumento(
  id: number
): Promise<DocumentoResponse> {
  return apiFetch<DocumentoResponse>(`${BASE_PATH}/${id}`)
}

export function createDocumento(
  data: DocumentoRequest,
  arquivo: File
): Promise<DocumentoResponse> {
  return apiFetch<DocumentoResponse>(BASE_PATH, {
    method: 'POST',
    body: criarFormData(data, arquivo),
  })
}

export function updateDocumento(
  id: number,
  data: DocumentoRequest,
  arquivo?: File | null
): Promise<DocumentoResponse> {
  return apiFetch<DocumentoResponse>(`${BASE_PATH}/${id}`, {
    method: 'PUT',
    body: criarFormData(data, arquivo),
  })
}

export function deleteDocumento(
  id: number
): Promise<void> {
  return apiFetch<void>(`${BASE_PATH}/${id}`, {
    method: 'DELETE',
  })
}

export function downloadDocumento(
  id: number
): Promise<Blob> {
  return apiFetch<Blob>(`${BASE_PATH}/${id}/download`, {
    responseType: 'blob',
  })
}