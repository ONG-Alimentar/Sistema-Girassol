import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, renderAuthedApp } from '../../test/appRender.tsx'
import type { Permission } from '../../auth/permissions.ts'

const familia = { id: 7, nome: 'Família Pereira', dependentes: [] }
const profissional = { id: 4, nome: 'Dr. Carlos' }

const atendimento = {
    id: 18,
    familiaId: 7,
    familiaNome: 'Família Pereira',
    profissionalId: 4,
    profissionalNome: 'Dr. Carlos',
    dependenteId: null,
    dependenteNome: null,
    dataHora: '2026-04-05T10:00:00',
    dataHoraRetorno: null,
    modalidade: 'PRESENCIAL',
    descricaoDoCaso: 'Acolhimento inicial',
    condicoesInvestigadas: 'Ansiedade',
    diagnosticosPrevios: 'Nenhum diagnóstico prévio',
    historicoSubstancias: 'Nega uso',
    internacao: 'Sem histórico',
    documentos: [],
}

const page = (content: unknown[]) => ({
    content,
    page: 0,
    size: 10,
    totalElements: content.length,
    totalPages: content.length === 0 ? 0 : 1,
    first: true,
    last: true,
    sort: 'UNSORTED',
})

function mesAtualISO(dia: string): string {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${dia}`
}

async function selecionarDiaNoCalendario(label: RegExp, dia: string) {
    const group = screen.getByRole('group', { name: label })
    fireEvent.click(within(group).getByRole('button', { name: /escolha uma data/i }))
    fireEvent.click(await screen.findByRole('gridcell', { name: dia }))
}

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
})

describe('PsicologicoPage — listagem', () => {
    it('lista atendimentos psicológicos da família (?familia=) e exibe modalidade', async () => {
        const fetchMock = vi.fn((url: string) => {
            if (url.includes('/api/atendimentos-psicologicos')) {
                expect(url).toContain('familia=7')
                return jsonResponse(page([atendimento]))
            }
            return jsonResponse({}, 404)
        })

        await renderAuthedApp({
            me: { permissions: ['PSICOLOGICO:READ', 'PSICOLOGICO:CREATE'] },
            path: '/psicologico?familia=7',
            fetchHandler: fetchMock,
        })

        expect(await screen.findByRole('heading', { name: 'Atendimentos psicológicos' })).toBeInTheDocument()
        expect(await screen.findByText('Família Pereira')).toBeInTheDocument()
        expect(screen.getByText('Presencial')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /novo atendimento/i })).toBeInTheDocument()
    })

    it('oculta "Novo atendimento" sem PSICOLOGICO:CREATE', async () => {
        await renderAuthedApp({
            me: { permissions: ['PSICOLOGICO:READ'] },
            path: '/psicologico',
            fetchHandler: (url) =>
                url.includes('/api/atendimentos-psicologicos') ? jsonResponse(page([atendimento])) : jsonResponse({}, 404),
        })

        await screen.findByText('Família Pereira')
        expect(screen.queryByRole('button', { name: /novo atendimento/i })).not.toBeInTheDocument()
    })
})

describe('PsicologicoDetailPage — detalhe', () => {
    function handler(url: string, init?: RequestInit) {
        if (url.endsWith('/api/atendimentos-psicologicos/18')) {
            if (init?.method === 'DELETE') return new Response(null, { status: 204 })
            return jsonResponse(atendimento)
        }
        if (url.includes('/api/atendimentos-psicologicos')) return jsonResponse(page([]))
        return jsonResponse({}, 404)
    }

    function open(permissions: Permission[]) {
        return renderAuthedApp({ me: { permissions }, path: '/psicologico/18', fetchHandler: handler })
    }

    it('exibe dados clínicos do atendimento psicológico', async () => {
        await open(['PSICOLOGICO:READ'])
        expect(await screen.findByText('Família Pereira')).toBeInTheDocument()
        expect(screen.getByText('Dr. Carlos')).toBeInTheDocument()
        expect(screen.getByText('Ansiedade')).toBeInTheDocument()
        expect(screen.getByText('Nenhum diagnóstico prévio')).toBeInTheDocument()
    })

    it('exclui com confirmação (DELETE) e volta à listagem', async () => {
        await open(['PSICOLOGICO:READ', 'PSICOLOGICO:DELETE'])
        fireEvent.click(await screen.findByRole('button', { name: 'Excluir' }))
        const dialog = await screen.findByRole('dialog')
        fireEvent.click(within(dialog).getByRole('button', { name: 'Excluir' }))
        await waitFor(() => expect(window.location.pathname).toBe('/Sistema-Girassol/psicologico'))
    })
})

describe('PsicologicoFormPage — criação', () => {
    it('pré-seleciona a família do ?familia= e envia POST', async () => {
        let posted: unknown
        const fetchMock = vi.fn((url: string, init?: RequestInit) => {
            if (url.includes('/api/familias')) return jsonResponse(page([familia]))
            if (url.includes('/api/usuarios')) return jsonResponse(page([profissional]))
            if (url.endsWith('/api/atendimentos-psicologicos') && init?.method === 'POST') {
                posted = JSON.parse(String(init.body))
                return jsonResponse({ ...atendimento, id: 99 }, 201)
            }
            return jsonResponse({}, 404)
        })

        await renderAuthedApp({
            me: { permissions: ['PSICOLOGICO:CREATE', 'PSICOLOGICO:READ'] },
            path: '/psicologico/novo?familia=7',
            fetchHandler: fetchMock,
        })

        expect(await screen.findByRole('heading', { name: 'Novo atendimento psicológico' })).toBeInTheDocument()
        await waitFor(() => expect(screen.getByText('Família Pereira')).toBeInTheDocument())

        const comboboxes = screen.getAllByRole('combobox')
        fireEvent.mouseDown(comboboxes[1])
        fireEvent.click(await screen.findByRole('option', { name: 'Dr. Carlos' }))

        await selecionarDiaNoCalendario(/data do atendimento/i, '12')

        fireEvent.click(screen.getByRole('button', { name: 'Salvar atendimento' }))

        await waitFor(() => expect(posted).toBeDefined())
        expect(posted).toMatchObject({
            familiaId: 7,
            profissionalId: 4,
            dataHora: `${mesAtualISO('12')}T09:00:00`,
        })
        await waitFor(() => expect(window.location.pathname).toBe('/Sistema-Girassol/psicologico/99'))
    })
})