import { Stack, Typography } from '@mui/material'
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { deleteVoluntarioExterno } from '../../api/voluntarios'
import type { VoluntarioExterno } from '../../api/voluntarios'
import { useAuth } from '../../auth/useAuth'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailActionsBar, DetailFieldRow, DetailHeaderCard, DetailSectionCard } from '../../components/common/DetailLayout'
import { DetailView } from '../../components/common/DetailView'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'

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
    <Stack spacing={2} sx={{ width: '100%', maxWidth: 600, minWidth: 0, mx: 'auto', py: 1 }}>
      <Typography component="h1" variant="h4">Detalhes do voluntário externo</Typography>

      <DetailView<VoluntarioExterno>
        endpoint="/api/voluntarios-externos"
        id={id}
        fields={[]}
        renderActions={(voluntario) => (
          <Stack spacing={2}>
            <DetailHeaderCard icon={VolunteerActivismOutlinedIcon} heading={voluntario.nomeCompleto}>
              <DetailSectionCard title="Dados do voluntário">
                <Stack spacing={1}>
                  <DetailFieldRow label="Contato">{voluntario.contato}</DetailFieldRow>
                  <DetailFieldRow label="Frequência">{voluntario.frequencia}</DetailFieldRow>
                  <DetailFieldRow label="Status">{voluntario.ativo === true ? 'Ativo' : 'Inativo'}</DetailFieldRow>
                  <DetailFieldRow label="Atividades desenvolvidas">{voluntario.atividadesDesenvolvidas}</DetailFieldRow>
                  <DetailFieldRow label="Área de atuação">{voluntario.areaAtuacao}</DetailFieldRow>
                </Stack>
              </DetailSectionCard>
            </DetailHeaderCard>

            <DetailActionsBar
              onEdit={can('VOL_EXTERNO:UPDATE') ? () => navigate(`/voluntarios/${voluntario.id}/editar`) : undefined}
              onDelete={can('VOL_EXTERNO:DELETE') ? () => handleDelete(voluntario) : undefined}
              onBack={() => navigate('/voluntarios')}
            />
          </Stack>
        )}
      />
      <ConfirmDialog {...confirmDialogProps} />
    </Stack>
  )
}
