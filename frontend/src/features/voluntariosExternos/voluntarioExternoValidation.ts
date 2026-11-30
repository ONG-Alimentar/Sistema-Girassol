import type { FormErrors } from '../../api/errors'
import type { VoluntarioExternoFormValues } from './types'

export function validateVoluntarioExterno(
  values: VoluntarioExternoFormValues,
): FormErrors {
  const errors: FormErrors = {}
  if (!values.nome.trim()) {
    errors.nome = 'O nome é obrigatório.'
  }
  if (values.ativo !== 'true' && values.ativo !== 'false') {
    errors.ativo = 'Selecione se o voluntário está ativo.'
  }
  if (values.atividades.length > 2000) {
    errors.atividades = 'As atividades devem ter no máximo 2000 caracteres.'
  }
  return errors
}
