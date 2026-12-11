import { useState } from 'react'
import {
    Button,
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
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import type { Modalidade } from '../../api/atendimentosJuridicos'
import {
    addDocumentoPsicologico,
    deleteAtendimentoPsicologico,
    downloadDocumentoPsicologico,
    removeDocumentoPsicologico,
    type AtendimentoPsicologico,
} from '../../api/atendimentosPsicologicos'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailActionsBar, DetailFieldRow, DetailHeaderCard, DetailSectionCard } from '../../components/common/DetailLayout'
import { DetailView } from '../../components/common/DetailView'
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
    const [baixandoDocId, setBaixandoDocId] = useState<number | null>(null)

    async function handleDownloadDocumento(atendimentoId: number, documentoId: number, nomeArquivo: string) {
        setBaixandoDocId(documentoId)
        try {
            const blob = await downloadDocumentoPsicologico(atendimentoId, documentoId)
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            try {
                link.href = url
                link.download = nomeArquivo
                document.body.appendChild(link)
                link.click()
            } finally {
                link.remove()
                window.setTimeout(() => URL.revokeObjectURL(url), 1000)
            }
        } catch (cause) {
            showToast(
                cause instanceof ApiError ? cause.message : 'Não foi possível baixar o documento.',
                'error',
            )
        } finally {
            setBaixandoDocId(null)
        }
    }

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
        <Stack spacing={2} sx={{ width: '100%', maxWidth: 600, minWidth: 0, mx: 'auto', py: 1 }}>
            <Typography component="h1" variant="h4">
                Detalhes do atendimento psicológico
            </Typography>

            <DetailView<AtendimentoPsicologico>
                key={refreshKey}
                endpoint="/api/atendimentos-psicologicos"
                id={id}
                fields={[]}
                renderActions={(item) => (
                    <Stack spacing={2}>
                        <DetailHeaderCard icon={PsychologyOutlinedIcon} heading={item.familiaNome}>
                            <DetailSectionCard title="Dados do atendimento">
                                <Stack spacing={1}>
                                    <DetailFieldRow label="Dependente atendido">{item.dependenteNome || '—'}</DetailFieldRow>
                                    <DetailFieldRow label="Profissional">{item.profissionalNome}</DetailFieldRow>
                                    <DetailFieldRow label="Data e hora">{formatDateTime(item.dataHora)}</DetailFieldRow>
                                    <DetailFieldRow label="Retorno previsto">{formatDateTime(item.dataHoraRetorno)}</DetailFieldRow>
                                    <DetailFieldRow label="Modalidade">
                                        {item.modalidade ? MODALIDADE_LABELS[item.modalidade] ?? item.modalidade : '—'}
                                    </DetailFieldRow>
                                    <DetailFieldRow label="Descrição do caso">{item.descricaoDoCaso || '—'}</DetailFieldRow>
                                    <DetailFieldRow label="Condições investigadas">{item.condicoesInvestigadas || '—'}</DetailFieldRow>
                                    <DetailFieldRow label="Diagnósticos prévios">{item.diagnosticosPrevios || '—'}</DetailFieldRow>
                                    <DetailFieldRow label="Histórico de substâncias">{item.historicoSubstancias || '—'}</DetailFieldRow>
                                    <DetailFieldRow label="Internação">{item.internacao || '—'}</DetailFieldRow>
                                </Stack>
                            </DetailSectionCard>
                        </DetailHeaderCard>

                        <DetailSectionCard title={`Documentos apresentados (${item.documentos.length})`} nested={false}>
                            <Stack spacing={2}>
                                {can('PSICOLOGICO:UPDATE') && !mostrandoFormDoc && (
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<AddIcon />}
                                        onClick={() => setMostrandoFormDoc(true)}
                                        sx={{ alignSelf: 'flex-start' }}
                                    >
                                        Anexar documento
                                    </Button>
                                )}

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
                                                        <Button
                                                            variant="text"
                                                            size="small"
                                                            disabled={baixandoDocId === doc.id}
                                                            onClick={() => handleDownloadDocumento(item.id, doc.id, doc.nomeDocumento)}
                                                            sx={{ p: 0, minWidth: 0 }}
                                                        >
                                                            {baixandoDocId === doc.id ? 'Baixando...' : 'Baixar arquivo'}
                                                        </Button>
                                                    }
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                )}
                            </Stack>
                        </DetailSectionCard>

                        <DetailActionsBar
                            onEdit={can('PSICOLOGICO:UPDATE') ? () => navigate(`/psicologico/${item.id}/editar`) : undefined}
                            onDelete={can('PSICOLOGICO:DELETE') ? () => handleExcluir(item) : undefined}
                            onBack={() => navigate('/psicologico')}
                        />
                    </Stack>
                )}
            />

            <ConfirmDialog {...confirmDialogProps} />
        </Stack>
    )
}
