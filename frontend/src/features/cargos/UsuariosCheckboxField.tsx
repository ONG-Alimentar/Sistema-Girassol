import { useEffect, useState } from 'react'
import { Alert, CircularProgress, Stack } from '@mui/material'

import { CheckboxGroup } from '../../components/fields'
import { getAllUsuarios } from '../../api/usuarios'
import type { UsuarioListItem } from '../../api/usuarios'

interface Props {
  value: string[]
  onChange: (value: string[]) => void
  error?: string
  disabled?: boolean
}

export function UsuariosCheckboxField({ value, onChange, error, disabled = false }: Props) {
  const [usuarios, setUsuarios] = useState<UsuarioListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    let ativo = true

    getAllUsuarios()
      .then((resultado) => {
        if (ativo) setUsuarios(resultado)
      })
      .catch(() => {
        if (ativo) setLoadError(true)
      })
      .finally(() => {
        if (ativo) setLoading(false)
      })

    return () => {
      ativo = false
    }
  }, [])

  if (loading) {
    return (
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <CircularProgress size={20} />
        <span>Carregando usuários...</span>
      </Stack>
    )
  }

  if (loadError) {
    return <Alert severity="error">Não foi possível carregar os usuários disponíveis.</Alert>
  }

  if (usuarios.length === 0) {
    return <Alert severity="info">Nenhum usuário está cadastrado no sistema.</Alert>
  }

  const options = usuarios.map((usuario) => ({
    value: String(usuario.id),
    label: `${usuario.nome} (${usuario.email})`,
  }))

  return (
    <CheckboxGroup
      label="Usuários vinculados"
      value={value}
      onChange={onChange}
      options={options}
      error={error}
      disabled={disabled}
    />
  )
}
