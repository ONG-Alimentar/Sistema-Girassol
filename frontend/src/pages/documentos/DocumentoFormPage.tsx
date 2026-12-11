import { useEffect, useMemo, useState } from 'react';
import { Button, Container, Stack, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';

import {
  createDocumento,
  getDocumento,
  updateDocumento,
  type DocumentoResponse,
} from '../../api/documentos';

import { UnifiedForm } from '../../components/forms/UnifiedForm';
import { LoadingState } from '../../components/common/LoadingState';
import { ErrorState } from '../../components/common/ErrorState';

import { DocumentoForm } from '../../features/documentos/DocumentoForm';

import {
  INITIAL_DOCUMENTO_VALUES,
  type DocumentoFormValues,
} from '../../features/documentos/types';

import {
  toFormValues,
  toRequest,
} from '../../features/documentos/documentoMappers';

import {
  validateDocumento,
} from '../../features/documentos/documentoValidation';

import { useToast } from '../../hooks/useToast';

export function DocumentoFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [documento, setDocumento] =
    useState<DocumentoResponse | null>(null);

  const [loading, setLoading] = useState(isEdit);

  const [error, setError] = useState<Error | null>(null);

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;

    setDocumento(null);
    setError(null);

    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    async function carregar() {
      try {
        const result = await getDocumento(Number(id));

        if (active) {
          setDocumento(result);
        }
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause
              : new Error('Não foi possível carregar o documento.')
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void carregar();

    return () => {
      active = false;
    };
  }, [id, refresh]);

  const initialValues = useMemo(
    () => documento
      ? toFormValues(documento)
      : INITIAL_DOCUMENTO_VALUES,
    [documento]
  );

  async function handleCreate(values: DocumentoFormValues) {
    if (!values.arquivo) {
      throw new Error('Selecione um arquivo.');
    }

    return createDocumento(
      toRequest(values),
      values.arquivo
    );
  }

  async function handleUpdate(values: DocumentoFormValues) {
    if (!id) {
      throw new Error('Documento inválido.');
    }

    return updateDocumento(
      Number(id),
      toRequest(values),
      values.arquivo
    );
  }

  function handleSuccess(result: DocumentoResponse) {
    showToast(
      isEdit
        ? 'Documento atualizado com sucesso.'
        : 'Documento cadastrado com sucesso.',
      'success'
    );

    navigate(`/documentacao/${result.id}`);
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <ErrorState
        message={error.message}
        onRetry={() => setRefresh((previous) => previous + 1)}
      />
    );
  }

  if (isEdit && documento?.id !== Number(id)) {
    return <LoadingState />;
  }

  return (
    <Container component="main" maxWidth="md" sx={{ py: 1 }}>
      <Stack spacing={3}>
        <Button
          variant="outlined"
          onClick={() =>
            navigate(
              isEdit
                ? `/documentacao/${id}`
                : '/documentacao'
            )
          }
          sx={{ alignSelf: 'flex-start' }}
        >
          Cancelar
        </Button>

        <Typography
          component="h1"
          variant="h4"
          sx={{ fontWeight: 700 }}
        >
          {isEdit ? 'Editar documento' : 'Cadastrar documento'}
        </Typography>

        <UnifiedForm<DocumentoFormValues, DocumentoResponse>
          key={id ?? 'create'}
          mode={isEdit ? 'edit' : 'create'}
          initialValues={initialValues}
          validate={(values) =>
            validateDocumento(values, isEdit)
          }
          onCreate={handleCreate}
          onUpdate={handleUpdate}
          onSuccess={handleSuccess}
          submitLabel="Salvar"
          renderFields={(props) => (
            <DocumentoForm
              {...props}
              isEdit={isEdit}
              existingFileName={documento?.nomeArquivo}
            />
          )}
        />
      </Stack>
    </Container>
  );
}