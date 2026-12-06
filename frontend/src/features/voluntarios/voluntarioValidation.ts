import type { FormErrors } from '../../api/errors'
import type { VoluntarioExternoFormValues } from './types'

export function validateVoluntarioExterno(values: VoluntarioExternoFormValues): FormErrors {
  const errors: FormErrors = {}
  if (!values.nomeCompleto.trim()) errors.nomeCompleto = 'Informe o nome completo.'
  if (values.ativo !== 'true' && values.ativo !== 'false') errors.ativo = 'Selecione o status.'
  return errors
}
