import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react';

import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  jsonResponse,
  renderAuthedApp,
} from '../../test/appRender';

import type { Permission } from '../../auth/permissions';
import type { DocumentoResponse } from '../../api/documentos';

const documento: DocumentoResponse = {
  id: 1,
  nome: 'Estatuto da ONG',
  descricao: 'Documento institucional',
  nomeArquivo: 'estatuto.pdf',
  contentType: 'application/pdf',
  dataUpload: '2026-12-07',
};

const permissions: Permission[] = [
  'DOCUMENTACAO:READ',
  'DOCUMENTACAO:CREATE',
  'DOCUMENTACAO:UPDATE',
  'DOCUMENTACAO:DELETE',
];

const usuario = {
  id: 1,
  nome: 'Administrador',
  email: 'admin@example.org',
  permissions,
  cargos: ['ADMINISTRADOR'],
};

function pageResponse(
  content: DocumentoResponse[] = [documento]
) {
  return jsonResponse({
    content,
    page: 0,
    size: 10,
    totalElements: content.length,
    totalPages: content.length ? 1 : 0,
    first: true,
    last: true,
    sort: 'UNSORTED',
  });
}

function documentosHandler(
  url: string,
  init?: RequestInit
): Response {
  const path = new URL(url, 'http://localhost').pathname;
  const method = init?.method ?? 'GET';

  if (path === '/api/documentos' && method === 'GET') {
    return pageResponse();
  }

  if (path === '/api/documentos/1' && method === 'GET') {
    return jsonResponse(documento);
  }

  if (
    path === '/api/documentos/1/download' &&
    method === 'GET'
  ) {
    return new Response('conteúdo do arquivo', {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
      },
    });
  }

  if (path === '/api/documentos' && method === 'POST') {
    return jsonResponse(documento, 201);
  }

  if (path === '/api/documentos/1' && method === 'PUT') {
    return jsonResponse({
      ...documento,
      nome: 'Estatuto atualizado',
    });
  }

  if (path === '/api/documentos/1' && method === 'DELETE') {
    return new Response(null, { status: 204 });
  }

  return jsonResponse({
    message: 'Documento não encontrado.',
  }, 404);
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('Módulo de Documentação', () => {

  it('exibe a listagem de documentos', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao',
      fetchHandler: documentosHandler,
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Documentação',
      })
    ).toBeInTheDocument();

    expect(
      await screen.findByText(documento.nome)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Adicionar novo',
      })
    ).toBeInTheDocument();
  });

  it('navega da listagem para os detalhes', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao',
      fetchHandler: documentosHandler,
    });

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Ver detalhes',
      })
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Detalhes do documento',
      })
    ).toBeInTheDocument();

    expect(
      await screen.findByText(documento.nome)
    ).toBeInTheDocument();

    expect(window.location.pathname).toBe(
      '/Sistema-Girassol/documentacao/1'
    );
  });

  it('abre diretamente os detalhes de um documento', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao/1',
      fetchHandler: documentosHandler,
    });

    expect(
      await screen.findByText(documento.nome)
    ).toBeInTheDocument();

    expect(
      screen.getByText(documento.descricao!)
    ).toBeInTheDocument();

    expect(
      screen.getByText('07/12/2026')
    ).toBeInTheDocument();

    expect(
      screen.getByText(documento.nomeArquivo)
    ).toBeInTheDocument();
  });

  it('apresenta o estado de documento não encontrado', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao/999',
      fetchHandler: documentosHandler,
    });

    expect(
      await screen.findByText('Registro não encontrado')
    ).toBeInTheDocument();
  });

  it('abre o formulário de cadastro pela listagem', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao',
      fetchHandler: documentosHandler,
    });

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Adicionar novo',
      })
    );

    expect(
      await screen.findByRole('heading', {
        name: /novo documento|cadastrar documento/i,
      })
    ).toBeInTheDocument();

    expect(window.location.pathname).toBe(
      '/Sistema-Girassol/documentacao/novo'
    );
  });

  it('valida os campos obrigatórios no cadastro', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao/novo',
      fetchHandler: documentosHandler,
    });

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Salvar',
      })
    );

    expect(
      await screen.findByText('Informe o nome do documento.')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Selecione um arquivo.')
    ).toBeInTheDocument();

    expect(fetch).not.toHaveBeenCalledWith(
      expect.stringContaining('/api/documentos'),
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('cadastra documento utilizando FormData', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao/novo',
      fetchHandler: documentosHandler,
    });

    fireEvent.change(
      await screen.findByLabelText(/nome do documento/i),
      {
        target: { value: documento.nome },
      }
    );

    fireEvent.change(
      screen.getByLabelText('Descrição'),
      {
        target: { value: documento.descricao },
      }
    );

    const arquivo = new File(
      ['conteúdo de teste'],
      'estatuto.pdf',
      { type: 'application/pdf' }
    );

    fireEvent.change(
      screen.getByLabelText(/arquivo/i, {
        selector: 'input[type="file"]',
      }),
      {
        target: { files: [arquivo] },
      }
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Salvar' })
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/documentos'),
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
          credentials: 'include',
        })
      );
    });

    const request = vi.mocked(fetch).mock.calls.find(
      ([, init]) => init?.method === 'POST'
    );

    const body = request?.[1]?.body as FormData;

    expect(body.get('dados')).toBeInstanceOf(Blob);
    expect(body.get('arquivo')).toBeInstanceOf(File);

    expect(
      (body.get('arquivo') as File).name
    ).toBe('estatuto.pdf');

    expect(
      (body.get('dados') as Blob).type
    ).toBe('application/json');

    expect(
      await screen.findByRole('heading', {
        name: 'Detalhes do documento',
      })
    ).toBeInTheDocument();
  });

  it('carrega os valores existentes no formulário de edição', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao/1/editar',
      fetchHandler: documentosHandler,
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Editar documento',
      })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/nome do documento/i)
    ).toHaveValue(documento.nome);

    expect(
      screen.getByLabelText('Descrição')
    ).toHaveValue(documento.descricao);

    expect(
      screen.getByText('estatuto.pdf')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Arquivo atual')
    ).toBeInTheDocument();
  });

  it('permite editar sem substituir o arquivo', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao/1/editar',
      fetchHandler: documentosHandler,
    });

    fireEvent.change(
      await screen.findByLabelText(/nome do documento/i),
      {
        target: { value: 'Estatuto atualizado' },
      }
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Salvar' })
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/documentos/1'),
        expect.objectContaining({
          method: 'PUT',
          body: expect.any(FormData),
        })
      );
    });

    const request = vi.mocked(fetch).mock.calls.find(
      ([, init]) => init?.method === 'PUT'
    );

    const body = request?.[1]?.body as FormData;

    expect(body.has('dados')).toBe(true);
    expect(body.has('arquivo')).toBe(false);
  });

  it('permite editar substituindo o arquivo', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao/1/editar',
      fetchHandler: documentosHandler,
    });

    await screen.findByRole('heading', {
      name: 'Editar documento',
    });

    const arquivo = new File(
      ['novo conteúdo'],
      'novo.pdf',
      { type: 'application/pdf' }
    );

    fireEvent.change(
      screen.getByLabelText(/arquivo/i, {
        selector: 'input[type="file"]',
      }),
      {
        target: { files: [arquivo] },
      }
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Salvar' })
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/documentos/1'),
        expect.objectContaining({
          method: 'PUT',
          body: expect.any(FormData),
        })
      );
    });

    const request = vi.mocked(fetch).mock.calls.find(
      ([, init]) => init?.method === 'PUT'
    );

    const body = request?.[1]?.body as FormData;

    expect(body.has('arquivo')).toBe(true);

    expect(
      (body.get('arquivo') as File).name
    ).toBe('novo.pdf');
  });

  it('realiza o download do documento', async () => {
    const createObjectURL = vi.fn(() => 'blob:documento');
    const revokeObjectURL = vi.fn();

    vi.stubGlobal('URL', Object.assign(
      class extends URL {},
      {
        createObjectURL,
        revokeObjectURL,
      }
    ));

    const click = vi.spyOn(
      HTMLAnchorElement.prototype,
      'click'
    ).mockImplementation(() => {});

    await renderAuthedApp({
      me: usuario,
      path: '/documentacao/1',
      fetchHandler: documentosHandler,
    });

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Baixar',
      })
    );

    await waitFor(() => {
      expect(createObjectURL).toHaveBeenCalledWith(
        expect.any(Blob)
      );

      expect(click).toHaveBeenCalled();
    });

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/documentos/1/download'),
      expect.objectContaining({
        credentials: 'include',
      })
    );
  });

  it('solicita confirmação antes de excluir', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao/1',
      fetchHandler: documentosHandler,
    });

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Excluir',
      })
    );

    const dialog = await screen.findByRole('dialog');

    expect(
      within(dialog).getByText('Excluir documento')
    ).toBeInTheDocument();

    expect(fetch).not.toHaveBeenCalledWith(
      expect.stringContaining('/api/documentos/1'),
      expect.objectContaining({
        method: 'DELETE',
      })
    );
  });

  it('exclui o documento após confirmação', async () => {
    await renderAuthedApp({
      me: usuario,
      path: '/documentacao/1',
      fetchHandler: documentosHandler,
    });

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Excluir',
      })
    );

    const dialog = await screen.findByRole('dialog');

    fireEvent.click(
      within(dialog).getByRole('button', {
        name: 'Excluir',
      })
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/documentos/1'),
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Documentação',
      })
    ).toBeInTheDocument();
  });

  it('oculta o cadastro para usuário com permissão somente de leitura', async () => {
    await renderAuthedApp({
      me: {
        ...usuario,
        permissions: ['DOCUMENTACAO:READ'],
      },
      path: '/documentacao',
      fetchHandler: documentosHandler,
    });

    await screen.findByText(documento.nome);

    expect(
      screen.queryByRole('button', {
        name: 'Adicionar novo',
      })
    ).not.toBeInTheDocument();
  });

  it('oculta edição e exclusão para usuário com permissão somente de leitura', async () => {
    await renderAuthedApp({
      me: {
        ...usuario,
        permissions: ['DOCUMENTACAO:READ'],
      },
      path: '/documentacao/1',
      fetchHandler: documentosHandler,
    });

    expect(
      await screen.findByRole('button', {
        name: 'Baixar',
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: 'Editar',
      })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: 'Excluir',
      })
    ).not.toBeInTheDocument();
  });

  it.each([
    '/documentacao',
    '/documentacao/novo',
    '/documentacao/1',
    '/documentacao/1/editar',
  ])('bloqueia acesso sem permissão à rota %s', async (path) => {
    await renderAuthedApp({
      me: {
        ...usuario,
        permissions: [],
      },
      path,
      fetchHandler: documentosHandler,
    });

    await waitFor(() => {
      expect(window.location.pathname).toBe(
        '/Sistema-Girassol/403'
      );
    });

    expect(fetch).not.toHaveBeenCalledWith(
      expect.stringContaining('/api/documentos'),
      expect.anything()
    );
  });

  it('protege o módulo quando não há sessão autenticada', async () => {
    await renderAuthedApp({
      me: null,
      path: '/documentacao',
    });

    expect(
      await screen.findByRole('button', {
        name: /entrar/i,
      })
    ).toBeInTheDocument();
  });
});