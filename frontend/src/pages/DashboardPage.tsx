import { useNavigate } from 'react-router-dom'
import { Box, Card, CardActionArea, Typography } from '@mui/material'
import { useAuth } from '../auth/useAuth.ts'
import { cargoLabel } from '../auth/cargo.ts'
import { MODULES } from '../navigation/modules.ts'

export function DashboardPage() {
  const { user, can } = useAuth()
  const navigate = useNavigate()

  const cargo = cargoLabel(user?.cargos)
  const shortcuts = MODULES.filter((m) => can(m.permission))

  return (
    <Box component="section">
      <Typography variant="h1" sx={{ fontSize: '1.75rem', mb: 0.5 }}>
        Olá, {cargo}!
      </Typography>
      <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
        {user?.nome ?? user?.email} — escolha um atalho para começar.
      </Typography>

        <Box
            sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            }}
        >
            {shortcuts.map((m) => {
                const Icon = m.icon
                return (
                    <Card key={m.path} sx={{ display: 'flex' }}>
                        <CardActionArea
                            onClick={() => navigate(`/${m.path}`)}
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 1,
                                p: 2,
                                minHeight: 120,
                                height: '100%',
                                width: '100%',
                            }}
                        >
                            <Icon sx={{ fontSize: 40, color: 'primary.main' }} />
                            <Typography
                                variant="subtitle1"
                                component="h2"
                                sx={{ fontWeight: 700, textAlign: 'center', lineHeight: 1.2 }}
                            >
                                {m.label}
                            </Typography>
                        </CardActionArea>
                    </Card>
                )
            })}
        </Box>
    </Box>
  )
}
