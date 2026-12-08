import { useState } from 'react'
import {
    Box,
    Button,
    Container,
    Divider,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Paper,
    Stack,
    Typography,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon from '@mui/icons-material/Add'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import type { Modalidade } from '../../api/atendimentosJuridicos'
import {
    addDocumentoPsicologico,
    deleteAtendimentoPsicologico,
    getDocumentoPsicologicoArquivoUrl,
    removeDocumentoPsicologico,
    type AtendimentoPsicologico,
} from '../../api/atendimentosPsicologicos'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailView, type DetailField } from '../../components/common/DetailView'
import { TextInput } from '../../components/fields'
import { useAuth } from '../../auth/useAuth'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'

const MODALIDADE_LABELS: Record<Modalidade, string> = {
    PRESENCIAL: 'Presencial',
    ONLINE: 'Online',
}

function formatDateTime(value: unknown): string {
    if (typeof value !== 'string' || !value) return '—'
    const datePart = value.slice(0, 10).split('-').reverse().join('/')
    const timePart = value.length >= 16 ? ` às ${value.slice(11, 16)}` : ''
    return `${datePart}${timePart}`
}

const fields: DetailField<AtendimentoPsicologico>[] = [
    { field: 'familiaNome', label: 'Família' },
    { field: 'dependenteNome', label: 'Dependente atendido', render: (v) => (v as string) || '—' },
    { field: 'profissionalNome', label: 'Profissional' },
    { field: 'dataHora', label: 'Data e hora', render: formatDateTime },
    { field: 'dataHoraRetorno', label: 'Retorno previsto', render: formatDateTime },
    {
        field: 'modalidade',
        label: 'Modalidade',
        render: (v) => (v ? MODALIDADE_LABELS[v as Modalidade] ?? String(v) : '—'),
    },
    { field: 'descricaoDoCaso', label: 'Descrição do caso', render: (v) => (v as string) || '—' },
    { field: 'condicoesInvestigadas', label: 'Condições investigadas', render: (v) => (v as string) || '—' },
    { field: 'diagnosticosPrevios', label: 'Diagnósticos prévios', render: (v) => (v as string) || '—' },
    { field: 'historicoSubstancias', label: 'Histórico de substâncias', render: (v) => (v as string) || '—' },
    { field: 'internacao', label: 'Internação', render: (v) => (v as string) || '—' },
]

