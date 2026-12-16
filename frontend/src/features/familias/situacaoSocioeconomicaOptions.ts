export const tipoMoradiaOptions = [
  { value: '', label: 'Não informado' },
  { value: 'PROPRIA', label: 'Própria' },
  { value: 'ALUGADA', label: 'Alugada' },
  { value: 'CEDIDA', label: 'Cedida' },
  { value: 'OCUPACAO_IRREGULAR', label: 'Ocupação irregular' },
  { value: 'SITUACAO_DE_RUA', label: 'Situação de rua' },
  { value: 'CASA_DE_PASSAGEM', label: 'Casa de passagem' },
  { value: 'ALBERGUE', label: 'Albergue' },
];

export const rendaOptions = [
  { value: '', label: 'Não informado' },
  { value: 'SEM_RENDA', label: 'Sem renda' },
  { value: 'ATE_1_SALARIO_MINIMO', label: 'Até 1 salário mínimo' },
  { value: 'DE_1_A_2_SALARIOS_MINIMOS', label: 'De 1 a 2 salários mínimos' },
  { value: 'DE_2_A_3_SALARIOS_MINIMOS', label: 'De 2 a 3 salários mínimos' },
  { value: 'ACIMA_DE_3_SALARIOS_MINIMOS', label: 'Acima de 3 salários mínimos' },
];

export const acessoAlimentacaoOptions = [
  { value: '', label: 'Não informado' },
  { value: 'sim', label: 'Sim' },
  { value: 'nao', label: 'Não' },
];


export const escolaridadeOptions = [
  { value: 'NAO_ALFABETIZADO', label: 'Não alfabetizado' },
  { value: 'ENS_FUND_INC', label: 'Ensino fundamental incompleto' },
  { value: 'ENS_FUN_COMP', label: 'Ensino fundamental completo' },
  { value: 'ENS_MED_INC', label: 'Ensino médio incompleto' },
  { value: 'ENS_MED_COMP', label: 'Ensino médio completo' },
  { value: 'ENS_SUP_INC', label: 'Ensino superior incompleto' },
  { value: 'ENS_SUP_COMP', label: 'Ensino superior completo' },
  { value: 'POS_GRAD', label: 'Pós-graduação' },
  { value: 'NAO_INFORMADO', label: 'Não informado' },
];

export const situacaoEmpregoOptions = [
  { value: 'EMPREGADO', label: 'Sim' },
  {
    value: 'DESEMPREGADO_BUSCANDO_EMPREGO',
    label: 'Não, mas está buscando emprego',
  },
  {
    value: 'DESEMPREGADO_NAO_BUSCANDO_EMPREGO',
    label: 'Não e não está buscando emprego',
  },
];
