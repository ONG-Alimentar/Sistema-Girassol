import { Box, Button, Stack, Typography } from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { deleteVoluntarioExterno } from '../../api/voluntarios'
import type { VoluntarioExterno } from '../../api/voluntarios'
import { useAuth } from '../../auth/useAuth'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailView } from '../../components/common/DetailView'
import type { DetailField } from '../../components/common/DetailView'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'

const fields: DetailField<VoluntarioExterno>[] = [
  { field: 'nomeCompleto', label: 'Nome completo' },
  { field: 'contato', label: 'Contato' },
  { field: 'frequencia', label: 'Frequência' },
  {
    field: 'ativo',
    label: 'Status',
    render: (ativo) => ativo === true ? 'Ativo' : 'Inativo',
  },
  { field: 'atividadesDesenvolvidas', label: 'Atividades desenvolvidas' },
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
      message: `Excluir o cadastro de "${voluntario.nomeCompleto}"? Esta ação não pode ser desfeita.`,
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
    <Stack spacing={3} sx={{ width: '100%', maxWidth: 720, minWidth: 0, mx: 'auto' }}>
      <Button variant="outlined" onClick={() => navigate('/voluntarios')} sx={{ alignSelf: 'flex-start' }}>
        Voltar à listagem
      </Button>
      <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
        Detalhes do voluntário externo
      </Typography>
      <DetailView<VoluntarioExterno>
        endpoint="/api/voluntarios-externos"
        id={id}
        fields={fields}
        onEdit={can('VOL_EXTERNO:UPDATE')
          ? (voluntario) => navigate(`/voluntarios/${voluntario.id}/editar`)
          : undefined}
        renderActions={(voluntario) => (
          <Box>
            {can('VOL_EXTERNO:DELETE') && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => handleDelete(voluntario)}
                sx={{ alignSelf: 'flex-start' }}
              >
                Excluir
              </Button>
            )}
          </Box>
        )}
      />
      <ConfirmDialog {...confirmDialogProps} />
    </Stack>
  )
}
