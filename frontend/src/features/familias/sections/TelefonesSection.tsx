import { Repeater, TextInput } from '../../../components/fields';

export interface TelefoneFormValues {
  id?: number;
  numero: string;
}

interface TelefonesSectionProps {
  value: TelefoneFormValues[];
  onChange: (telefones: TelefoneFormValues[]) => void;
  error?: string;
  disabled?: boolean;
}

function formatarTelefone(valor: string): string {
  const numeros = valor.replace(/\D/g, '').slice(0, 11);

  if (numeros.length <= 2) {
    return numeros.length > 0 ? `(${numeros}` : '';
  }

  if (numeros.length <= 6) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
  }

  if (numeros.length <= 10) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`;
  }

  return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`;
}

export function TelefonesSection({
  value,
  onChange,
  error,
  disabled = false,
}: TelefonesSectionProps) {
  return (
    <Repeater<TelefoneFormValues>
      label="Telefones"
      value={value}
      onChange={onChange}
      error={error}
      disabled={disabled}
      createEmpty={() => ({
        numero: '',
      })}
      getItemLabel={(telefone) => telefone.numero}
      validateItem={(telefone) => {
        if (!telefone.numero.trim()) {
          return 'Informe o número do telefone.';
        }

        return undefined;
      }}
      renderForm={({ item, onChange }) => (
        <TextInput
          label="Número do telefone"
          value={item.numero}
          onChange={(numero) =>
            onChange({
              ...item,
              numero: formatarTelefone(numero),
            })
          }
          required
        />
      )}
    />
  );
}