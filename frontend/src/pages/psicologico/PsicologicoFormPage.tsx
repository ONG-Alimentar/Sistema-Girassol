import { useEffect, useState } from 'react'
import { Button, Container, Stack, Typography } from '@mui/material'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ApiError, apiFetch } from '../../api/client'
import type { Modalidade } from '../../api/atendimentosJuridicos'
import {
    createAtendimentoPsicologico,
    getAtendimentoPsicologico,
    updateAtendimentoPsicologico,
    type AtendimentoPsicologicoRequest,
} from '../../api/atendimentosPsicologicos'
import type { PaginatedList } from '../../api/pagination'
import { LoadingState } from '../../components/common/LoadingState'
import { ErrorState } from '../../components/common/ErrorState'
import { DateInput, SelectInput, TextArea, TextInput, type SelectOption } from '../../components/fields'
import { useToast } from '../../hooks/useToast'

interface DependenteOption {
    id: number
    nome: string
}

interface FamiliaOption {
    id: number
    nome: string
    dependentes?: DependenteOption[]
}

interface UsuarioOption {
    id: number
    nome: string
}

const MODALIDADE_OPTIONS: SelectOption[] = [
    { value: 'PRESENCIAL', label: 'Presencial' },
    { value: 'REMOTO', label: 'Remoto' },
    { value: 'DOMICILIAR', label: 'Domiciliar' },
]

function toIsoDateTime(date: string, time: string): string {
    const normalizedTime = time.trim() ? time.trim().slice(0, 5) : '00:00'
    return `${date}T${normalizedTime}:00`
}

