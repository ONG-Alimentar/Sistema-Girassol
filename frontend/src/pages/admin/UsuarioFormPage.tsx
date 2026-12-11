
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Alert, Button, Container, Stack, Typography } from '@mui/material';

import { UsuarioForm } from '../../features/usuarios/UsuarioForm';
import { getUsuario } from '../../api/usuarios';
import { LoadingState } from '../../components/common/LoadingState';
import { ErrorState } from '../../components/common/ErrorState';

import {
  emptyUsuarioForm,
  toUsuarioFormValues,
} from '../../features/usuarios/types';

import type { UsuarioFormValues } from '../../features/usuarios/types';
import type { FormMode } from '../../components/forms/UnifiedForm';

export function UsuarioFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const mode: FormMode =
    id === undefined ? 'create' : 'edit';

  const usuarioId =
    id !== undefined ? Number(id) : undefined;

  const [initialValues, setInitialValues] =
    useState<UsuarioFormValues>(emptyUsuarioForm);

  const [loading, setLoading] = useState(mode === 'edit');
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode === 'create') {
      return;
    }

    if (
      usuarioId === undefined ||
      !Number.isSafeInteger(usuarioId) ||
      usuarioId <= 0
    ) {
      return;
    }

    let active = true;

    getUsuario(usuarioId)
      .then((usuario) => {
        if (active) {
          setInitialValues(toUsuarioFormValues(usuario));
        }
      })
      .catch(() => {
        if (active) {
          setError('Não foi possível carregar o usuário.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [mode, usuarioId]);

  if (
    mode === 'edit' &&
    (
      usuarioId === undefined ||
      !Number.isSafeInteger(usuarioId) ||
      usuarioId <= 0
    )
  ) {
    return <Alert severity="error">ID de usuário inválido.</Alert>;
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => navigate(0)} />;
  }

  return (
    <Container component="main" maxWidth="md" sx={{ py: 1 }}>
      <Stack spacing={3}>
        <Button
          variant="outlined"
          onClick={() => navigate(-1)}
          sx={{ alignSelf: 'flex-start' }}
        >
          Cancelar
        </Button>

        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          {mode === 'create'
            ? 'Cadastrar usuário'
            : 'Editar usuário'}
        </Typography>

        <UsuarioForm
          key={mode === 'create' ? 'create' : usuarioId}
          mode={mode}
          usuarioId={usuarioId}
          initialValues={initialValues}
          onSuccess={(usuario) => {
            navigate(`/admin/usuarios/${usuario.id}`);
          }}
        />
      </Stack>
    </Container>
  );
}
