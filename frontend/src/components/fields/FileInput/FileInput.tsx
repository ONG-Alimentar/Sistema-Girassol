import { useId, useRef } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  FormLabel,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';

import UploadFileIcon from '@mui/icons-material/UploadFile';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import CloseIcon from '@mui/icons-material/Close';

import type { BaseFieldProps } from '../types';

interface FileInputProps extends BaseFieldProps<File | null> {
  accept?: string;
  helperText?: string;
  existingFileName?: string;
}

export function FileInput({
  label,
  value,
  onChange,
  error,
  disabled = false,
  required = false,
  accept,
  helperText,
  existingFileName,
}: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const fileName = value?.name ?? existingFileName;

  function selecionarArquivo() {
    inputRef.current?.click();
  }

  function removerArquivo() {
    onChange(null);

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }

  return (
    <FormControl
      fullWidth
      error={Boolean(error)}
      disabled={disabled}
      required={required}
    >
      <FormLabel htmlFor={inputId} sx={{ mb: 1 }}>
        {label}
      </FormLabel>

      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        hidden
        onChange={(event) => {
          const arquivo = event.target.files?.[0];

          if (arquivo) {
            onChange(arquivo);
          }

          event.target.value = '';
        }}
      />

      <Box
        sx={{
          border: '1px dashed',
          borderColor: error ? 'error.main' : 'divider',
          borderRadius: 1,
          p: 2,
        }}
      >
        <Stack spacing={2}>
          {fileName && (
            <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center' }}
            >
              <InsertDriveFileOutlinedIcon color="action" />

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{ overflowWrap: 'anywhere' }}
                >
                  {fileName}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {value
                    ? `${(value.size / 1024 / 1024).toFixed(2)} MB`
                    : 'Arquivo atual'}
                </Typography>
              </Box>

              {value && (
                <IconButton
                  size="small"
                  disabled={disabled}
                  onClick={removerArquivo}
                  aria-label="Remover arquivo selecionado"
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              )}
            </Stack>
          )}

          <Button
            variant="outlined"
            startIcon={<UploadFileIcon />}
            disabled={disabled}
            onClick={selecionarArquivo}
          >
            {fileName ? 'Substituir arquivo' : 'Selecionar arquivo'}
          </Button>
        </Stack>
      </Box>

      <FormHelperText>
        {error || helperText || ' '}
      </FormHelperText>
    </FormControl>
  );
}