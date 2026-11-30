import { useCallback, useState } from 'react'
import { Avatar, Box, Button, Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism'
import { useNavigate } from 'react-router-dom'
import type { PaginatedList as PaginatedListResponse } from '../../api/pagination'
import type { VoluntarioExterno } from '../../api/voluntariosExternos'
import { useAuth } from '../../auth/useAuth'
import { EmptyState } from '../../components/common/EmptyState'
import { PaginatedList, type ListColumn, type ListFilter } from '../../components/common/PaginatedList'

const columns: ListColumn<VoluntarioExterno>[] = [
  { field: 'nome', label: 'Nome' },
  { field: 'contato', label: 'Contato' },
  { field: 'frequencia', label: 'Frequência' },
  {
    field: 'ativo',
    label: 'Ativo',
    render: (value) => value === null ? 'Não informado' : value ? 'Sim' : 'Não',
  },
]

const filters: ListFilter[] = [{
  param: 'q',
  label: 'Buscar por nome',
  placeholder: 'Digite um nome...',
  type: 'text',
  startAdornment: <SearchIcon aria-hidden="true" />,
}]

export function VoluntariosPage() {
  const navigate = useNavigate()
  const { can } = useAuth()
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const handleDataLoaded = useCallback(
    (_data: PaginatedListResponse<VoluntarioExterno>) => setLastUpdated(new Date()),
    [],
  )

  return (
    <Stack spacing={2} sx={{ width: '100%', maxWidth: 900, mx: 'auto', minWidth: 0 }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
            Voluntários externos
          </Typography>
          <Typography variant="body2" color="text.secondary" aria-live="polite">
            Atualizada em: {lastUpdated
              ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(lastUpdated)
              : '—'}
          </Typography>
        </Box>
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
      <PaginatedList<VoluntarioExterno>
        endpoint="/api/voluntarios-externos"
        columns={columns}
        filters={filters}
        mode="cards"
        getItemKey={(voluntario) => voluntario.id}
        onItemClick={(voluntario) => navigate(`/voluntarios/${voluntario.id}`)}
        onDataLoaded={handleDataLoaded}
        emptyState={
          <EmptyState
            title="Nenhum voluntário encontrado"
            description="Não há voluntários para os filtros atuais. Tente outro nome ou limpe a busca."
          />
        }
        renderCard={(voluntario) => (
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center', minWidth: 0, py: 1 }}>
            <Avatar sx={{ bgcolor: 'secondary.main', color: 'primary.main', width: 56, height: 56 }}>
              <VolunteerActivismIcon sx={{ fontSize: 34 }} aria-hidden="true" />
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography component="p" variant="h6" sx={{ lineHeight: 1.3, overflowWrap: 'anywhere' }}>
                {voluntario.nome}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Contato: {voluntario.contato || 'Não informado'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Frequência: {voluntario.frequencia || 'Não informada'}
              </Typography>
            </Box>
          </Stack>
        )}
      />
    </Stack>
  )
}
