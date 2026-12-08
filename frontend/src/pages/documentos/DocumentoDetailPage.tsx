import { useState } from 'react';
import { Button, Stack, Typography } from '@mui/material';

import DownloadIcon from '@mui/icons-material/Download';
import DeleteIcon from '@mui/icons-material/Delete';

import { useNavigate, useParams } from 'react-router-dom';

import {
  deleteDocumento,
  downloadDocumento,
  type DocumentoResponse,
} from '../../api/documentos';

import { ApiError } from '../../api/client';

import {
  DetailView,
  type DetailField,
} from '../../components/common/DetailView';

import { ConfirmDialog } from '../../components/common/ConfirmDialog';

import { useAuth } from '../../auth/useAuth';
import { useConfirm } from '../../hooks/useConfirm';
import { useToast } from '../../hooks/useToast';

function formatDate(value: unknown): string {
  if (typeof value !== 'string' || !value) {
    return '—';
  }

  const parts = value.slice(0, 10).split('-');

  return parts.length === 3
    ? parts.reverse().join('/')
    : value;
}

const fields: DetailField<DocumentoResponse>[] = [
  {
    field: 'nome',
    label: 'Nome do documento',
  },
  {
    field: 'descricao',
    label: 'Descrição',
    render: (value) => String(value || '—'),
  },
  {
    field: 'dataUpload',
    label: 'Data de adição',
    render: formatDate,
  },
  {
    field: 'nomeArquivo',
    label: 'Arquivo',
  },
];

export function DocumentoDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { can } = useAuth();
  const { showToast } = useToast();
  const { confirm, confirmDialogProps } = useConfirm();

  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDownload(documento: DocumentoResponse) {
    setDownloading(true);

    try {
      const blob = await downloadDocumento(documento.id);
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');

      try {
        link.href = url;
        link.download = documento.nomeArquivo;

        document.body.appendChild(link);
        link.click();

        showToast('Download iniciado.', 'success');
      } finally {
        link.remove();

        window.setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 1000);
      }
    } catch (cause) {
      showToast(
        cause instanceof ApiError
          ? cause.message
          : 'Não foi possível baixar o documento.',
        'error'
      );
    } finally {
      setDownloading(false);
    }
  }

  async function handleExcluir(documento: DocumentoResponse) {
    const ok = await confirm({
      title: 'Excluir documento',
      message:
        `Excluir o documento "${documento.nome}"? ` +
        'Esta ação não pode ser desfeita.',
      confirmText: 'Excluir',
      color: 'error',
    });

    if (!ok) return;

    setDeleting(true);

    try {
      await deleteDocumento(documento.id);

      showToast(
        'Documento excluído com sucesso.',
        'success'
      );

      navigate('/documentacao');
    } catch (cause) {
      showToast(
        cause instanceof ApiError
          ? cause.message
          : 'Não foi possível excluir o documento.',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Stack spacing={3} sx={{ width: '100%', maxWidth: 720, minWidth: 0 }}>
        <Button
          variant="outlined"
          onClick={() => navigate('/documentacao')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Voltar à listagem
        </Button>

        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          Detalhes do documento
        </Typography>

        <DetailView<DocumentoResponse>
          endpoint="/api/documentos"
          id={id}
          fields={fields}
          onEdit={
            can('DOCUMENTACAO:UPDATE') && !deleting
              ? (documento) =>
                navigate(`/documentacao/${documento.id}/editar`)
              : undefined
          }
          renderActions={(documento) => (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
            >
              {can('DOCUMENTACAO:READ') && (
                <Button
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  disabled={downloading || deleting}
                  onClick={() => handleDownload(documento)}
                >
                  {downloading ? 'Baixando...' : 'Baixar'}
                </Button>
              )}

              {can('DOCUMENTACAO:DELETE') && (
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteIcon />}
                  disabled={deleting || downloading}
                  onClick={() => handleExcluir(documento)}
                >
                  {deleting ? 'Excluindo...' : 'Excluir'}
                </Button>
              )}
            </Stack>
          )}
        />
      <ConfirmDialog {...confirmDialogProps} />
    </Stack>
  );
}