import { Stack } from '@mui/material'
import { createVoluntarioExterno, updateVoluntarioExterno } from '../../api/voluntarios'
import { SelectInput, TextArea, TextInput } from '../../components/fields'
import type { SelectOption } from '../../components/fields'
import { UnifiedForm } from '../../components/forms/UnifiedForm'
import type { FormMode } from '../../components/forms/UnifiedForm'
import type { VoluntarioExterno } from '../../api/voluntarios'
import { emptyVoluntarioExternoForm, toVoluntarioExternoRequest } from './types'
import type { VoluntarioExternoFormValues } from './types'
import { validateVoluntarioExterno } from './voluntarioValidation'

const statusOptions: SelectOption[] = [
  { value: 'true', label: 'Ativo' },
  { value: 'false', label: 'Inativo' },
]

interface VoluntarioExternoFormProps {
  mode: FormMode
  id?: number
  initialValues?: VoluntarioExternoFormValues
  onSuccess: (voluntario: VoluntarioExterno) => void
}

export function VoluntarioExternoForm({
  mode,
  id,
  initialValues = emptyVoluntarioExternoForm,
  onSuccess,
}: VoluntarioExternoFormProps) {
  async function create(values: VoluntarioExternoFormValues) {
    return createVoluntarioExterno(toVoluntarioExternoRequest(values))
  }

  async function update(values: VoluntarioExternoFormValues) {
    if (id === undefined) throw new Error('ID do voluntário externo não informado.')
    return updateVoluntarioExterno(id, toVoluntarioExternoRequest(values))
  }

  return (
    <UnifiedForm<VoluntarioExternoFormValues, VoluntarioExterno>
      mode={mode}
      initialValues={initialValues}
      validate={validateVoluntarioExterno}
      onCreate={create}
      onUpdate={update}
      onSuccess={onSuccess}
      submitLabel={mode === 'create' ? 'Cadastrar voluntário' : 'Salvar alterações'}
      renderFields={({ values, setValues, errors, disabled }) => (
        <Stack spacing={2}>
          <TextInput
            label="Nome completo"
            value={values.nomeCompleto}
            onChange={(nomeCompleto) => setValues((prev) => ({ ...prev, nomeCompleto }))}
            error={errors.nomeCompleto}
            disabled={disabled}
            required
            maxLength={255}
          />
          <TextInput
            label="Contato"
            value={values.contato}
            onChange={(contato) => setValues((prev) => ({ ...prev, contato }))}
            error={errors.contato}
            disabled={disabled}
            maxLength={255}
          />
          <TextInput
            label="Frequência"
            value={values.frequencia}
            onChange={(frequencia) => setValues((prev) => ({ ...prev, frequencia }))}
            error={errors.frequencia}
            disabled={disabled}
            maxLength={255}
          />
          <SelectInput
            label="Status"
            value={values.ativo}
            onChange={(ativo) => setValues((prev) => ({ ...prev, ativo }))}
            options={statusOptions}
            error={errors.ativo}
            disabled={disabled}
            required
          />
          <TextArea
            label="Atividades desenvolvidas"
            value={values.atividadesDesenvolvidas}
            onChange={(atividadesDesenvolvidas) => setValues((prev) => ({ ...prev, atividadesDesenvolvidas }))}
            error={errors.atividadesDesenvolvidas}
            disabled={disabled}
            rows={3}
          />
          <TextArea
            label="Área de atuação"
            value={values.areaAtuacao}
            onChange={(areaAtuacao) => setValues((prev) => ({ ...prev, areaAtuacao }))}
            error={errors.areaAtuacao}
            disabled={disabled}
            rows={3}
          />
        </Stack>
      )}
    />
  )
}
