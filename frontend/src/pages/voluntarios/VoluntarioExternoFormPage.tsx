import { useEffect, useState } from 'react'
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { getVoluntarioExterno } from '../../api/voluntariosExternos'
import { useToast } from '../../hooks/useToast'
import { VoluntarioExternoForm } from '../../features/voluntariosExternos/VoluntarioExternoForm'
import {
  emptyVoluntarioExternoForm,
  toVoluntarioExternoFormValues,
  type VoluntarioExternoFormValues,
} from '../../features/voluntariosExternos/types'
import type { FormMode } from '../../components/forms/UnifiedForm'

export function VoluntarioExternoFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const mode: FormMode = id === undefined ? 'create' : 'edit'
  const voluntarioId = id === undefined ? undefined : Number(id)
  const [initialValues, setInitialValues] = useState<VoluntarioExternoFormValues>(
    emptyVoluntarioExternoForm,
  )
  const [loading, setLoading] = useState(mode === 'edit')
  const [error, setError] = useState('')

  useEffect(() => {
    if (mode === 'create' || voluntarioId === undefined) return

    let active = true
    getVoluntarioExterno(voluntarioId)
      .then((voluntario) => {
        if (active) setInitialValues(toVoluntarioExternoFormValues(voluntario))
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof ApiError
            ? cause.message
            : 'Não foi possível carregar o voluntário externo.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [mode, voluntarioId])

  if (mode === 'edit' && (
    voluntarioId === undefined ||
    !Number.isSafeInteger(voluntarioId) ||
    voluntarioId <= 0
  )) {
    return <Alert severity="error">ID de voluntário externo inválido.</Alert>
  }

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>
  }
  if (error) return <Alert severity="error">{error}</Alert>

  return (
    <Box sx={{ maxWidth: 850, mx: 'auto' }}>
      <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
        {mode === 'create' ? 'Cadastrar voluntário externo' : 'Editar voluntário externo'}
      </Typography>
      <VoluntarioExternoForm
        key={mode === 'create' ? 'create' : voluntarioId}
        mode={mode}
        voluntarioId={voluntarioId}
        initialValues={initialValues}
        onSuccess={(voluntario) => {
          showToast(
            mode === 'create' ? 'Voluntário cadastrado.' : 'Voluntário atualizado.',
            'success',
          )
          navigate(`/voluntarios/${voluntario.id}`)
        }}
      />
      <Button variant="text" color="inherit" onClick={() => navigate(-1)} sx={{ mt: 2 }}>
        Voltar
      </Button>
    </Box>
  )
}
