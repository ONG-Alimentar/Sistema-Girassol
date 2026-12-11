import { useEffect, useState } from 'react'
import { Alert, Button, Container, Stack, Typography } from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import { getVoluntarioExterno } from '../../api/voluntarios'
import type { VoluntarioExterno } from '../../api/voluntarios'
import { ErrorState } from '../../components/common/ErrorState'
import { LoadingState } from '../../components/common/LoadingState'
import type { FormMode } from '../../components/forms/UnifiedForm'
import { useToast } from '../../hooks/useToast'
import { VoluntarioExternoForm } from '../../features/voluntarios/VoluntarioExternoForm'
import type { VoluntarioExternoFormValues } from '../../features/voluntarios/types'
import { emptyVoluntarioExternoForm, toVoluntarioExternoFormValues } from '../../features/voluntarios/types'

export function VoluntarioExternoFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const mode: FormMode = id ? 'edit' : 'create'
  const parsedId = id ? Number(id) : undefined
  const [initialValues, setInitialValues] = useState<VoluntarioExternoFormValues>(emptyVoluntarioExternoForm)
  const [loading, setLoading] = useState(mode === 'edit')
  const [loadError, setLoadError] = useState<Error | null>(null)
  const [loadErrorId, setLoadErrorId] = useState<number>()
  const [loadedId, setLoadedId] = useState<number>()

  useEffect(() => {
    if (mode === 'create' || parsedId === undefined || !Number.isSafeInteger(parsedId) || parsedId <= 0) return

    let active = true
    getVoluntarioExterno(parsedId)
      .then((voluntario) => {
        if (active) {
          setInitialValues(toVoluntarioExternoFormValues(voluntario))
          setLoadedId(parsedId)
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setLoadError(cause instanceof Error ? cause : new Error('Não foi possível carregar o voluntário.'))
          setLoadErrorId(parsedId)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [mode, parsedId])

  function handleSuccess(voluntario: VoluntarioExterno) {
    showToast(mode === 'create' ? 'Voluntário cadastrado.' : 'Voluntário atualizado.', 'success')
    navigate(`/voluntarios/${voluntario.id}`)
  }

  if (mode === 'edit' && (parsedId === undefined || !Number.isSafeInteger(parsedId) || parsedId <= 0)) {
    return <Alert severity="error">ID de voluntário externo inválido.</Alert>
  }
  if (mode === 'edit' && (loading || loadedId !== parsedId) && loadErrorId !== parsedId) {
    return <LoadingState message="Carregando voluntário..." />
  }
  if (loadError && loadErrorId === parsedId) {
    return <ErrorState message={loadError.message} onRetry={() => navigate(0)} />
  }

  return (
    <Container component="main" maxWidth="md" sx={{ py: 1 }}>
      <Stack spacing={3}>
        <Button
          variant="outlined"
          onClick={() => navigate(mode === 'edit' && id ? `/voluntarios/${id}` : '/voluntarios')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Cancelar
        </Button>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          {mode === 'create' ? 'Cadastrar voluntário externo' : 'Editar voluntário externo'}
        </Typography>
        <VoluntarioExternoForm
          key={mode === 'create' ? 'create' : parsedId}
          mode={mode}
          id={parsedId}
          initialValues={initialValues}
          onSuccess={handleSuccess}
        />
      </Stack>
    </Container>
  )
}
