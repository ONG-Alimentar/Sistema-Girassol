
import { Stack } from '@mui/material';

import {
  TextInput,
  SelectInput,
} from '../../../components/fields';

import type {
  SituacaoSocioeconomicaFormValues,
  Escolaridade,
  SituacaoEmprego,
} from '../types';

import type {
  TipoMoradia,
  Renda,
} from '../../../api/familias';

import {
  tipoMoradiaOptions,
  rendaOptions,
  escolaridadeOptions,
  situacaoEmpregoOptions,
  acessoAlimentacaoOptions,
} from '../situacaoSocioeconomicaOptions';

interface Props {
  value: SituacaoSocioeconomicaFormValues;
  onChange: (value: SituacaoSocioeconomicaFormValues) => void;
  disabled?: boolean;
}

export function SituacaoSocioeconomicaSection({
  value,
  onChange,
  disabled = false,
}: Props) {
  const updateField = (
    field: keyof SituacaoSocioeconomicaFormValues,
    fieldValue: string
  ) => {
    onChange({
      ...value,
      [field]: fieldValue,
    });
  };

  return (
    <Stack spacing={2}>
      <TextInput
        label="Profissão"
        value={value.profissao}
        onChange={(v) => updateField('profissao', v)}
        disabled={disabled}
      />

      <SelectInput
        label="Escolaridade"
        value={value.escolaridade}
        options={escolaridadeOptions}
        onChange={(v) =>
          onChange({
            ...value,
            escolaridade: v as Escolaridade | '',
          })
        }
        disabled={disabled}
      />

      <TextInput
        label="Formação"
        value={value.formacao}
        onChange={(v) => updateField('formacao', v)}
        disabled={disabled}
      />

      <SelectInput
        label="Empregado atualmente"
        value={value.situacaoEmprego}
        options={situacaoEmpregoOptions}
        onChange={(v) =>
          onChange({
            ...value,
            situacaoEmprego: v as SituacaoEmprego | '',
          })
        }
        disabled={disabled}
      />

      <SelectInput
        label="Tipo de moradia"
        value={value.tipoMoradia}
        options={tipoMoradiaOptions}
        onChange={(v) =>
          onChange({
            ...value,
            tipoMoradia: v as TipoMoradia | '',
          })
        }
        disabled={disabled}
      />

      <SelectInput
        label="Renda"
        value={value.renda}
        options={rendaOptions}
        onChange={(v) =>
          onChange({
            ...value,
            renda: v as Renda | '',
          })
        }
        disabled={disabled}
      />

      <TextInput
        label="Benefício"
        value={value.beneficio}
        onChange={(v) => updateField('beneficio', v)}
        disabled={disabled}
      />

      <SelectInput
        label="Acesso à alimentação"
        value={value.acessoAlimentacao}
        options={acessoAlimentacaoOptions}
        onChange={(v) =>
          onChange({
            ...value,
            acessoAlimentacao: v as 'sim' | 'nao' | '',
          })
        }
        disabled={disabled}
      />
    </Stack>
  );
}
