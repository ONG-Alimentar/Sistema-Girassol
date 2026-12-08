import { useState } from 'react';

import {
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';

import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { FileInput } from './FileInput';

afterEach(cleanup);

function createFile(name = 'estatuto.pdf') {
  return new File(
    ['conteúdo de teste'],
    name,
    { type: 'application/pdf' }
  );
}

function ControlledFileInput({
  existingFileName,
}: {
  existingFileName?: string;
}) {
  const [value, setValue] = useState<File | null>(null);

  return (
    <FileInput
      label="Arquivo"
      value={value}
      onChange={setValue}
      existingFileName={existingFileName}
    />
  );
}

describe('FileInput — campo compartilhado', () => {
  it('exibe o botão de seleção quando não há arquivo', () => {
    render(<ControlledFileInput />);

    expect(
      screen.getByRole('button', {
        name: 'Selecionar arquivo',
      })
    ).toBeInTheDocument();
  });

  it('notifica a seleção de um arquivo', () => {
    const onChange = vi.fn();
    const arquivo = createFile();

    render(
      <FileInput
        label="Arquivo"
        value={null}
        onChange={onChange}
      />
    );

    fireEvent.change(
      screen.getByLabelText('Arquivo'),
      {
        target: { files: [arquivo] },
      }
    );

    expect(onChange).toHaveBeenCalledWith(arquivo);
  });

  it('exibe o nome do arquivo selecionado', () => {
    render(<ControlledFileInput />);

    fireEvent.change(
      screen.getByLabelText('Arquivo'),
      {
        target: { files: [createFile()] },
      }
    );

    expect(
      screen.getByText('estatuto.pdf')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Substituir arquivo',
      })
    ).toBeInTheDocument();
  });

  it('permite remover o arquivo selecionado', () => {
    render(<ControlledFileInput />);

    fireEvent.change(
      screen.getByLabelText('Arquivo'),
      {
        target: { files: [createFile()] },
      }
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Remover arquivo selecionado',
      })
    );

    expect(
      screen.queryByText('estatuto.pdf')
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Selecionar arquivo',
      })
    ).toBeInTheDocument();
  });

  it('permite substituir o arquivo selecionado', () => {
    render(<ControlledFileInput />);

    const input = screen.getByLabelText('Arquivo');

    fireEvent.change(input, {
      target: {
        files: [createFile('primeiro.pdf')],
      },
    });

    fireEvent.change(input, {
      target: {
        files: [createFile('segundo.pdf')],
      },
    });

    expect(
      screen.getByText('segundo.pdf')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('primeiro.pdf')
    ).not.toBeInTheDocument();
  });

  it('exibe o arquivo existente durante a edição', () => {
    render(
      <ControlledFileInput
        existingFileName="original.pdf"
      />
    );

    expect(
      screen.getByText('original.pdf')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Arquivo atual')
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: 'Remover arquivo selecionado',
      })
    ).not.toBeInTheDocument();
  });

  it('restaura o arquivo original ao remover a nova seleção', () => {
    render(
      <ControlledFileInput
        existingFileName="original.pdf"
      />
    );

    fireEvent.change(
      screen.getByLabelText('Arquivo'),
      {
        target: {
          files: [createFile('novo.pdf')],
        },
      }
    );

    expect(
      screen.getByText('novo.pdf')
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Remover arquivo selecionado',
      })
    );

    expect(
      screen.getByText('original.pdf')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('novo.pdf')
    ).not.toBeInTheDocument();
  });

  it('exibe mensagens de erro', () => {
    render(
      <FileInput
        label="Arquivo"
        value={null}
        onChange={vi.fn()}
        error="Formato de arquivo inválido."
      />
    );

    expect(
      screen.getByText('Formato de arquivo inválido.')
    ).toBeInTheDocument();
  });

  it('exibe o texto auxiliar quando não há erro', () => {
    render(
      <FileInput
        label="Arquivo"
        value={null}
        onChange={vi.fn()}
        helperText="Máximo de 10 MB."
      />
    );

    expect(
      screen.getByText('Máximo de 10 MB.')
    ).toBeInTheDocument();
  });

  it('impede interação quando está desabilitado', () => {
    render(
      <FileInput
        label="Arquivo"
        value={createFile()}
        onChange={vi.fn()}
        disabled
      />
    );

    expect(
      screen.getByLabelText('Arquivo')
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: 'Substituir arquivo',
      })
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: 'Remover arquivo selecionado',
      })
    ).toBeDisabled();
  });

  it('repassa os formatos aceitos ao input HTML', () => {
    render(
      <FileInput
        label="Arquivo"
        value={null}
        onChange={vi.fn()}
        accept=".pdf,.png"
      />
    );

    expect(
      screen.getByLabelText('Arquivo')
    ).toHaveAttribute('accept', '.pdf,.png');
  });
});