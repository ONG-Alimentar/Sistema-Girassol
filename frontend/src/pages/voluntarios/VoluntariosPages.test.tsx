import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, renderAuthedApp } from '../../test/appRender'

const volunteer = {
  id: 8,
  nomeCompleto: 'Ana Maria Silva',
  contato: '(53) 99999-9999',
  frequencia: 'Semanal',
  ativo: true,
  atividadesDesenvolvidas: 'Preparo de refeições',
  areaAtuacao: 'Cozinha',
  atualizadoEm: '2026-12-01T10:30:00',
}

const page = (content: unknown[]) => ({
  content, page: 0, size: 10, totalElements: content.length,
  totalPages: content.length === 0 ? 0 : 1, first: true, last: true, sort: 'UNSORTED',
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('Módulo de voluntários externos', () => {
  it('lista com busca e data de atualização, e percorre detalhe, edição e exclusão confirmada', async () => {
    let current: typeof volunteer | null = volunteer
    const fetchHandler = vi.fn((url: string, init?: RequestInit) => {
      if (url.includes('/api/voluntarios-externos?')) {
        expect(url).toContain('page=0')
        expect(url).toContain('size=10')
        return jsonResponse(page(current ? [current] : []))
      }
      if (url.endsWith('/api/voluntarios-externos/8') && init?.method === 'PUT') {
        current = { ...volunteer, nomeCompleto: 'Ana Maria Silva Atualizada' }
        return jsonResponse(current)
      }
      if (url.endsWith('/api/voluntarios-externos/8') && init?.method === 'DELETE') {
        current = null
        return new Response(null, { status: 204 })
      }
      if (url.endsWith('/api/voluntarios-externos/8')) return jsonResponse(current)
      return jsonResponse({}, 404)
    })

    await renderAuthedApp({
      me: { permissions: ['VOL_EXTERNO:READ', 'VOL_EXTERNO:CREATE', 'VOL_EXTERNO:UPDATE', 'VOL_EXTERNO:DELETE'] },
      path: '/voluntarios',
      fetchHandler,
    })

    expect(await screen.findByRole('heading', { name: 'Voluntários externos' })).toBeInTheDocument()
    expect(await screen.findByText('Ana Maria Silva')).toBeInTheDocument()
    expect(screen.getByText('01/12/2026 10:30')).toBeInTheDocument()
    fireEvent.change(screen.getByRole('textbox', { name: 'Buscar voluntário' }), { target: { value: 'Ana' } })
    await waitFor(() => {
      expect(fetchHandler.mock.calls.some(([url]) => url.includes('q=Ana'))).toBe(true)
    })

    fireEvent.click(screen.getByRole('button', { name: 'Ver detalhes' }))
    expect(await screen.findByRole('heading', { name: 'Detalhes do voluntário externo' })).toBeInTheDocument()
    expect(await screen.findByText('Preparo de refeições')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Editar' }))
    expect(await screen.findByRole('heading', { name: 'Editar voluntário externo' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    expect(await screen.findByText('Voluntário atualizado.')).toBeInTheDocument()
    expect(await screen.findByText('Ana Maria Silva Atualizada')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Excluir' }))
    await waitFor(() => expect(window.location.pathname).toBe('/Sistema-Girassol/voluntarios'))
    expect(await screen.findByText('Nenhum voluntário encontrado')).toBeInTheDocument()
  })

  it('cadastra voluntário e envia todos os campos ao endpoint', async () => {
    let posted: unknown
    await renderAuthedApp({
      me: { permissions: ['VOL_EXTERNO:CREATE', 'VOL_EXTERNO:READ'] },
      path: '/voluntarios/novo',
      fetchHandler: (url, init) => {
        if (url.endsWith('/api/voluntarios-externos') && init?.method === 'POST') {
          posted = JSON.parse(String(init.body))
          return jsonResponse({ ...volunteer, id: 17 }, 201)
        }
        return jsonResponse({}, 404)
      },
    })

    fireEvent.change(screen.getByRole('textbox', { name: 'Nome completo' }), { target: { value: 'João Souza' } })
    fireEvent.change(screen.getByRole('textbox', { name: 'Contato' }), { target: { value: '(53) 98888-8888' } })
    fireEvent.change(screen.getByRole('textbox', { name: 'Frequência' }), { target: { value: 'Mensal' } })
    fireEvent.change(screen.getByRole('textbox', { name: 'Atividades desenvolvidas' }), { target: { value: 'Apoio' } })
    fireEvent.change(screen.getByRole('textbox', { name: 'Área de atuação' }), { target: { value: 'Eventos' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar voluntário' }))

    await waitFor(() => expect(window.location.pathname).toBe('/Sistema-Girassol/voluntarios/17'))
    expect(posted).toEqual({
      nomeCompleto: 'João Souza',
      contato: '(53) 98888-8888',
      frequencia: 'Mensal',
      ativo: true,
      atividadesDesenvolvidas: 'Apoio',
      areaAtuacao: 'Eventos',
    })
  })

  it('oculta ações para quem tem apenas leitura', async () => {
    await renderAuthedApp({
      me: { permissions: ['VOL_EXTERNO:READ'] },
      path: '/voluntarios',
      fetchHandler: (url) => {
        if (url.includes('/api/voluntarios-externos?')) return jsonResponse(page([volunteer]))
        if (url.endsWith('/api/voluntarios-externos/8')) return jsonResponse(volunteer)
        return jsonResponse({}, 404)
      },
    })
    await screen.findByText('Ana Maria Silva')
    expect(screen.queryByRole('button', { name: 'Novo voluntário' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ver detalhes' }))
    expect(await screen.findByText('Preparo de refeições')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Editar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Excluir' })).not.toBeInTheDocument()
  })

  it('bloqueia a rota de cadastro sem permissão', async () => {
    await renderAuthedApp({
      me: { permissions: ['VOL_EXTERNO:READ'] },
      path: '/voluntarios/novo',
    })
    expect(await screen.findByRole('heading', { name: /Acesso negado/ })).toBeInTheDocument()
  })
})
