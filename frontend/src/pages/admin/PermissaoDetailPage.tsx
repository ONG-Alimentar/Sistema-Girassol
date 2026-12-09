import { Stack, Typography } from '@mui/material'
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined'
import { useNavigate, useParams } from 'react-router-dom'
import type { PermissaoListItem } from '../../api/permissoes'
import { DetailActionsBar, DetailHeaderCard } from '../../components/common/DetailLayout'
import { DetailView } from '../../components/common/DetailView'

export function PermissaoDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  return (
    <Stack spacing={2} sx={{ width: '100%', maxWidth: 600, minWidth: 0, py: 1 }}>
      <Typography component="h1" variant="h4">Detalhes da permissão</Typography>

      <DetailView<PermissaoListItem>
        endpoint="/api/permissoes"
        id={id}
        fields={[]}
        renderActions={(permissao) => (
          <Stack spacing={2}>
            <DetailHeaderCard icon={KeyOutlinedIcon} heading={permissao.codigo} />
            <DetailActionsBar onBack={() => navigate('/admin/permissoes')} />
          </Stack>
        )}
      />
    </Stack>
  )
}
