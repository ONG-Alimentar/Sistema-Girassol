import type { FormErrors } from '../../api/errors';

import {
  DOCUMENTO_ALLOWED_EXTENSIONS,
  DOCUMENTO_MAX_FILE_SIZE,
  type DocumentoFormValues,
} from './types';

export function validateDocumento(
  values: DocumentoFormValues,
  isEdit: boolean
): FormErrors {
  const errors: FormErrors = {};

  if (!values.nome.trim()) {
    errors.nome = 'Informe o nome do documento.';
  } else if (values.nome.trim().length > 255) {
    errors.nome = 'O nome deve ter até 255 caracteres.';
  }

  if (!values.arquivo) {
    if (!isEdit) {
      errors.arquivo = 'Selecione um arquivo.';
    }
  } else {
    const arquivo = values.arquivo;
    const indice = arquivo.name.lastIndexOf('.');
    const extensao = indice < 0
      ? ''
      : arquivo.name.slice(indice + 1).toLowerCase();

    if (arquivo.size === 0) {
      errors.arquivo = 'O arquivo não pode estar vazio.';
    } else if (arquivo.size > DOCUMENTO_MAX_FILE_SIZE) {
      errors.arquivo = 'O arquivo deve ter no máximo 10 MB.';
    } else if (arquivo.name.length > 255) {
      errors.arquivo = 'O nome do arquivo deve ter até 255 caracteres.';
    } else if (!DOCUMENTO_ALLOWED_EXTENSIONS.includes(extensao)) {
      errors.arquivo = 'Utilize PDF, DOC, DOCX, PNG ou JPEG.';
    }
  }

  return errors;
}