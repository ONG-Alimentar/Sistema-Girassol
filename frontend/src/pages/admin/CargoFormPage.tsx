
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Alert, Button, Container, Stack, Typography } from '@mui/material';

import { CargoForm } from '../../features/cargos/CargoForm';
import { getCargo } from '../../api/cargos';
import { LoadingState } from '../../components/common/LoadingState';
import { ErrorState } from '../../components/common/ErrorState';

import {
  emptyCargoForm,
  toCargoFormValues,
} from '../../features/cargos/types';

import type { CargoFormValues } from '../../features/cargos/types';
import type { FormMode } from '../../components/forms/UnifiedForm';

export function CargoFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const mode: FormMode =
    id === undefined ? 'create' : 'edit';

  const cargoId =
    id !== undefined ? Number(id) : undefined;

  const [initialValues, setInitialValues] =
    useState<CargoFormValues>(emptyCargoForm);

  const [loading, setLoading] = useState(mode === 'edit');
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode === 'create') {
      return;
    }

    if (
      cargoId === undefined ||
      !Number.isSafeInteger(cargoId) ||
      cargoId <= 0
    ) {
      return;
    }

    let active = true;

    getCargo(cargoId)
      .then((cargo) => {
        if (active) {
          setInitialValues(toCargoFormValues(cargo));
        }
      })
      .catch(() => {
        if (active) {
          setError('Não foi possível carregar o cargo.');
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
  }, [mode, cargoId]);

  if (
    mode === 'edit' &&
    (
      cargoId === undefined ||
      !Number.isSafeInteger(cargoId) ||
      cargoId <= 0
    )
  ) {
    return <Alert severity="error">ID de cargo inválido.</Alert>;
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
            ? 'Cadastrar cargo'
            : 'Editar cargo'}
        </Typography>

        <CargoForm
          key={mode === 'create' ? 'create' : cargoId}
          mode={mode}
          cargoId={cargoId}
          initialValues={initialValues}
          onSuccess={(cargo) => {
            navigate(`/admin/cargos/${cargo.id}`);
          }}
        />
      </Stack>
    </Container>
  );
}
