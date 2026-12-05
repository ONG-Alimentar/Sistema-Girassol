import { Box, Button, Container, Stack, Typography } from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import type { Modalidade } from '../../api/atendimentosJuridicos'
import {
    deleteAtendimentoPsicologico,
    type AtendimentoPsicologico,
} from '../../api/atendimentosPsicologicos'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailView, type DetailField } from '../../components/common/DetailView'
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
                    endpoint="/api/atendimentos-psicologicos"
                    id={id}
                    fields={fields}
                    onEdit={
                        can('PSICOLOGICO:UPDATE') ? (item) => navigate(`/psicologico/${item.id}/editar`) : undefined
                    }
                    renderActions={(item) => (
                        <Box>
                            {can('PSICOLOGICO:DELETE') && (
                                <Button
                                    variant="outlined"
                                    color="error"
                                    onClick={() => handleExcluir(item)}
                                    sx={{ alignSelf: 'flex-start' }}
                                >
                                    Excluir
                                </Button>
                            )}
                        </Box>
                    )}
                />
            </Stack>

            <ConfirmDialog {...confirmDialogProps} />
        </Container>
    )
}