import { useNavigate, useParams } from 'react-router-dom'
import { Button, Container, Stack, Typography } from '@mui/material'
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { ApiError } from '../../api/client'
import {
  deleteVoluntarioExterno,
  type VoluntarioExterno,
} from '../../api/voluntariosExternos'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailView, type DetailField } from '../../components/common/DetailView'
import { useAuth } from '../../auth/useAuth'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'

const fields: DetailField<VoluntarioExterno>[] = [
  { field: 'nome', label: 'Nome' },
  { field: 'contato', label: 'Contato' },
  { field: 'frequencia', label: 'Frequência' },
  {
    field: 'ativo',
    label: 'Ativo',
    render: (value) => value === null ? 'Não informado' : value ? 'Sim' : 'Não',
  },
  { field: 'atividades', label: 'Atividades' },
  { field: 'areaAtuacao', label: 'Área de atuação' },
]

export function VoluntarioExternoDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { can } = useAuth()
  const { showToast } = useToast()
  const { confirm, confirmDialogProps } = useConfirm()

  async function handleDelete(voluntario: VoluntarioExterno) {
    const confirmed = await confirm({
      title: 'Excluir voluntário externo',
      message: `Excluir "${voluntario.nome}"? Esta ação não pode ser desfeita.`,
      confirmText: 'Excluir',
      color: 'error',
    })
    if (!confirmed) return

    try {
      await deleteVoluntarioExterno(voluntario.id)
      showToast('Voluntário excluído.', 'success')
      navigate('/voluntarios')
    } catch (cause) {
      showToast(
        cause instanceof ApiError ? cause.message : 'Não foi possível excluir o voluntário.',
        'error',
      )
    }
  }

  return (
    <Container component="main" maxWidth="sm" sx={{ py: 1 }}>
      <Stack spacing={2}>
        <Typography component="h1" variant="h4">Detalhes do voluntário externo</Typography>
        <DetailView<VoluntarioExterno>
          endpoint="/api/voluntarios-externos"
          id={id}
          fields={fields}
          renderActions={(voluntario) => (
            <Stack spacing={1}>
              <Stack direction="row" spacing={2}>
                {can('VOL_EXTERNO:UPDATE') && (
                  <Button
                    variant="text"
                    startIcon={<EditOutlinedIcon />}
                    onClick={() => navigate(`/voluntarios/${voluntario.id}/editar`)}
                  >
                    Editar
                  </Button>
                )}
                {can('VOL_EXTERNO:DELETE') && (
                  <Button
                    variant="text"
                    color="error"
                    startIcon={<DeleteOutlineIcon />}
                    onClick={() => handleDelete(voluntario)}
                  >
                    Excluir
                  </Button>
                )}
              </Stack>
              <Button
                variant="text"
                startIcon={<ArrowBackOutlinedIcon />}
                onClick={() => navigate('/voluntarios')}
                sx={{ alignSelf: 'flex-start' }}
              >
                Voltar à listagem
              </Button>
            </Stack>
          )}
        />
      </Stack>
      <ConfirmDialog {...confirmDialogProps} />
    </Container>
  )
}
