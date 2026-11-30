import { Stack, Typography } from '@mui/material'
import { TextArea, TextInput, SelectInput } from '../../components/fields'
import { UnifiedForm } from '../../components/forms/UnifiedForm'
import type { FormMode } from '../../components/forms/UnifiedForm'
import type { VoluntarioExterno } from '../../api/voluntariosExternos'
import {
  createVoluntarioExterno,
  updateVoluntarioExterno,
} from '../../api/voluntariosExternos'
import {
  toVoluntarioExternoRequest,
  type VoluntarioExternoFormValues,
} from './types'
import { validateVoluntarioExterno } from './voluntarioExternoValidation'

interface VoluntarioExternoFormProps {
  mode: FormMode
  voluntarioId?: number
  initialValues: VoluntarioExternoFormValues
  onSuccess?: (voluntario: VoluntarioExterno) => void
}

export function VoluntarioExternoForm({
  mode,
  voluntarioId,
  initialValues,
  onSuccess,
}: VoluntarioExternoFormProps) {
  async function handleCreate(values: VoluntarioExternoFormValues) {
    return createVoluntarioExterno(toVoluntarioExternoRequest(values))
  }

  async function handleUpdate(values: VoluntarioExternoFormValues) {
    if (voluntarioId === undefined) {
      throw new Error('ID do voluntário externo não informado.')
    }
    return updateVoluntarioExterno(
      voluntarioId,
      toVoluntarioExternoRequest(values),
    )
  }

  return (
    <UnifiedForm<VoluntarioExternoFormValues, VoluntarioExterno>
      mode={mode}
      initialValues={initialValues}
      validate={validateVoluntarioExterno}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onSuccess={onSuccess}
      renderFields={({ values, setValues, errors, disabled }) => {
        function updateField(field: keyof VoluntarioExternoFormValues, value: string) {
          setValues((previous) => ({ ...previous, [field]: value }))
        }

        return (
          <Stack spacing={2}>
            <Typography variant="h6">Dados do voluntário externo</Typography>
            <TextInput
              label="Nome"
              value={values.nome}
              onChange={(value) => updateField('nome', value)}
              error={errors.nome}
              disabled={disabled}
              required
            />
            <TextInput
              label="Contato"
              value={values.contato}
              onChange={(value) => updateField('contato', value)}
              error={errors.contato}
              disabled={disabled}
            />
            <TextInput
              label="Frequência"
              value={values.frequencia}
              onChange={(value) => updateField('frequencia', value)}
              error={errors.frequencia}
              disabled={disabled}
            />
            <SelectInput
              label="Ativo"
              value={values.ativo}
              onChange={(value) => updateField('ativo', value)}
              options={[
                { label: 'Sim', value: 'true' },
                { label: 'Não', value: 'false' },
              ]}
              error={errors.ativo}
              disabled={disabled}
              required
            />
            <TextArea
              label="Atividades"
              value={values.atividades}
              onChange={(value) => updateField('atividades', value)}
              error={errors.atividades}
              disabled={disabled}
              maxLength={2000}
            />
            <TextInput
              label="Área de atuação"
              value={values.areaAtuacao}
              onChange={(value) => updateField('areaAtuacao', value)}
              error={errors.areaAtuacao}
              disabled={disabled}
            />
          </Stack>
        )
      }}
    />
  )
}
