import { useState } from 'react'
import { Box, Stack, Typography } from '@mui/material'
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { deleteVisita, formatVisitaDate, SITUACOES, TURNOS, type Visita } from '../../api/visitas'
import { useAuth } from '../../auth/useAuth'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailActionsBar, DetailFieldRow, DetailHeaderCard, DetailSectionCard } from '../../components/common/DetailLayout'
import { DetailView } from '../../components/common/DetailView'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'

export function VisitaDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { can } = useAuth()
  const { showToast } = useToast()
  const { confirm, confirmDialogProps } = useConfirm()
  const [excluindo, setExcluindo] = useState(false)

  async function handleExcluir(visita: Visita) {
    if (excluindo) return
    const ok = await confirm({
      title: 'Excluir visita',
      message: `Excluir a visita de ${visita.nome || 'visitante'}? Esta ação não pode ser desfeita.`,
      confirmText: 'Excluir', color: 'error',
    })
    if (!ok) return
    setExcluindo(true)
    try {
      await deleteVisita(visita.id)
      showToast('Visita excluída.', 'success')
      navigate('/visitas/listagem')
    } catch (cause) {
      showToast(cause instanceof ApiError ? cause.message : 'Não foi possível excluir a visita.', 'error')
    } finally {
      setExcluindo(false)
    }
  }

  return (
    <Stack spacing={2} sx={{ width: '100%', maxWidth: 600, minWidth: 0, mx: 'auto', py: 1 }}>
      <Typography component="h1" variant="h4">Detalhes da visita</Typography>

      <DetailView<Visita>
        endpoint="/api/visitas"
        id={id}
        fields={[]}
        renderActions={(visita) => (
          <Stack spacing={2}>
            <DetailHeaderCard icon={EventNoteOutlinedIcon} heading={visita.nome || 'Visitante'}>
              <DetailSectionCard title="Dados da visita">
                <Stack spacing={1}>
                  <DetailFieldRow label="Data">{formatVisitaDate(visita.data)}</DetailFieldRow>
                  <DetailFieldRow label="Idade">{visita.idade}</DetailFieldRow>
                  <DetailFieldRow label="Turno">{TURNOS.find((o) => o.value === visita.turno)?.label ?? '—'}</DetailFieldRow>
                  <DetailFieldRow label="Contato">{visita.contato}</DetailFieldRow>
                  <DetailFieldRow label="Situação">{SITUACOES.find((o) => o.value === visita.situacao)?.label ?? '—'}</DetailFieldRow>
                  <DetailFieldRow label="Motivo da procura">{visita.motivoDaProcura}</DetailFieldRow>
                  <DetailFieldRow label="Pedido atendido?">
                    {visita.pedidoAtendido === null ? 'Não informado' : visita.pedidoAtendido ? 'Sim' : 'Não'}
                  </DetailFieldRow>
                  <DetailFieldRow label="Observações">
                    <Box component="span" sx={{ display: 'block', whiteSpace: 'pre-wrap', bgcolor: 'background.default', borderRadius: 1, p: 2 }}>
                      {visita.observacoes || '—'}
                    </Box>
                  </DetailFieldRow>
                </Stack>
              </DetailSectionCard>
            </DetailHeaderCard>

            <DetailActionsBar
              onDelete={can('VISITA:DELETE') ? () => void handleExcluir(visita) : undefined}
              onBack={() => navigate('/visitas/listagem')}
            />
          </Stack>
        )}
      />
      <ConfirmDialog {...confirmDialogProps} />
    </Stack>
  )
}
