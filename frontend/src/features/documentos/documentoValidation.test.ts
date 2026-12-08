import { describe, expect, it } from 'vitest';

import { validateDocumento } from './documentoValidation';

import {
  INITIAL_DOCUMENTO_VALUES,
  DOCUMENTO_MAX_FILE_SIZE,
  DOCUMENTO_ALLOWED_EXTENSIONS,
  type DocumentoFormValues,
} from './types';

function validValues(
  overrides: Partial<DocumentoFormValues> = {}
): DocumentoFormValues {
  return {
    nome: 'Estatuto da ONG',
    descricao: '',
    arquivo: new File(
      ['conteúdo de teste'],
      'estatuto.pdf',
      { type: 'application/pdf' }
    ),
    ...overrides,
  };
}

describe('Validação do formulário de documentos', () => {
  it('rejeita um formulário de cadastro vazio', () => {
    const errors = validateDocumento(
      INITIAL_DOCUMENTO_VALUES,
      false
    );

    expect(errors.nome).toBeDefined();
    expect(errors.arquivo).toBeDefined();
  });

  it('aceita um cadastro válido sem descrição', () => {
    expect(
      validateDocumento(validValues(), false)
    ).toEqual({});
  });

  it('rejeita nome composto apenas por espaços', () => {
    const errors = validateDocumento(
      validValues({ nome: '   ' }),
      false
    );

    expect(errors.nome).toBeDefined();
  });

  it('rejeita nome com mais de 255 caracteres', () => {
    const errors = validateDocumento(
      validValues({ nome: 'a'.repeat(256) }),
      false
    );

    expect(errors.nome).toBeDefined();
  });

  it('aceita nome com exatamente 255 caracteres', () => {
    expect(
      validateDocumento(
        validValues({ nome: 'a'.repeat(255) }),
        false
      )
    ).toEqual({});
  });

  it('exige arquivo no cadastro', () => {
    const errors = validateDocumento(
      validValues({ arquivo: null }),
      false
    );

    expect(errors.arquivo).toBeDefined();
  });

  it('permite edição sem substituir o arquivo', () => {
    expect(
      validateDocumento(
        validValues({ arquivo: null }),
        true
      )
    ).toEqual({});
  });

  it('rejeita arquivo vazio', () => {
    const arquivo = new File([], 'documento.pdf');

    const errors = validateDocumento(
      validValues({ arquivo }),
      false
    );

    expect(errors.arquivo).toBeDefined();
  });

  it('rejeita arquivo maior que 10 MB', () => {
    const arquivo = new File(
      [new Uint8Array(DOCUMENTO_MAX_FILE_SIZE + 1)],
      'documento.pdf'
    );

    const errors = validateDocumento(
      validValues({ arquivo }),
      false
    );

    expect(errors.arquivo).toBeDefined();
  });

  it('aceita arquivo com exatamente 10 MB', () => {
    const arquivo = new File(
      [new Uint8Array(DOCUMENTO_MAX_FILE_SIZE)],
      'documento.pdf'
    );

    expect(
      validateDocumento(validValues({ arquivo }), false)
    ).toEqual({});
  });

  it.each(DOCUMENTO_ALLOWED_EXTENSIONS)(
    'aceita arquivo com extensão %s',
    (extensao) => {
      const arquivo = new File(
        ['conteúdo'],
        `documento.${extensao}`
      );

      expect(
        validateDocumento(validValues({ arquivo }), false)
      ).toEqual({});
    }
  );

  it.each(['txt', 'zip', 'exe', 'html'])(
    'rejeita arquivo com extensão %s',
    (extensao) => {
      const arquivo = new File(
        ['conteúdo'],
        `documento.${extensao}`
      );

      const errors = validateDocumento(
        validValues({ arquivo }),
        false
      );

      expect(errors.arquivo).toBeDefined();
    }
  );

  it('aceita extensão em letras maiúsculas', () => {
    const arquivo = new File(
      ['conteúdo'],
      'documento.PDF'
    );

    expect(
      validateDocumento(validValues({ arquivo }), false)
    ).toEqual({});
  });

  it('rejeita arquivo sem extensão', () => {
    const arquivo = new File(
      ['conteúdo'],
      'documento'
    );

    const errors = validateDocumento(
      validValues({ arquivo }),
      false
    );

    expect(errors.arquivo).toBeDefined();
  });

  it('rejeita nome de arquivo maior que 255 caracteres', () => {
    const arquivo = new File(
      ['conteúdo'],
      `${'a'.repeat(256)}.pdf`
    );

    const errors = validateDocumento(
      validValues({ arquivo }),
      false
    );

    expect(errors.arquivo).toBeDefined();
  });

  it('valida também o novo arquivo enviado na edição', () => {
    const arquivo = new File(
      ['conteúdo'],
      'documento.txt'
    );

    const errors = validateDocumento(
      validValues({ arquivo }),
      true
    );

    expect(errors.arquivo).toBeDefined();
  });
});