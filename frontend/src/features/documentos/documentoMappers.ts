import type {
  DocumentoRequest,
  DocumentoResponse,
} from '../../api/documentos';

import type { DocumentoFormValues } from './types';

export function toFormValues(
  documento: DocumentoResponse
): DocumentoFormValues {
  return {
    nome: documento.nome,
    descricao: documento.descricao ?? '',
    arquivo: null,
  };
}

export function toRequest(
  values: DocumentoFormValues
): DocumentoRequest {
  return {
    nome: values.nome.trim(),
    descricao: values.descricao.trim() || null,
  };
}