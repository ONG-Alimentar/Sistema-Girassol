import type { VoluntarioExterno, VoluntarioExternoRequest } from '../../api/voluntariosExternos'

export interface VoluntarioExternoFormValues {
  nome: string
  contato: string
  frequencia: string
  ativo: string
  atividades: string
  areaAtuacao: string
}

export const emptyVoluntarioExternoForm: VoluntarioExternoFormValues = {
  nome: '',
  contato: '',
  frequencia: '',
  ativo: 'true',
  atividades: '',
  areaAtuacao: '',
}

export function toVoluntarioExternoFormValues(
  voluntario: VoluntarioExterno,
): VoluntarioExternoFormValues {
  return {
    nome: voluntario.nome,
    contato: voluntario.contato ?? '',
    frequencia: voluntario.frequencia ?? '',
    ativo: String(voluntario.ativo ?? false),
    atividades: voluntario.atividades ?? '',
    areaAtuacao: voluntario.areaAtuacao ?? '',
  }
}

export function toVoluntarioExternoRequest(
  values: VoluntarioExternoFormValues,
): VoluntarioExternoRequest {
  return {
    nome: values.nome.trim(),
    contato: values.contato.trim(),
    frequencia: values.frequencia.trim(),
    ativo: values.ativo === 'true',
    atividades: values.atividades.trim(),
    areaAtuacao: values.areaAtuacao.trim(),
  }
}
