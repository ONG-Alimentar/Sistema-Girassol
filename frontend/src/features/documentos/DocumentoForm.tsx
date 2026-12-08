import type { Dispatch, SetStateAction } from 'react';
import { Stack } from '@mui/material';

import {
  TextInput,
  TextArea,
  FileInput,
} from '../../components/fields';

import type { FormErrors } from '../../api/errors';

import {
  DOCUMENTO_ACCEPT,
  type DocumentoFormValues,
} from './types';

interface DocumentoFormProps {
  values: DocumentoFormValues;
  setValues: Dispatch<SetStateAction<DocumentoFormValues>>;
  errors: FormErrors;
  disabled: boolean;
  isEdit: boolean;
  existingFileName?: string;
}

export function DocumentoForm({
  values,
  setValues,
  errors,
  disabled,
  isEdit,
  existingFileName,
}: DocumentoFormProps) {
  return (
    <Stack spacing={2}>
      <TextInput
        label="Nome do documento"
        value={values.nome}
        onChange={(nome) =>
          setValues((previous) => ({ ...previous, nome }))
        }
        error={errors.nome}
        disabled={disabled}
        maxLength={255}
        required
      />

      <TextArea
        label="Descrição"
        value={values.descricao}
        onChange={(descricao) =>
          setValues((previous) => ({ ...previous, descricao }))
        }
        error={errors.descricao}
        disabled={disabled}
      />

      <FileInput
        label="Arquivo"
        value={values.arquivo}
        onChange={(arquivo) =>
          setValues((previous) => ({ ...previous, arquivo }))
        }
        error={errors.arquivo}
        disabled={disabled}
        required={!isEdit}
        accept={DOCUMENTO_ACCEPT}
        existingFileName={existingFileName}
        helperText="PDF, DOC, DOCX, PNG ou JPEG. Máximo de 10 MB."
      />
    </Stack>
  );
}