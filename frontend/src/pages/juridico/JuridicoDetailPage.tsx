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
import {
    addDocumentoJuridico,
    deleteAtendimentoJuridico,
    removeDocumentoJuridico,
    type AtendimentoJuridico,
    type Modalidade,
} from '../../api/atendimentosJuridicos'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailView, type DetailField } from '../../components/common/DetailView'
import { TextInput } from '../../components/fields'
import { useAuth } from '../../auth/useAuth'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'

const MODALIDADE_LABELS: Record<Modalidade, string> = {
    PRESENCIAL: 'Presencial',
    REMOTO: 'Remoto',
    DOMICILIAR: 'Domiciliar',
}

function formatDateTime(value: unknown): string {
    if (typeof value !== 'string' || !value) return '—'
    const datePart = value.slice(0, 10).split('-').reverse().join('/')
    const timePart = value.length >= 16 ? ` às ${value.slice(11, 16)}` : ''
    return `${datePart}${timePart}`
}

const fields: DetailField<AtendimentoJuridico>[] = [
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
    { field: 'bens', label: 'Bens', render: (v) => (v as string) || '—' },
    { field: 'partesEnvolvidas', label: 'Partes envolvidas', render: (v) => (v as string) || '—' },
    { field: 'orientacaoJuridica', label: 'Orientação jurídica', render: (v) => (v as string) || '—' },
    { field: 'encaminhamento', label: 'Encaminhamento', render: (v) => (v as string) || '—' },
]

export function JuridicoDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { can } = useAuth()
    const { showToast } = useToast()
    const { confirm, confirmDialogProps } = useConfirm()

    const [refreshKey, setRefreshKey] = useState(0)
    const [mostrandoFormDoc, setMostrandoFormDoc] = useState(false)
    const [salvandoDoc, setSalvandoDoc] = useState(false)
    const [tipoDocumento, setTipoDocumento] = useState('')
    const [nomeDocumento, setNomeDocumento] = useState('')
    const [caminhoStorage, setCaminhoStorage] = useState('')
    const [contentType, setContentType] = useState('application/pdf')

    async function handleExcluir(atendimento: AtendimentoJuridico) {
        const ok = await confirm({
            title: 'Excluir atendimento jurídico',
            message: `Excluir o atendimento jurídico de ${atendimento.familiaNome}? Esta ação não pode ser desfeita.`,
            confirmText: 'Excluir',
            color: 'error',
        })
        if (!ok) return

        try {
            await deleteAtendimentoJuridico(atendimento.id)
            showToast('Atendimento excluído.', 'success')
            navigate('/juridico')
        } catch (cause) {
            showToast(
                cause instanceof ApiError ? cause.message : 'Não foi possível excluir o atendimento.',
                'error',
            )
        }
    }

    async function handleAdicionarDocumento(atendimentoId: number) {
        if (!tipoDocumento.trim() || !nomeDocumento.trim() || !caminhoStorage.trim() || !contentType.trim()) {
            showToast('Preencha tipo, nome, caminho e tipo de conteúdo do documento.', 'error')
            return
        }
        setSalvandoDoc(true)
        try {
            await addDocumentoJuridico(atendimentoId, {
                tipoDocumento: tipoDocumento.trim(),
                nomeDocumento: nomeDocumento.trim(),
                caminhoStorage: caminhoStorage.trim(),
                contentType: contentType.trim(),
                tamanhoBytes: null,
            })
            showToast('Documento anexado.', 'success')
            setTipoDocumento('')
            setNomeDocumento('')
            setCaminhoStorage('')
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
            await removeDocumentoJuridico(atendimentoId, documentoId)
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
                <Button variant="outlined" onClick={() => navigate('/juridico')} sx={{ alignSelf: 'flex-start' }}>
                    Voltar à listagem
                </Button>

                <Typography component="h1" variant="h4">
                    Detalhes do atendimento jurídico
                </Typography>

                <DetailView<AtendimentoJuridico>
                    key={refreshKey}
                    endpoint="/api/atendimentos-juridicos"
                    id={id}
                    fields={fields}
                    onEdit={
                        can('JURIDICO:UPDATE')
                            ? (item) => navigate(`/juridico/${item.id}/editar`)
                            : undefined
                    }
                    renderActions={(item) => (
                        <Stack spacing={3} sx={{ width: '100%' }}>
                            {can('JURIDICO:DELETE') && (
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
                                    {can('JURIDICO:UPDATE') && !mostrandoFormDoc && (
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
                                                placeholder="Ex: RG, Certidão de Nascimento"
                                                required
                                            />
                                            <TextInput
                                                label="Nome do arquivo"
                                                value={nomeDocumento}
                                                onChange={setNomeDocumento}
                                                placeholder="Ex: rg_responsavel.pdf"
                                                required
                                            />
                                            <TextInput
                                                label="Caminho no storage"
                                                value={caminhoStorage}
                                                onChange={setCaminhoStorage}
                                                placeholder="Ex: atendimentos/juridicos/rg_responsavel.pdf"
                                                required
                                            />
                                            <TextInput
                                                label="Content-Type"
                                                value={contentType}
                                                onChange={setContentType}
                                                placeholder="application/pdf"
                                                required
                                            />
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
                                                    can('JURIDICO:UPDATE') && (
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
                                                    secondary={doc.caminhoStorage}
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