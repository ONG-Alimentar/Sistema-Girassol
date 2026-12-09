import { Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import ShoppingBasketOutlinedIcon from '@mui/icons-material/ShoppingBasketOutlined'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { deleteCesta, type Cesta, type ItemCesta } from '../../api/cestas'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailActionsBar, DetailFieldRow, DetailHeaderCard, DetailSectionCard } from '../../components/common/DetailLayout'
import { DetailView } from '../../components/common/DetailView'
import { useAuth } from '../../auth/useAuth'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'

/** dd/mm/aaaa a partir de uma data ISO (yyyy-mm-dd, com ou sem hora). */
function formatDate(value: unknown): string {
  if (typeof value !== 'string' || !value) return '—'
  const parts = value.slice(0, 10).split('-')
  return parts.length === 3 ? parts.reverse().join('/') : value
}

function renderItens(itens: ItemCesta[]): ReactNode {
  if (itens.length === 0) return '—'
  return (
    <Stack spacing={0.5}>
      {itens.map((item, index) => (
        <Typography key={item.id ?? index} sx={{ overflowWrap: 'anywhere' }}>
          {item.descricao} — <Typography component="span" sx={{ fontWeight: 700 }}>{item.quantidade}</Typography>
        </Typography>
      ))}
    </Stack>
  )
}

/**
 * Detalhe de uma doação de cesta (#6): dados read-only no padrão da tela de
 * detalhes da família (#117) e ações Editar/Excluir com RBAC e o feedback da #27.
 */
export function CestaDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { can } = useAuth()
  const { showToast } = useToast()
  const { confirm, confirmDialogProps } = useConfirm()

  async function handleExcluir(cesta: Cesta) {
    const ok = await confirm({
      title: 'Excluir doação',
      message: `Excluir a doação de cesta de ${cesta.familiaNome}? Esta ação não pode ser desfeita.`,
      confirmText: 'Excluir',
      color: 'error',
    })
    if (!ok) return

    try {
      await deleteCesta(cesta.id)
      showToast('Doação excluída.', 'success')
      navigate('/cestas')
    } catch (cause) {
      showToast(
        cause instanceof ApiError ? cause.message : 'Não foi possível excluir a doação.',
        'error',
      )
    }
  }

  return (
    <Stack spacing={2} sx={{ width: '100%', maxWidth: 600, minWidth: 0, mx: 'auto', py: 1 }}>
      <Typography component="h1" variant="h4">Detalhes da doação</Typography>

      <DetailView<Cesta>
        endpoint="/api/cestas"
        id={id}
        fields={[]}
        renderActions={(cesta) => (
          <Stack spacing={2}>
            <DetailHeaderCard icon={ShoppingBasketOutlinedIcon} heading={cesta.familiaNome}>
              <DetailSectionCard title="Dados da doação">
                <Stack spacing={1}>
                  <DetailFieldRow label="Data">{formatDate(cesta.data)}</DetailFieldRow>
                  <DetailFieldRow label="Itens">{renderItens(cesta.itens ?? [])}</DetailFieldRow>
                </Stack>
              </DetailSectionCard>
            </DetailHeaderCard>

            <DetailActionsBar
              onEdit={can('CESTA:UPDATE') ? () => navigate(`/cestas/${cesta.id}/editar`) : undefined}
              onDelete={can('CESTA:DELETE') ? () => handleExcluir(cesta) : undefined}
              onBack={() => navigate('/cestas')}
            />
          </Stack>
        )}
      />

      <ConfirmDialog {...confirmDialogProps} />
    </Stack>
  )
}
