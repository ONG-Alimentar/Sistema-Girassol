import { apiFetch } from './client'

export interface FamiliaListItem {
  id: number
  nome: string
  dataCadastro: string | null
}

export interface FamiliaRequest {
  nome: string;
  nomeSocial: string | null;
  dataNascimento: string | null;
  genero: string | null;
  estadoCivil: string | null;
  indicacao: string | null;
  nomeMae: string | null;
  email: string | null;
  cpf: string | null;
  rg: string | null;
  nis: string | null;
  naturalidade: string | null;
  observacoes: string | null;
  telefones: TelefoneRequest[];
  enderecos: EnderecoRequest[];
  dependentes: DependenteRequest[];
  problemasSaude: ProblemaSaudeRequest[];
 medicamentos: MedicamentoRequest[];
 substancias: SubstanciaRequest[];
 situacaoSocioeconomica: SituacaoSocioeconomicaRequest | null;
 servicosIds: number[];
}

export interface FamiliaResponse extends FamiliaRequest {
  id: number;
  dataCadastro: string | null;
  situacaoSocioeconomica: SituacaoSocioeconomicaResponse | null;
}


export interface TelefoneRequest {
  id: number | null;
  numero: string;
}

export interface TelefoneResponse {
  id: number;
  numero: string;
}

export interface EnderecoRequest {
  id: number | null;
  rua: string;
  bairro: string;
  numero: string;
  complemento: string;
  cidade: string;
  cep: string;
}

export interface EnderecoResponse extends EnderecoRequest {}


export interface DependenteRequest {
  id: number | null;
  nome: string;
  dataNascimento: string | null;
  parentesco: string;
  ocupacao: string;
}

export interface DependenteResponse
  extends Omit<DependenteRequest, 'id'> {
  id: number;
}

export interface ProblemaSaudeRequest {
  id: number | null;
  descricao: string;
  gravidade: string;
}

export interface ProblemaSaudeResponse
  extends Omit<ProblemaSaudeRequest, 'id'> {
  id: number;
}

export interface MedicamentoRequest {
  id: number | null;
  descricao: string;
  dosagem: string;
}

export interface MedicamentoResponse
  extends Omit<MedicamentoRequest, 'id'> {
  id: number;
}

export interface SubstanciaRequest {
  id: number | null;
  descricao: string;
}

export interface SubstanciaResponse
  extends Omit<SubstanciaRequest, 'id'> {
  id: number;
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

export interface SituacaoSocioeconomicaRequest {
  profissao: string | null;
  escolaridade: Escolaridade | null;
  situacaoEmprego: SituacaoEmprego | null;
  formacao: string | null;
  tipoMoradia: TipoMoradia | null;  
  renda: Renda | null;
  beneficio: string | null;
  acessoAlimentacao: boolean | null;
}

export interface SituacaoSocioeconomicaResponse
  extends SituacaoSocioeconomicaRequest {
  id: number;
}


export type TipoMoradia =
  | 'PROPRIA'
  | 'ALUGADA'
  | 'CEDIDA'
  | 'OCUPACAO_IRREGULAR'
  | 'SITUACAO_DE_RUA'
  | 'CASA_DE_PASSAGEM'
  | 'ALBERGUE';

export type Renda =
  | 'SEM_RENDA'
  | 'ATE_1_SALARIO_MINIMO'
  | 'DE_1_A_2_SALARIOS_MINIMOS'
  | 'DE_2_A_3_SALARIOS_MINIMOS'
  | 'ACIMA_DE_3_SALARIOS_MINIMOS';

  const BASE_PATH = '/api/familias'

export function getFamilia(
  id: number
): Promise<FamiliaResponse> {
  return apiFetch<FamiliaResponse>(`${BASE_PATH}/${id}`)
}

export function createFamilia(
  data: FamiliaRequest
): Promise<FamiliaResponse> {
  return apiFetch<FamiliaResponse>(BASE_PATH, {
    method: 'POST',
    body: data,
  })
}

export function updateFamilia(
  id: number,
  data: FamiliaRequest
): Promise<FamiliaResponse> {
  return apiFetch<FamiliaResponse>(`${BASE_PATH}/${id}`, {
    method: 'PUT',
    body: data,
  })
}

export function deleteFamilia(id: number): Promise<void> {
  return apiFetch<void>(`${BASE_PATH}/${id}`, {
    method: 'DELETE',
  })
}