export function PsicologicoFormPage() {
    const { id } = useParams()
    const isEdit = Boolean(id)
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const { showToast } = useToast()

    const [carregando, setCarregando] = useState(true)
    const [erroCarga, setErroCarga] = useState<Error | null>(null)
    const [salvando, setSalvando] = useState(false)

    const [familias, setFamilias] = useState<FamiliaOption[]>([])
    const [usuarios, setUsuarios] = useState<UsuarioOption[]>([])

    const [familiaId, setFamiliaId] = useState('')
    const [profissionalId, setProfissionalId] = useState('')
    const [dependenteId, setDependenteId] = useState('')
    const [data, setData] = useState('')
    const [hora, setHora] = useState('09:00')
    const [dataRetorno, setDataRetorno] = useState('')
    const [horaRetorno, setHoraRetorno] = useState('09:00')
    const [modalidade, setModalidade] = useState('')
    const [descricaoDoCaso, setDescricaoDoCaso] = useState('')
    const [condicoesInvestigadas, setCondicoesInvestigadas] = useState('')
    const [diagnosticosPrevios, setDiagnosticosPrevios] = useState('')
    const [historicoSubstancias, setHistoricoSubstancias] = useState('')
    const [internacao, setInternacao] = useState('')

    const [erros, setErros] = useState<{ familia?: string; profissional?: string; data?: string }>({})

    useEffect(() => {
        let ativo = true
        async function carregar() {
            setCarregando(true)
            setErroCarga(null)
            try {
                const [listaFamilias, listaUsuarios] = await Promise.all([
                    apiFetch<PaginatedList<FamiliaOption>>('/api/familias?size=1000&sort=nome,asc'),
                    apiFetch<PaginatedList<UsuarioOption>>('/api/usuarios?size=1000&sort=nome,asc'),
                ])
                if (!ativo) return
                setFamilias(listaFamilias.content)
                setUsuarios(listaUsuarios.content)

                if (isEdit && id) {
                    const item = await getAtendimentoPsicologico(id)
                    if (!ativo) return
                    setFamiliaId(String(item.familiaId))
                    setProfissionalId(String(item.profissionalId))
                    setDependenteId(item.dependenteId ? String(item.dependenteId) : '')
                    setData(item.dataHora.slice(0, 10))
                    setHora(item.dataHora.length >= 16 ? item.dataHora.slice(11, 16) : '09:00')
                    setDataRetorno(item.dataHoraRetorno ? item.dataHoraRetorno.slice(0, 10) : '')
                    setHoraRetorno(
                        item.dataHoraRetorno && item.dataHoraRetorno.length >= 16
                            ? item.dataHoraRetorno.slice(11, 16)
                            : '09:00',
                    )
                    setModalidade(item.modalidade ?? '')
                    setDescricaoDoCaso(item.descricaoDoCaso ?? '')
                    setCondicoesInvestigadas(item.condicoesInvestigadas ?? '')
                    setDiagnosticosPrevios(item.diagnosticosPrevios ?? '')
                    setHistoricoSubstancias(item.historicoSubstancias ?? '')
                    setInternacao(item.internacao ?? '')
                } else {
                    const preFamilia = searchParams.get('familia')
                    if (preFamilia) setFamiliaId(preFamilia)
                }
            } catch (cause) {
                if (ativo) setErroCarga(cause instanceof Error ? cause : new Error('Falha ao carregar.'))
            } finally {
                if (ativo) setCarregando(false)
            }
        }
        carregar()
        return () => {
            ativo = false
        }
    }, [id, isEdit, searchParams])

    const familiaSelecionada = familias.find((f) => String(f.id) === familiaId)
    const familiaOptions: SelectOption[] = familias.map((f) => ({ value: String(f.id), label: f.nome }))
    const profissionalOptions: SelectOption[] = usuarios.map((u) => ({ value: String(u.id), label: u.nome }))
    const dependenteOptions: SelectOption[] = (familiaSelecionada?.dependentes ?? []).map((d) => ({
        value: String(d.id),
        label: d.nome,
    }))

    function handleFamiliaChange(novoId: string) {
        setFamiliaId(novoId)
        setDependenteId('')
    }

    async function handleSubmit() {
        const novosErros: typeof erros = {}
        if (!familiaId) novosErros.familia = 'Selecione a família.'
        if (!profissionalId) novosErros.profissional = 'Selecione o profissional.'
        if (!data) novosErros.data = 'Informe a data do atendimento.'
        setErros(novosErros)
        if (Object.keys(novosErros).length > 0) return

        const req: AtendimentoPsicologicoRequest = {
            familiaId: Number(familiaId),
            profissionalId: Number(profissionalId),
            dependenteId: dependenteId ? Number(dependenteId) : null,
            dataHora: toIsoDateTime(data, hora),
            dataHoraRetorno: dataRetorno ? toIsoDateTime(dataRetorno, horaRetorno) : null,
            modalidade: (modalidade as Modalidade) || null,
            descricaoDoCaso: descricaoDoCaso.trim() || null,
            condicoesInvestigadas: condicoesInvestigadas.trim() || null,
            diagnosticosPrevios: diagnosticosPrevios.trim() || null,
            historicoSubstancias: historicoSubstancias.trim() || null,
            internacao: internacao.trim() || null,
        }

        setSalvando(true)
        try {
            const salvo =
                isEdit && id
                    ? await updateAtendimentoPsicologico(id, req)
                    : await createAtendimentoPsicologico(req)
            showToast(isEdit ? 'Atendimento atualizado.' : 'Atendimento registrado.', 'success')
            navigate(`/psicologico/${salvo.id}`)
        } catch (cause) {
            showToast(
                cause instanceof ApiError ? cause.message : 'Não foi possível salvar o atendimento.',
                'error',
            )
        } finally {
            setSalvando(false)
        }
    }

    if (carregando) return <LoadingState />
    if (erroCarga) return <ErrorState message={erroCarga.message} onRetry={() => navigate(0)} />

    return (
        <Container component="main" maxWidth="md" sx={{ py: 1 }}>
            <Stack spacing={3}>
                <Button
                    variant="outlined"
                    onClick={() => navigate(isEdit && id ? `/psicologico/${id}` : '/psicologico')}
                    sx={{ alignSelf: 'flex-start' }}
                >
                    Cancelar
                </Button>

                <Typography component="h1" variant="h4">
                    {isEdit ? 'Editar atendimento psicológico' : 'Novo atendimento psicológico'}
                </Typography>

                <SelectInput
                    label="Família"
                    value={familiaId}
                    onChange={handleFamiliaChange}
                    options={familiaOptions}
                    placeholder="Selecione a família"
                    error={erros.familia}
                    required
                />

                {dependenteOptions.length > 0 && (
                    <SelectInput
                        label="Dependente atendido (opcional)"
                        value={dependenteId}
                        onChange={setDependenteId}
                        options={dependenteOptions}
                        placeholder="Responsável pela família (padrão)"
                    />
                )}

                <SelectInput
                    label="Profissional responsável"
                    value={profissionalId}
                    onChange={setProfissionalId}
                    options={profissionalOptions}
                    placeholder="Selecione o profissional"
                    error={erros.profissional}
                    required
                />

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <DateInput label="Data do atendimento" value={data} onChange={setData} error={erros.data} required />
                    <TextInput label="Hora" value={hora} onChange={setHora} placeholder="09:00" />
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <DateInput label="Data de retorno (opcional)" value={dataRetorno} onChange={setDataRetorno} />
                    <TextInput label="Hora do retorno" value={horaRetorno} onChange={setHoraRetorno} placeholder="09:00" />
                </Stack>

                <SelectInput
                    label="Modalidade (opcional)"
                    value={modalidade}
                    onChange={setModalidade}
                    options={MODALIDADE_OPTIONS}
                    placeholder="Selecione a modalidade"
                />

                <TextArea label="Descrição do caso" value={descricaoDoCaso} onChange={setDescricaoDoCaso} rows={3} />
                <TextArea
                    label="Condições investigadas"
                    value={condicoesInvestigadas}
                    onChange={setCondicoesInvestigadas}
                    rows={2}
                />
                <TextArea
                    label="Diagnósticos prévios"
                    value={diagnosticosPrevios}
                    onChange={setDiagnosticosPrevios}
                    rows={2}
                />
                <TextArea
                    label="Histórico de uso de substâncias"
                    value={historicoSubstancias}
                    onChange={setHistoricoSubstancias}
                    rows={2}
                />
                <TextArea label="Histórico de internação" value={internacao} onChange={setInternacao} rows={2} />

                <Button variant="contained" onClick={handleSubmit} disabled={salvando} sx={{ alignSelf: 'flex-start' }}>
                    {salvando ? 'Salvando…' : 'Salvar atendimento'}
                </Button>
            </Stack>
        </Container>
    )
}