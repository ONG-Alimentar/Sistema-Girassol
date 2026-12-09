import { Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import CheckroomOutlinedIcon from '@mui/icons-material/CheckroomOutlined'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { deleteRoupa, type PecaRoupa, type Roupa } from '../../api/roupas'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailActionsBar, DetailFieldRow, DetailHeaderCard, DetailSectionCard } from '../../components/common/DetailLayout'
import { DetailView } from '../../components/common/DetailView'
import { useAuth } from '../../auth/useAuth'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'

const GENERO_LABELS: Record<string, string> = {
  MASCULINO: 'Masculino', FEMININO: 'Feminino', OUTRO: 'Outro',
}

/** dd/mm/aaaa a partir de uma data ISO (yyyy-mm-dd, com ou sem hora). */
function formatDate(value: unknown): string {
  if (typeof value !== 'string' || !value) return '—'
  const parts = value.slice(0, 10).split('-')
  return parts.length === 3 ? parts.reverse().join('/') : value
}

function renderPecas(pecas: PecaRoupa[]): ReactNode {
  if (pecas.length === 0) return 'Sem peças detalhadas'
  return (
    <Stack spacing={0.5}>
      {pecas.map((peca, index) => {
        const detalhes = [peca.tamanho, peca.genero ? GENERO_LABELS[peca.genero] : null]
          .filter(Boolean)
          .join(' — ')
        return (
          <Typography key={peca.id ?? index} sx={{ overflowWrap: 'anywhere' }}>
            {peca.descricao}
            {detalhes ? ` — ${detalhes}` : ''}
          </Typography>
        )
      })}
    </Stack>
  )
}

/**
 * Detalhe de uma doação de roupa (#7): dados read-only no padrão da tela de
 * detalhes da família (#117) e ação Excluir com RBAC e o feedback da #27. Sem
 * ação Editar — não há `ROUPA:UPDATE` no RBAC atual.
 */
export function RoupaDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { can } = useAuth()
  const { showToast } = useToast()
  const { confirm, confirmDialogProps } = useConfirm()

  async function handleExcluir(roupa: Roupa) {
    const ok = await confirm({
      title: 'Excluir doação',
      message: `Excluir a doação de roupa de ${roupa.familiaNome}? Esta ação não pode ser desfeita.`,
      confirmText: 'Excluir',
      color: 'error',
    })
    if (!ok) return

    try {
      await deleteRoupa(roupa.id)
      showToast('Doação excluída.', 'success')
      navigate('/roupas')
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

      <DetailView<Roupa>
        endpoint="/api/roupas"
        id={id}
        fields={[]}
        renderActions={(roupa) => (
          <Stack spacing={2}>
            <DetailHeaderCard icon={CheckroomOutlinedIcon} heading={roupa.familiaNome}>
              <DetailSectionCard title="Dados da doação">
                <Stack spacing={1}>
                  <DetailFieldRow label="Data">{formatDate(roupa.data)}</DetailFieldRow>
                  <DetailFieldRow label="Quantidade de peças">{roupa.quantidade}</DetailFieldRow>
                  <DetailFieldRow label="Peças">{renderPecas(roupa.pecas ?? [])}</DetailFieldRow>
                </Stack>
              </DetailSectionCard>
            </DetailHeaderCard>

            <DetailActionsBar
              onDelete={can('ROUPA:DELETE') ? () => handleExcluir(roupa) : undefined}
              onBack={() => navigate('/roupas')}
            />
          </Stack>
        )}
      />

      <ConfirmDialog {...confirmDialogProps} />
    </Stack>
  )
}
