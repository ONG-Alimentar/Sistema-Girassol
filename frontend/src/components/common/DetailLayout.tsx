import type { ReactNode } from 'react'
import { Avatar, Box, Button, Card, CardContent, Stack, Typography } from '@mui/material'
import type { SvgIconComponent } from '@mui/icons-material'
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'

interface DetailHeaderCardProps {
  icon: SvgIconComponent
  heading: ReactNode
  children?: ReactNode
}

/** Card com avatar + título, no padrão da tela de detalhes da família (#117). */
export function DetailHeaderCard({ icon: Icon, heading, children }: DetailHeaderCardProps) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <Avatar sx={{ bgcolor: 'secondary.main', color: 'primary.main', width: 64, height: 64 }}>
            <Icon sx={{ fontSize: 44 }} aria-hidden="true" />
          </Avatar>
          <Typography component="h2" variant="h5" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
            {heading}
          </Typography>
        </Stack>
        {children}
      </CardContent>
    </Card>
  )
}

interface DetailSectionCardProps {
  title?: string
  children: ReactNode
  nested?: boolean
}

/** Card de seção (ex.: "Dados pessoais", "Dependentes") usado dentro ou ao lado do header. */
export function DetailSectionCard({ title, children, nested = true }: DetailSectionCardProps) {
  return (
    <Card variant="outlined" sx={nested ? { mt: 3 } : undefined}>
      <CardContent>
        {title && (
          <Typography component="h3" variant="h6" sx={{ textAlign: 'center', mb: 2 }}>
            {title}
          </Typography>
        )}
        {children}
      </CardContent>
    </Card>
  )
}

interface DetailFieldRowProps {
  label: string
  children: ReactNode
}

/**
 * Linha "Rótulo: valor" usada dentro de um DetailSectionCard. Renderiza como
 * `div` (não `p`) porque alguns valores são blocos (listas, Stacks), que não
 * podem ficar aninhados dentro de um parágrafo.
 */
export function DetailFieldRow({ label, children }: DetailFieldRowProps) {
  return (
    <Typography component="div" sx={{ overflowWrap: 'anywhere' }}>
      <Box component="span" sx={{ fontWeight: 700 }}>{label}: </Box>
      {children}
    </Typography>
  )
}

interface DetailActionsBarProps {
  onEdit?: () => void
  onDelete?: () => void
  onBack: () => void
  editLabel?: string
  deleteLabel?: string
  backLabel?: string
  extra?: ReactNode
}

/** Rodapé de ações (Editar/Excluir/Voltar) no padrão da tela de detalhes da família (#117). */
export function DetailActionsBar({
  onEdit,
  onDelete,
  onBack,
  editLabel = 'Editar',
  deleteLabel = 'Excluir',
  backLabel = 'Voltar',
  extra,
}: DetailActionsBarProps) {
  return (
    <Stack spacing={1} sx={{ pt: 1 }}>
      {extra}
      {(onEdit || onDelete) && (
        <Stack direction="row" spacing={3}>
          {onEdit && (
            <Button variant="text" startIcon={<EditOutlinedIcon />} onClick={onEdit} sx={{ fontWeight: 700 }}>
              {editLabel}
            </Button>
          )}
          {onDelete && (
            <Button variant="text" color="error" startIcon={<DeleteOutlineIcon />} onClick={onDelete} sx={{ fontWeight: 700 }}>
              {deleteLabel}
            </Button>
          )}
        </Stack>
      )}
      <Button
        variant="text"
        startIcon={<ArrowBackOutlinedIcon />}
        onClick={onBack}
        sx={{ fontWeight: 700, alignSelf: 'flex-start' }}
      >
        {backLabel}
      </Button>
    </Stack>
  )
}
