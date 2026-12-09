import { Chip, Stack, Typography } from '@mui/material'
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { deleteUsuario, type UsuarioListItem } from '../../api/usuarios'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailActionsBar, DetailFieldRow, DetailHeaderCard, DetailSectionCard } from '../../components/common/DetailLayout'
import { DetailView } from '../../components/common/DetailView'
import { useAuth } from '../../auth/useAuth'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'

export function UsuarioDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { can } = useAuth()
  const { showToast } = useToast()
  const { confirm, confirmDialogProps } = useConfirm()

  async function handleExcluir(usuario: UsuarioListItem) {
    const ok = await confirm({
      title: 'Excluir usuário',
      message: `Excluir o usuário "${usuario.nome}"? Esta ação não pode ser desfeita.`,
      confirmText: 'Excluir',
      color: 'error',
    })
    if (!ok) return

    try {
      await deleteUsuario(usuario.id)
      showToast('Usuário excluído.', 'success')
      navigate('/admin/usuarios')
    } catch (cause) {
      showToast(
        cause instanceof ApiError ? cause.message : 'Não foi possível excluir o usuário.',
        'error',
      )
    }
  }

  return (
    <Stack spacing={2} sx={{ width: '100%', maxWidth: 600, minWidth: 0, py: 1 }}>
      <Typography component="h1" variant="h4">Detalhes do usuário</Typography>

      <DetailView<UsuarioListItem>
        endpoint="/api/usuarios"
        id={id}
        fields={[]}
        renderActions={(usuario) => (
          <Stack spacing={2}>
            <DetailHeaderCard icon={ManageAccountsOutlinedIcon} heading={usuario.nome}>
              <DetailSectionCard title="Dados do usuário">
                <Stack spacing={1}>
                  <DetailFieldRow label="E-mail">{usuario.email}</DetailFieldRow>
                  <DetailFieldRow label="Situação">
                    <Chip
                      size="small"
                      label={usuario.ativo ? 'Ativo' : 'Inativo'}
                      color={usuario.ativo ? 'success' : 'default'}
                      variant={usuario.ativo ? 'filled' : 'outlined'}
                    />
                  </DetailFieldRow>
                  <DetailFieldRow label="Cargos">
                    {usuario.cargos.length === 0 ? (
                      '—'
                    ) : (
                      <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                        {usuario.cargos.map((cargo) => (
                          <Chip key={cargo.id} size="small" label={cargo.nome} variant="outlined" />
                        ))}
                      </Stack>
                    )}
                  </DetailFieldRow>
                </Stack>
              </DetailSectionCard>
            </DetailHeaderCard>

            <DetailActionsBar
              onEdit={can('USUARIO:UPDATE') ? () => navigate(`/admin/usuarios/${usuario.id}/editar`) : undefined}
              onDelete={can('USUARIO:DELETE') ? () => handleExcluir(usuario) : undefined}
              onBack={() => navigate('/admin/usuarios')}
            />
          </Stack>
        )}
      />

      <ConfirmDialog {...confirmDialogProps} />
    </Stack>
  )
}
