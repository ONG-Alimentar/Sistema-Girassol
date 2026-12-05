import { Button, Chip, Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { useNavigate } from 'react-router-dom'
import type { VoluntarioExternoListItem } from '../../api/voluntarios'
import { useAuth } from '../../auth/useAuth'
import { EmptyState } from '../../components/common/EmptyState'
import { PaginatedList, type ListColumn, type ListFilter } from '../../components/common/PaginatedList'

function formatDateTime(value: string | null): string {
  if (!value) return '—'
  const [date, time] = value.split('T')
  const parts = date?.split('-')
  if (!parts || parts.length !== 3) return value
  const formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`
  return time ? `${formattedDate} ${time.slice(0, 5)}` : formattedDate
}

const columns: ListColumn<VoluntarioExternoListItem>[] = [
  { field: 'nomeCompleto', label: 'Nome completo' },
  { field: 'contato', label: 'Contato', sortable: false },
  { field: 'frequencia', label: 'Frequência', sortable: false },
  {
    field: 'ativo',
    label: 'Status',
    sortable: false,
    render: (_value, voluntario) => (
      <Chip
        label={voluntario.ativo ? 'Ativo' : 'Inativo'}
        color={voluntario.ativo ? 'success' : 'default'}
        size="small"
      />
    ),
  },
  {
    field: 'atualizadoEm',
    label: 'Atualizada em',
    render: (value) => formatDateTime(typeof value === 'string' ? value : null),
  },
]

const filters: ListFilter[] = [{
  param: 'q',
  label: 'Buscar voluntário',
  type: 'text',
  placeholder: 'Nome, contato ou área de atuação...',
}]

export function VoluntariosPage() {
  const navigate = useNavigate()
  const { can } = useAuth()

  return (
    <Stack spacing={3} sx={{ width: '100%', minWidth: 0 }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          Voluntários externos
        </Typography>
        {can('VOL_EXTERNO:CREATE') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/voluntarios/novo')}
          >
            Novo voluntário
          </Button>
        )}
      </Stack>
      <PaginatedList<VoluntarioExternoListItem>
        endpoint="/api/voluntarios-externos"
        columns={columns}
        filters={filters}
        mode="table"
        getItemKey={(voluntario) => voluntario.id}
        onItemClick={(voluntario) => navigate(`/voluntarios/${voluntario.id}`)}
        emptyState={
          <EmptyState
            title="Nenhum voluntário encontrado"
            description="Não há voluntários externos para os filtros atuais."
          />
        }
      />
    </Stack>
  )
}
