import { Button, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate } from 'react-router-dom';

import {
  PaginatedList,
  type ListColumn,
  type ListFilter,
} from '../../components/common/PaginatedList';

import { EmptyState } from '../../components/common/EmptyState';
import type { DocumentoResponse } from '../../api/documentos';
import { useAuth } from '../../auth/useAuth';

const columns: ListColumn<DocumentoResponse>[] = [
  {
    field: 'nome',
    label: 'Nome do documento',
  },
];

const filters: ListFilter[] = [
  {
    param: 'q',
    label: 'Buscar por nome',
    type: 'text',
  },
];

export function DocumentosListPage() {
  const navigate = useNavigate();
  const { can } = useAuth();

  return (
    <Stack spacing={3} sx={{ width: '100%', minWidth: 0 }}>
      <Stack
        direction="row"
        spacing={2}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography
          component="h1"
          variant="h4"
          sx={{ fontWeight: 700 }}
        >
          Documentação
        </Typography>

        {can('DOCUMENTACAO:CREATE') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/documentacao/novo')}
          >
            Adicionar novo
          </Button>
        )}
      </Stack>

      <PaginatedList<DocumentoResponse>
        endpoint="/api/documentos"
        columns={columns}
        filters={filters}
        mode="table"
        getItemKey={(documento) => documento.id}
        onItemClick={(documento) =>
          navigate(`/documentacao/${documento.id}`)
        }
        emptyState={
          <EmptyState
            title="Nenhum documento encontrado"
            description="Não há documentos para os filtros atuais. Tente outro termo ou limpe a busca."
          />
        }
      />
    </Stack>
  );
}