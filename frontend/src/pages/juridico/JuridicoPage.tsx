import { Box, Button, Chip, Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import GavelIcon from '@mui/icons-material/Gavel'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { AtendimentoJuridicoListItem, Modalidade } from '../../api/atendimentosJuridicos'
import { useAuth } from '../../auth/useAuth'
import { EmptyState } from '../../components/common/EmptyState'
import { PaginatedList, type ListColumn, type ListFilter } from '../../components/common/PaginatedList'

const MODALIDADE_LABELS: Record<Modalidade, string> = {
    PRESENCIAL: 'Presencial',
    REMOTO: 'Remoto',
    DOMICILIAR: 'Domiciliar',
}

function formatDateTime(value: string | null): string {
    if (!value) return 'Sem data'
    const datePart = value.slice(0, 10).split('-').reverse().join('/')
    const timePart = value.length >= 16 ? ` às ${value.slice(11, 16)}` : ''
    return `${datePart}${timePart}`
}

const columns: ListColumn<AtendimentoJuridicoListItem>[] = [
    { field: 'dataHora', label: 'Data/Hora', render: (v) => formatDateTime(v as string | null) },
    { field: 'familiaNome', label: 'Família', sortable: false },
    { field: 'profissionalNome', label: 'Profissional', sortable: false },
]

const filters: ListFilter[] = [
    { param: 'q', label: 'Buscar por família', type: 'text', placeholder: 'Nome da família...' },
    { param: 'startDate', label: 'De', type: 'date' },
    { param: 'endDate', label: 'Até', type: 'date' },
]

export function JuridicoPage() {
    const navigate = useNavigate()
    const { can } = useAuth()
    const [searchParams] = useSearchParams()
    const familiaId = searchParams.get('familia')

    const endpoint = familiaId
        ? `/api/atendimentos-juridicos?familia=${familiaId}`
        : '/api/atendimentos-juridicos'
    const novoHref = familiaId ? `/juridico/novo?familia=${familiaId}` : '/juridico/novo'

    return (
        <Stack spacing={3} sx={{ width: '100%', maxWidth: 900, mx: 'auto', minWidth: 0 }}>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
                    Atendimentos jurídicos
                </Typography>
                {can('JURIDICO:CREATE') && (
                    <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(novoHref)}>
                        Novo atendimento
                    </Button>
                )}
            </Stack>

            <PaginatedList<AtendimentoJuridicoListItem>
                endpoint={endpoint}
                columns={columns}
                filters={filters}
                mode="cards"
                getItemKey={(item) => item.id}
                onItemClick={(item) => navigate(`/juridico/${item.id}`)}
                emptyState={
                    <EmptyState
                        title="Nenhum atendimento jurídico encontrado"
                        description="Não há atendimentos jurídicos registrados para os filtros atuais."
                    />
                }
                renderCard={(item) => (
                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', minWidth: 0, py: 1 }}>
                        <GavelIcon sx={{ fontSize: 40, color: 'primary.main' }} aria-hidden="true" />
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                                <Typography component="p" variant="h6" sx={{ lineHeight: 1.3, overflowWrap: 'anywhere' }}>
                                    {item.familiaNome}
                                </Typography>
                                {item.modalidade && (
                                    <Chip label={MODALIDADE_LABELS[item.modalidade] ?? item.modalidade} size="small" />
                                )}
                                {item.documentos?.length > 0 && (
                                    <Chip
                                        label={`${item.documentos.length} doc${item.documentos.length > 1 ? 's' : ''}`}
                                        variant="outlined"
                                        size="small"
                                    />
                                )}
                            </Stack>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                {formatDateTime(item.dataHora)} · Profissional: {item.profissionalNome}
                                {item.dependenteNome ? ` · Dependente: ${item.dependenteNome}` : ''}
                            </Typography>
                        </Box>
                    </Stack>
                )}
            />
        </Stack>
    )
}