export function PsicologicoDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { can } = useAuth()
    const { showToast } = useToast()
    const { confirm, confirmDialogProps } = useConfirm()

    const [refreshKey, setRefreshKey] = useState(0)
    const [mostrandoFormDoc, setMostrandoFormDoc] = useState(false)
    const [salvandoDoc, setSalvandoDoc] = useState(false)
    const [tipoDocumento, setTipoDocumento] = useState('')
    const [arquivo, setArquivo] = useState<File | null>(null)

    async function handleExcluir(atendimento: AtendimentoPsicologico) {
        const ok = await confirm({
            title: 'Excluir atendimento psicológico',
            message: `Excluir o atendimento psicológico de ${atendimento.familiaNome}? Esta ação não pode ser desfeita.`,
            confirmText: 'Excluir',
            color: 'error',
        })
        if (!ok) return

        try {
            await deleteAtendimentoPsicologico(atendimento.id)
            showToast('Atendimento excluído.', 'success')
            navigate('/psicologico')
        } catch (cause) {
            showToast(
                cause instanceof ApiError ? cause.message : 'Não foi possível excluir o atendimento.',
                'error',
            )
        }
    }

    async function handleAdicionarDocumento(atendimentoId: number) {
        if (!tipoDocumento.trim() || !arquivo) {
            showToast('Selecione um arquivo e informe o tipo do documento.', 'error')
            return
        }
        setSalvandoDoc(true)
        try {
            await addDocumentoPsicologico(atendimentoId, arquivo, tipoDocumento.trim())
            showToast('Documento anexado.', 'success')
            setTipoDocumento('')
            setArquivo(null)
            setMostrandoFormDoc(false)
            setRefreshKey((k) => k + 1)
        } catch (cause) {
            showToast(
                cause instanceof ApiError ? cause.message : 'Não foi possível anexar o documento.',
                'error',
            )
        } finally {
            setSalvandoDoc(false)
        }
    }

    async function handleRemoverDocumento(atendimentoId: number, documentoId: number, nome: string) {
        const ok = await confirm({
            title: 'Remover documento',
            message: `Remover o documento "${nome}" deste atendimento?`,
            confirmText: 'Remover',
            color: 'error',
        })
        if (!ok) return

        try {
            await removeDocumentoPsicologico(atendimentoId, documentoId)
            showToast('Documento removido.', 'success')
            setRefreshKey((k) => k + 1)
        } catch (cause) {
            showToast(
                cause instanceof ApiError ? cause.message : 'Não foi possível remover o documento.',
                'error',
            )
        }
    }

    return (
        <Container component="main" maxWidth="md" sx={{ py: 1 }}>
            <Stack spacing={3}>
                <Button variant="outlined" onClick={() => navigate('/psicologico')} sx={{ alignSelf: 'flex-start' }}>
                    Voltar à listagem
                </Button>

                <Typography component="h1" variant="h4">
                    Detalhes do atendimento psicológico
                </Typography>

                <DetailView<AtendimentoPsicologico>
                    key={refreshKey}
                    endpoint="/api/atendimentos-psicologicos"
                    id={id}
                    fields={fields}
                    onEdit={
                        can('PSICOLOGICO:UPDATE') ? (item) => navigate(`/psicologico/${item.id}/editar`) : undefined
                    }
                    renderActions={(item) => (
                        <Stack spacing={3} sx={{ width: '100%' }}>
                            {can('PSICOLOGICO:DELETE') && (
                                <Box>
                                    <Button
                                        variant="outlined"
                                        color="error"
                                        onClick={() => handleExcluir(item)}
                                        sx={{ alignSelf: 'flex-start' }}
                                    >
                                        Excluir
                                    </Button>
                                </Box>
                            )}

                            <Divider />

                            <Stack spacing={2}>
                                <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Typography component="h2" variant="h6">
                                        Documentos apresentados ({item.documentos.length})
                                    </Typography>
                                    {can('PSICOLOGICO:UPDATE') && !mostrandoFormDoc && (
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            startIcon={<AddIcon />}
                                            onClick={() => setMostrandoFormDoc(true)}
                                        >
                                            Anexar documento
                                        </Button>
                                    )}
                                </Stack>

                                {mostrandoFormDoc && (
                                    <Paper variant="outlined" sx={{ p: 2 }}>
                                        <Stack spacing={2}>
                                            <TextInput
                                                label="Tipo do documento"
                                                value={tipoDocumento}
                                                onChange={setTipoDocumento}
                                                placeholder="Ex: RG, Laudo"
                                                required
                                            />
                                            <Button component="label" variant="outlined" size="small" sx={{ alignSelf: 'flex-start' }}>
                                                {arquivo ? arquivo.name : 'Selecionar arquivo'}
                                                <input
                                                    type="file"
                                                    hidden
                                                    accept="application/pdf,image/jpeg,image/png"
                                                    onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
                                                />
                                            </Button>
                                            <Stack direction="row" spacing={1}>
                                                <Button
                                                    variant="contained"
                                                    size="small"
                                                    disabled={salvandoDoc}
                                                    onClick={() => handleAdicionarDocumento(item.id)}
                                                >
                                                    {salvandoDoc ? 'Anexando…' : 'Salvar documento'}
                                                </Button>
                                                <Button
                                                    variant="text"
                                                    size="small"
                                                    onClick={() => setMostrandoFormDoc(false)}
                                                >
                                                    Cancelar
                                                </Button>
                                            </Stack>
                                        </Stack>
                                    </Paper>
                                )}

                                {item.documentos.length === 0 ? (
                                    <Typography variant="body2" color="text.secondary">
                                        Nenhum documento anexado a este atendimento.
                                    </Typography>
                                ) : (
                                    <List dense disablePadding>
                                        {item.documentos.map((doc) => (
                                            <ListItem
                                                key={doc.id}
                                                divider
                                                secondaryAction={
                                                    can('PSICOLOGICO:UPDATE') && (
                                                        <IconButton
                                                            edge="end"
                                                            aria-label={`Remover ${doc.nomeDocumento}`}
                                                            onClick={() => handleRemoverDocumento(item.id, doc.id, doc.nomeDocumento)}
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    )
                                                }
                                            >
                                                <ListItemText
                                                    primary={`${doc.tipoDocumento} — ${doc.nomeDocumento}`}
                                                    secondary={
                                                        <a
                                                            href={getDocumentoPsicologicoArquivoUrl(item.id, doc.id)}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            Baixar arquivo
                                                        </a>
                                                    }
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                )}
                            </Stack>
                        </Stack>
                    )}
                />
            </Stack>

            <ConfirmDialog {...confirmDialogProps} />
        </Container>
    )
}
