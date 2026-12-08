export interface DocumentoFormValues {
  nome: string;
  descricao: string;
  arquivo: File | null;
}

export const INITIAL_DOCUMENTO_VALUES: DocumentoFormValues = {
  nome: '',
  descricao: '',
  arquivo: null,
};

export const DOCUMENTO_MAX_FILE_SIZE = 10 * 1024 * 1024;

export const DOCUMENTO_ALLOWED_EXTENSIONS = [
  'pdf',
  'doc',
  'docx',
  'png',
  'jpg',
  'jpeg',
];

export const DOCUMENTO_ACCEPT =
  '.pdf,.doc,.docx,.png,.jpg,.jpeg';