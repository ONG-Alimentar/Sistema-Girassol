import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, renderAuthedApp } from '../../test/appRender.tsx'
import type { Permission } from '../../auth/permissions.ts'

const familia = { id: 7, nome: 'Família Silva', dependentes: [] }
const profissional = { id: 3, nome: 'Dra. Ana' }

const atendimento = {
    id: 12,
    familiaId: 7,
    familiaNome: 'Família Silva',
    profissionalId: 3,
    profissionalNome: 'Dra. Ana',
    dependenteId: null,
    dependenteNome: null,
    dataHora: '2026-03-10T14:00:00',
    dataHoraRetorno: null,
    modalidade: 'PRESENCIAL',
    descricaoDoCaso: 'Relato inicial',
    bens: 'Imóvel residencial',
    partesEnvolvidas: 'Parte X',
    orientacaoJuridica: 'Orientação sobre guarda',
    encaminhamento: 'Defensoria Pública',
    documentos: [
        {
            id: 40,
            tipoDocumento: 'RG',
            nomeDocumento: 'rg_silva.pdf',
            caminhoStorage: 'atendimentos/juridicos/rg_silva.pdf',
            contentType: 'application/pdf',
            tamanhoBytes: 1024,
            dataUpload: '2026-03-10T14:05:00',
        },
    ],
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

describe('JuridicoPage — listagem', () => {
    it('lista atendimentos jurídicos da família (?familia=) e exibe badges', async () => {
        const fetchMock = vi.fn((url: string) => {
            if (url.includes('/api/atendimentos-juridicos')) {
                expect(url).toContain('familia=7')
                return jsonResponse(page([atendimento]))
            }
            return jsonResponse({}, 404)
        })

        await renderAuthedApp({
            me: { permissions: ['JURIDICO:READ', 'JURIDICO:CREATE'] },
            path: '/juridico?familia=7',
            fetchHandler: fetchMock,
        })

        expect(await screen.findByRole('heading', { name: 'Atendimentos jurídicos' })).toBeInTheDocument()
        expect(await screen.findByText('Família Silva')).toBeInTheDocument()
        expect(screen.getByText('Presencial')).toBeInTheDocument()
        expect(screen.getByText('1 doc')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /novo atendimento/i })).toBeInTheDocument()
    })

    it('oculta "Novo atendimento" sem JURIDICO:CREATE', async () => {
        await renderAuthedApp({
            me: { permissions: ['JURIDICO:READ'] },
            path: '/juridico',
            fetchHandler: (url) =>
                url.includes('/api/atendimentos-juridicos') ? jsonResponse(page([atendimento])) : jsonResponse({}, 404),
        })

        await screen.findByText('Família Silva')
        expect(screen.queryByRole('button', { name: /novo atendimento/i })).not.toBeInTheDocument()
    })
})

describe('JuridicoDetailPage — detalhe e documentos', () => {
    function handler(url: string, init?: RequestInit) {
        if (url.endsWith('/api/atendimentos-juridicos/12/documentos') && init?.method === 'POST') {
            return jsonResponse(
                {
                    ...atendimento,
                    documentos: [
                        ...atendimento.documentos,
                        {
                            id: 41,
                            tipoDocumento: 'CPF',
                            nomeDocumento: 'cpf.pdf',
                            caminhoStorage: 'docs/cpf.pdf',
                            contentType: 'application/pdf',
                            tamanhoBytes: null,
                            dataUpload: '2026-03-10T14:10:00',
                        },
                    ],
                },
                201,
            )
        }
        if (url.endsWith('/api/atendimentos-juridicos/12')) {
            if (init?.method === 'DELETE') return new Response(null, { status: 204 })
            return jsonResponse(atendimento)
        }
        if (url.includes('/api/atendimentos-juridicos')) return jsonResponse(page([]))
        return jsonResponse({}, 404)
    }

    function open(permissions: Permission[]) {
        return renderAuthedApp({ me: { permissions }, path: '/juridico/12', fetchHandler: handler })
    }

    it('exibe dados do atendimento e documentos apresentados', async () => {
        await open(['JURIDICO:READ'])
        expect(await screen.findByText('Família Silva')).toBeInTheDocument()
        expect(screen.getByText('Dra. Ana')).toBeInTheDocument()
        expect(screen.getByText('Orientação sobre guarda')).toBeInTheDocument()
        expect(screen.getByText(/RG — rg_silva\.pdf/)).toBeInTheDocument()
    })

    it('exclui com confirmação (DELETE) e volta à listagem', async () => {
        await open(['JURIDICO:READ', 'JURIDICO:DELETE'])
        fireEvent.click(await screen.findByRole('button', { name: 'Excluir' }))
        const dialog = await screen.findByRole('dialog')
        fireEvent.click(within(dialog).getByRole('button', { name: 'Excluir' }))
        await waitFor(() => expect(window.location.pathname).toBe('/Sistema-Girassol/juridico'))
    })
})

describe('JuridicoFormPage — criação', () => {
    it('pré-seleciona a família do ?familia= e envia POST', async () => {
        let posted: unknown
        const fetchMock = vi.fn((url: string, init?: RequestInit) => {
            if (url.includes('/api/familias')) return jsonResponse(page([familia]))
            if (url.includes('/api/usuarios')) return jsonResponse(page([profissional]))
            if (url.endsWith('/api/atendimentos-juridicos') && init?.method === 'POST') {
                posted = JSON.parse(String(init.body))
                return jsonResponse({ ...atendimento, id: 99 }, 201)
            }
            return jsonResponse({}, 404)
        })

        await renderAuthedApp({
            me: { permissions: ['JURIDICO:CREATE', 'JURIDICO:READ'] },
            path: '/juridico/novo?familia=7',
            fetchHandler: fetchMock,
        })

        expect(await screen.findByRole('heading', { name: 'Novo atendimento jurídico' })).toBeInTheDocument()
        await waitFor(() => expect(screen.getByText('Família Silva')).toBeInTheDocument())

        const comboboxes = screen.getAllByRole('combobox')
        fireEvent.mouseDown(comboboxes[1])
        fireEvent.click(await screen.findByRole('option', { name: 'Dra. Ana' }))

        await selecionarDiaNoCalendario(/data do atendimento/i, '15')

        fireEvent.click(screen.getByRole('button', { name: 'Salvar atendimento' }))

        await waitFor(() => expect(posted).toBeDefined())
        expect(posted).toMatchObject({
            familiaId: 7,
            profissionalId: 3,
            dataHora: `${mesAtualISO('15')}T09:00:00`,
        })
        await waitFor(() => expect(window.location.pathname).toBe('/Sistema-Girassol/juridico/99'))
    })
})