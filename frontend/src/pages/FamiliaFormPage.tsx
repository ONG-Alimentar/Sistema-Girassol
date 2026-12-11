
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Alert, Button, Container, Stack, Typography } from '@mui/material';

import { FamiliaForm } from '../features/familias/FamiliaForm';
import { getFamilia } from '../api/familias';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';

import { emptyFamiliaForm, toFamiliaFormValues, } from '../features/familias/familiaMappers';

import type { FamiliaFormValues } from '../features/familias/types';
import type { FormMode } from '../components/forms/UnifiedForm';

export function FamiliaFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const mode: FormMode =
    id === undefined ? 'create' : 'edit';

  const familiaId =
    id !== undefined ? Number(id) : undefined;

  const [initialValues, setInitialValues] =
    useState<FamiliaFormValues>(emptyFamiliaForm);

  const [loading, setLoading] = useState(mode === 'edit');
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode === 'create') {
      return;
    }

    if (
      familiaId === undefined ||
      !Number.isSafeInteger(familiaId) ||
      familiaId <= 0
    ) {
      return;
    }

    let active = true;

    getFamilia(familiaId)
      .then((familia) => {
        if (active) {
          setInitialValues(toFamiliaFormValues(familia));
        }
      })
      .catch(() => {
        if (active) {
          setError('Não foi possível carregar a família.');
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
  }, [mode, familiaId]);

  if (
    mode === 'edit' &&
    (
      familiaId === undefined ||
      !Number.isSafeInteger(familiaId) ||
      familiaId <= 0
    )
  ) {
    return <Alert severity="error">ID de família inválido.</Alert>;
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
            ? 'Cadastrar família'
            : 'Editar família'}
        </Typography>

        <FamiliaForm
          key={mode === 'create' ? 'create' : familiaId}
          mode={mode}
          familiaId={familiaId}
          initialValues={initialValues}
          onSuccess={(familia) => {
            navigate(`/familias/${familia.id}`);
          }}
        />
      </Stack>
    </Container>
  );
}
