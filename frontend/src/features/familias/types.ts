import type { FamiliaRequest, TipoMoradia, Renda, } from '../../api/familias'

export interface TelefoneFormValues {
  id?: number;
  numero: string;
}

export type FamiliaFormValues = {
  [K in Exclude<keyof FamiliaRequest, 'telefones' | 'enderecos' | 'dependentes' 
    | 'problemasSaude' | 'medicamentos' | 'substancias' | 'situacaoSocioeconomica' | 'servicosIds'>]: string;
} & {
  telefones: TelefoneFormValues[];
  enderecos: EnderecoFormValues[];
  dependentes: DependenteFormValues[];
  problemasSaude: ProblemaSaudeFormValues[];
  medicamentos: MedicamentoFormValues[];
  substancias: SubstanciaFormValues[];
  situacaoSocioeconomica: SituacaoSocioeconomicaFormValues;
  servicosIds: string[];
};

export interface EnderecoFormValues {
  id?: number;
  rua: string;
  bairro: string;
  numero: string;
  complemento: string;
  cidade: string;
  cep: string;
}

export interface DependenteFormValues {
  id?: number;
  nome: string;
  dataNascimento: string;
  parentesco: string;
  ocupacao: string;
}

export interface ProblemaSaudeFormValues {
  id?: number;
  descricao: string;
  gravidade: string;
}

export interface MedicamentoFormValues {
  id?: number;
  descricao: string;
  dosagem: string;
}

export interface SubstanciaFormValues {
  id?: number;
  descricao: string;
}

export type Escolaridade =
  | 'NAO_ALFABETIZADO'
  | 'ENS_FUND_INC'
  | 'ENS_FUN_COMP'
  | 'ENS_MED_INC'
  | 'ENS_MED_COMP'
  | 'ENS_SUP_INC'
  | 'ENS_SUP_COMP'
  | 'POS_GRAD'
  | 'NAO_INFORMADO';

export type SituacaoEmprego =
  | 'EMPREGADO'
  | 'DESEMPREGADO_BUSCANDO_EMPREGO'
  | 'DESEMPREGADO_NAO_BUSCANDO_EMPREGO';

  export interface SituacaoSocioeconomicaFormValues {
    profissao: string;
    escolaridade: Escolaridade | '';
    formacao: string;
    situacaoEmprego: SituacaoEmprego | '';
    tipoMoradia: TipoMoradia | '';
    renda: Renda | '';
    beneficio: string;
    acessoAlimentacao: 'sim' | 'nao' | '';
  }
