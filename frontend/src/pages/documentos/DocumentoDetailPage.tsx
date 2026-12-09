import { useState } from 'react';
import { Button, Stack, Typography } from '@mui/material';

import DownloadIcon from '@mui/icons-material/Download';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';

import { useNavigate, useParams } from 'react-router-dom';

import {
  deleteDocumento,
  downloadDocumento,
  type DocumentoResponse,
} from '../../api/documentos';

import { ApiError } from '../../api/client';

import { DetailView } from '../../components/common/DetailView';
import { DetailActionsBar, DetailFieldRow, DetailHeaderCard, DetailSectionCard } from '../../components/common/DetailLayout';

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
    <Stack spacing={2} sx={{ width: '100%', maxWidth: 600, minWidth: 0, py: 1 }}>
      <Typography component="h1" variant="h4">
        Detalhes do documento
      </Typography>

      <DetailView<DocumentoResponse>
        endpoint="/api/documentos"
        id={id}
        fields={[]}
        renderActions={(documento) => (
          <Stack spacing={2}>
            <DetailHeaderCard icon={DescriptionOutlinedIcon} heading={documento.nome}>
              <DetailSectionCard title="Dados do documento">
                <Stack spacing={1}>
                  <DetailFieldRow label="Descrição">{documento.descricao || '—'}</DetailFieldRow>
                  <DetailFieldRow label="Data de adição">{formatDate(documento.dataUpload)}</DetailFieldRow>
                  <DetailFieldRow label="Arquivo">{documento.nomeArquivo}</DetailFieldRow>
                </Stack>
              </DetailSectionCard>
            </DetailHeaderCard>

            <DetailActionsBar
              onEdit={can('DOCUMENTACAO:UPDATE') && !deleting ? () => navigate(`/documentacao/${documento.id}/editar`) : undefined}
              onDelete={can('DOCUMENTACAO:DELETE') ? () => handleExcluir(documento) : undefined}
              deleteLabel={deleting ? 'Excluindo...' : 'Excluir'}
              onBack={() => navigate('/documentacao')}
              extra={
                can('DOCUMENTACAO:READ') && (
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    disabled={downloading || deleting}
                    onClick={() => handleDownload(documento)}
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    {downloading ? 'Baixando...' : 'Baixar'}
                  </Button>
                )
              }
            />
          </Stack>
        )}
      />
      <ConfirmDialog {...confirmDialogProps} />
    </Stack>
  );
}
