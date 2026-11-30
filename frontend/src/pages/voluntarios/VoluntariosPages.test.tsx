import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, renderAuthedApp } from '../../test/appRender'
import type { TestUser } from '../../test/appRender'

const permissions: TestUser['permissions'] = [
  'VOL_EXTERNO:READ',
  'VOL_EXTERNO:CREATE',
  'VOL_EXTERNO:UPDATE',
  'VOL_EXTERNO:DELETE',
]

function createStore() {
  const volunteers = new Map<number, Record<string, unknown>>([
    [1, {
      id: 1,
      nome: 'Ana Costa',
      contato: 'ana@example.org',
      frequencia: 'Semanal',
      ativo: true,
      atividades: 'Apoio no atendimento',
      areaAtuacao: 'Atendimento',
    }],
  ])
  let nextId = 2

  return (url: string, init?: RequestInit): Response => {
    const requestUrl = new URL(url, 'http://localhost')
    const method = init?.method ?? 'GET'
    const id = Number(requestUrl.pathname.split('/').pop())

    if (requestUrl.pathname === '/api/voluntarios-externos' && method === 'GET') {
      const query = requestUrl.searchParams.get('q')?.toLowerCase() ?? ''
      const content = [...volunteers.values()].filter((item) =>
        String(item.nome).toLowerCase().includes(query),
      )
      return jsonResponse({
        content,
        page: 0,
        size: 10,
        totalElements: content.length,
        totalPages: content.length ? 1 : 0,
        first: true,
        last: true,
        sort: 'UNSORTED',
      })
    }

    if (requestUrl.pathname === '/api/voluntarios-externos' && method === 'POST') {
      const item = { ...JSON.parse(String(init?.body)), id: nextId++ }
      volunteers.set(Number(item.id), item)
      return jsonResponse(item, 201)
    }

    if (volunteers.has(id) && method === 'GET') return jsonResponse(volunteers.get(id))
    if (volunteers.has(id) && method === 'PUT') {
      const item = { ...JSON.parse(String(init?.body)), id }
      volunteers.set(id, item)
      return jsonResponse(item)
    }
    if (volunteers.has(id) && method === 'DELETE') {
      volunteers.delete(id)
      return new Response(null, { status: 204 })
    }
    return jsonResponse({ message: 'Voluntário externo não encontrado.' }, 404)
  }
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('Módulo de voluntários externos', () => {
  it('lista, detalha, edita e exclui com confirmação', async () => {
    const fetchHandler = createStore()
    await renderAuthedApp({
      path: '/voluntarios',
      me: { id: 1, permissions },
      fetchHandler,
    })

    fireEvent.click(await screen.findByRole('button', { name: /Ana Costa/ }))
    expect(await screen.findByRole('heading', { name: 'Detalhes do voluntário externo' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Editar' }))
    const contact = await screen.findByRole('textbox', { name: 'Contato' })
    fireEvent.change(contact, { target: { value: 'ana.souza@example.org' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    expect(await screen.findByText('ana.souza@example.org')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByRole('dialog')).toHaveTextContent('Esta ação não pode ser desfeita.')
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('Nenhum voluntário encontrado')).toBeInTheDocument()
  })

  it('cadastra voluntário e mostra o horário da atualização da listagem', async () => {
    await renderAuthedApp({
      path: '/voluntarios',
      me: { id: 1, permissions },
      fetchHandler: createStore(),
    })
    expect(await screen.findByText(/Atualizada em: \d/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Novo voluntário' }))

    fireEvent.change(screen.getByRole('textbox', { name: 'Nome' }), {
      target: { value: 'Bruno Lima' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(await screen.findByText('Bruno Lima')).toBeInTheDocument()
  })

  it('oculta ações de escrita para quem só tem leitura', async () => {
    await renderAuthedApp({
      path: '/voluntarios',
      me: { id: 1, permissions: ['VOL_EXTERNO:READ'] },
      fetchHandler: createStore(),
    })
    await screen.findByRole('button', { name: /Ana Costa/ })
    expect(screen.queryByRole('button', { name: 'Novo voluntário' })).not.toBeInTheDocument()
  })
})
