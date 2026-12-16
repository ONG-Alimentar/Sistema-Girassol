import type { FamiliaRequest, FamiliaResponse, } from '../../api/familias';

import type { FamiliaFormValues, SituacaoSocioeconomicaFormValues, } from './types';

export const emptySituacaoSocioeconomica: SituacaoSocioeconomicaFormValues = {
  profissao: '',
  escolaridade: '',
  formacao: '',
  situacaoEmprego: '',
  tipoMoradia: '',
  renda: '',
  beneficio: '',
  acessoAlimentacao: '',
};



export const emptyFamiliaForm: FamiliaFormValues = {
  nome: '',
  nomeSocial: '',
  dataNascimento: '',
  genero: '',
  estadoCivil: '',
  indicacao: '',
  nomeMae: '',
  email: '',
  cpf: '',
  rg: '',
  nis: '',
  naturalidade: '',
  observacoes: '',
  telefones: [],
  enderecos: [],
  dependentes: [],
  problemasSaude: [],
  medicamentos: [],
  substancias: [],
  situacaoSocioeconomica: { ...emptySituacaoSocioeconomica },
  servicosIds: [],
};


export function toFamiliaRequest(
  values: FamiliaFormValues
): FamiliaRequest {
  const optional = (value: string) =>
    value.trim() === '' ? null : value.trim();

  return {
    nome: values.nome.trim(),
    nomeSocial: optional(values.nomeSocial),
    dataNascimento: optional(values.dataNascimento),
    genero: optional(values.genero),
    estadoCivil: optional(values.estadoCivil),
    indicacao: optional(values.indicacao),
    nomeMae: optional(values.nomeMae),
    email: optional(values.email),
    cpf: optional(values.cpf),
    rg: optional(values.rg),
    nis: optional(values.nis),
    naturalidade: optional(values.naturalidade),
    observacoes: optional(values.observacoes),
    telefones: values.telefones.map((telefone) => ({
        id: telefone.id ?? null,
        numero: telefone.numero.trim(),
    })),
    enderecos: values.enderecos.map((endereco) => ({
        ...endereco,
        id: endereco.id ?? null,
    })),
    dependentes: values.dependentes.map((dependente) => ({
        id: dependente.id ?? null,
        nome: dependente.nome.trim(),
        dataNascimento: optional(dependente.dataNascimento),
        parentesco: dependente.parentesco.trim(),
        ocupacao: dependente.ocupacao.trim(),
    })),
    problemasSaude: values.problemasSaude.map((problema) => ({
        id: problema.id ?? null,
        descricao: problema.descricao.trim(),
        gravidade: problema.gravidade.trim(),
    })),
    medicamentos: values.medicamentos.map((medicamento) => ({
        id: medicamento.id ?? null,
        descricao: medicamento.descricao.trim(),
        dosagem: medicamento.dosagem.trim(),
    })),
    substancias: values.substancias.map((substancia) => ({
        id: substancia.id ?? null,
        descricao: substancia.descricao.trim(),
    })),
    situacaoSocioeconomica: {
    profissao: optional(values.situacaoSocioeconomica.profissao),
    escolaridade: values.situacaoSocioeconomica.escolaridade || null,
    formacao: optional(values.situacaoSocioeconomica.formacao),
    situacaoEmprego: values.situacaoSocioeconomica.situacaoEmprego || null,
    tipoMoradia: values.situacaoSocioeconomica.tipoMoradia || null,
    renda: values.situacaoSocioeconomica.renda || null,
    beneficio: optional(values.situacaoSocioeconomica.beneficio),
    acessoAlimentacao:
        values.situacaoSocioeconomica.acessoAlimentacao === 'sim'
        ? true
        : values.situacaoSocioeconomica.acessoAlimentacao === 'nao'
            ? false
            : null,
    },
        servicosIds: values.servicosIds.map(Number),
    };
}

export function toFamiliaFormValues(
  familia: FamiliaResponse
): FamiliaFormValues {
  return {
    nome: familia.nome ?? '',
    nomeSocial: familia.nomeSocial ?? '',
    dataNascimento: familia.dataNascimento ?? '',
    genero: familia.genero ?? '',
    estadoCivil: familia.estadoCivil ?? '',
    indicacao: familia.indicacao ?? '',
    nomeMae: familia.nomeMae ?? '',
    email: familia.email ?? '',
    cpf: familia.cpf ?? '',
    rg: familia.rg ?? '',
    nis: familia.nis ?? '',
    naturalidade: familia.naturalidade ?? '',
    observacoes: familia.observacoes ?? '',
    telefones: familia.telefones.map((telefone) => ({
        id: telefone.id ?? undefined,
        numero: telefone.numero,
    })),
    enderecos: (familia.enderecos ?? []).map((endereco) => ({
        ...endereco,
        id: endereco.id ?? undefined,
    })),
    dependentes: (familia.dependentes ?? []).map((dependente) => ({
        id: dependente.id ?? undefined,
        nome: dependente.nome ?? '',
        dataNascimento: dependente.dataNascimento ?? '',
        parentesco: dependente.parentesco ?? '',
        ocupacao: dependente.ocupacao ?? '',
    })),
    problemasSaude: (familia.problemasSaude ?? []).map((problema) => ({
        id: problema.id ?? undefined,
        descricao: problema.descricao ?? '',
        gravidade: problema.gravidade ?? '',
    })),

    medicamentos: (familia.medicamentos ?? []).map((medicamento) => ({
        id: medicamento.id ?? undefined,
        descricao: medicamento.descricao ?? '',
        dosagem: medicamento.dosagem ?? '',
    })),

    substancias: (familia.substancias ?? []).map((substancia) => ({
        id: substancia.id ?? undefined,
        descricao: substancia.descricao ?? '',
    })),

    situacaoSocioeconomica: {
        profissao:
            familia.situacaoSocioeconomica?.profissao ?? '',

        escolaridade:
            familia.situacaoSocioeconomica?.escolaridade ?? '',

        formacao:
            familia.situacaoSocioeconomica?.formacao ?? '',

        situacaoEmprego:
            familia.situacaoSocioeconomica?.situacaoEmprego ?? '',

        tipoMoradia:
            familia.situacaoSocioeconomica?.tipoMoradia ?? '',

        renda:
            familia.situacaoSocioeconomica?.renda ?? '',

        beneficio:
            familia.situacaoSocioeconomica?.beneficio ?? '',

        acessoAlimentacao:
            familia.situacaoSocioeconomica?.acessoAlimentacao === true
            ? 'sim'
            : familia.situacaoSocioeconomica?.acessoAlimentacao === false
                ? 'nao'
                : '',
        },
    servicosIds: (familia.servicosIds ?? []).map(String),
  };
}