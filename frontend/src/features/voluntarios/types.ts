import type { VoluntarioExterno, VoluntarioExternoRequest } from '../../api/voluntarios'

export interface VoluntarioExternoFormValues {
  nomeCompleto: string
  contato: string
  frequencia: string
  ativo: string
  atividadesDesenvolvidas: string
  areaAtuacao: string
}

export const emptyVoluntarioExternoForm: VoluntarioExternoFormValues = {
  nomeCompleto: '',
  contato: '',
  frequencia: '',
  ativo: 'true',
  atividadesDesenvolvidas: '',
  areaAtuacao: '',
}

export function toVoluntarioExternoFormValues(
  voluntario: VoluntarioExterno,
): VoluntarioExternoFormValues {
  return {
    nomeCompleto: voluntario.nomeCompleto,
    contato: voluntario.contato ?? '',
    frequencia: voluntario.frequencia ?? '',
    ativo: String(voluntario.ativo),
    atividadesDesenvolvidas: voluntario.atividadesDesenvolvidas ?? '',
    areaAtuacao: voluntario.areaAtuacao ?? '',
  }
}

export function toVoluntarioExternoRequest(
  values: VoluntarioExternoFormValues,
): VoluntarioExternoRequest {
  return {
    nomeCompleto: values.nomeCompleto.trim(),
    contato: values.contato.trim() || null,
    frequencia: values.frequencia.trim() || null,
    ativo: values.ativo === 'true',
    atividadesDesenvolvidas: values.atividadesDesenvolvidas.trim() || null,
    areaAtuacao: values.areaAtuacao.trim() || null,
  }
}
