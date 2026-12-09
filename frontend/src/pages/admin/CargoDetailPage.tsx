import { Chip, Stack, Typography } from '@mui/material'
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { deleteCargo, type CargoListItem } from '../../api/cargos'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailActionsBar, DetailFieldRow, DetailHeaderCard, DetailSectionCard } from '../../components/common/DetailLayout'
import { DetailView } from '../../components/common/DetailView'
import { useAuth } from '../../auth/useAuth'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'

export function CargoDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { can } = useAuth()
  const { showToast } = useToast()
  const { confirm, confirmDialogProps } = useConfirm()

  async function handleExcluir(cargo: CargoListItem) {
    const ok = await confirm({
      title: 'Excluir cargo',
      message: `Excluir o cargo "${cargo.nome}"? Esta ação não pode ser desfeita.`,
      confirmText: 'Excluir',
      color: 'error',
    })
    if (!ok) return

    try {
      await deleteCargo(cargo.id)
      showToast('Cargo excluído.', 'success')
      navigate('/admin/cargos')
    } catch (cause) {
      showToast(
        cause instanceof ApiError ? cause.message : 'Não foi possível excluir o cargo.',
        'error',
      )
    }
  }

  return (
    <Stack spacing={2} sx={{ width: '100%', maxWidth: 600, minWidth: 0, py: 1 }}>
      <Typography component="h1" variant="h4">Detalhes do cargo</Typography>

      <DetailView<CargoListItem>
        endpoint="/api/cargos"
        id={id}
        fields={[]}
        renderActions={(cargo) => (
          <Stack spacing={2}>
            <DetailHeaderCard icon={BadgeOutlinedIcon} heading={cargo.nome}>
              <DetailSectionCard title="Dados do cargo">
                <Stack spacing={1}>
                  <DetailFieldRow label="Permissões">
                    {cargo.permissoes.length === 0 ? (
                      '—'
                    ) : (
                      <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                        {cargo.permissoes.map((permissao) => (
                          <Chip key={permissao.id} size="small" label={permissao.codigo} variant="outlined" />
                        ))}
                      </Stack>
                    )}
                  </DetailFieldRow>
                  <DetailFieldRow label="Usuários vinculados">{cargo.totalUsuarios}</DetailFieldRow>
                </Stack>
              </DetailSectionCard>
            </DetailHeaderCard>

            <DetailActionsBar
              onEdit={can('CARGO:UPDATE') ? () => navigate(`/admin/cargos/${cargo.id}/editar`) : undefined}
              onDelete={can('CARGO:DELETE') ? () => handleExcluir(cargo) : undefined}
              onBack={() => navigate('/admin/cargos')}
            />
          </Stack>
        )}
      />

      <ConfirmDialog {...confirmDialogProps} />
    </Stack>
  )
}
