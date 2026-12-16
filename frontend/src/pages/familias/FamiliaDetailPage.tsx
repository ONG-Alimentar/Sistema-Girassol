import { useEffect, useState } from 'react'
import { Avatar, Card, CardActionArea, Container, Divider, Stack, Typography } from '@mui/material'
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DetailActionsBar, DetailFieldRow, DetailHeaderCard, DetailSectionCard } from '../../components/common/DetailLayout'
import { DetailView, type DetailField } from '../../components/common/DetailView'
import { useAuth } from '../../auth/useAuth'
import { useConfirm } from '../../hooks/useConfirm'
import { useToast } from '../../hooks/useToast'
import { MODULES } from '../../navigation/modules'
import { getServicos, type ServicoResponse } from '../../api/servicos'
import { deleteFamilia, type EnderecoRequest, type FamiliaResponse, } from '../../api/familias'

type Familia = FamiliaResponse

const GENERO_LABELS: Record<string, string> = {
  MASCULINO: 'Masculino', FEMININO: 'Feminino', OUTRO: 'Outro',
}
const ESTADO_CIVIL_LABELS: Record<string, string> = {
  SOLTEIRO: 'Solteiro(a)', CASADO: 'Casado(a)', DIVORCIADO: 'Divorciado(a)',
  VIUVO: 'Viúvo(a)', UNIAO_ESTAVEL: 'União estável',
}
const INDICACAO_LABELS: Record<string, string> = {
  RECOMENDACAO_DE_AMIGOS_OU_CONHECIDOS: 'Recomendação de amigos/conhecidos',
  REDES_SOCIAIS: 'Redes sociais',
  ENCAMINHADO_REDE_PUBLICA: 'Encaminhado pela rede pública',
  OUTRA_MANEIRA: 'Outra maneira',
}
const TIPO_MORADIA_LABELS: Record<string, string> = {
  PROPRIA: 'Própria', ALUGADA: 'Alugada', CEDIDA: 'Cedida',
  OCUPACAO_IRREGULAR: 'Ocupação irregular', SITUACAO_DE_RUA: 'Situação de rua',
  CASA_DE_PASSAGEM: 'Casa de passagem',
  ALBERGUE: 'Albergue',
}
const RENDA_LABELS: Record<string, string> = {
  SEM_RENDA: 'Sem renda',
  ATE_1_SALARIO_MINIMO: 'Até 1 salário mínimo',
  DE_1_A_2_SALARIOS_MINIMOS: 'De 1 a 2 salários mínimos',
  DE_2_A_3_SALARIOS_MINIMOS: 'De 2 a 3 salários mínimos',
  ACIMA_DE_3_SALARIOS_MINIMOS: 'Acima de 3 salários mínimos',
}

const ESCOLARIDADE_LABELS: Record<string, string> = {
  NAO_ALFABETIZADO: 'Não alfabetizado',
  ENS_FUND_INC: 'Ensino fundamental incompleto',
  ENS_FUN_COMP: 'Ensino fundamental completo',
  ENS_MED_INC: 'Ensino médio incompleto',
  ENS_MED_COMP: 'Ensino médio completo',
  ENS_SUP_INC: 'Ensino superior incompleto',
  ENS_SUP_COMP: 'Ensino superior completo',
  POS_GRAD: 'Pós-graduação',
  NAO_INFORMADO: 'Não informado',
}

const SITUACAO_EMPREGO_LABELS: Record<string, string> = {
  EMPREGADO: 'Sim',
  DESEMPREGADO_BUSCANDO_EMPREGO: 'Não, mas está buscando emprego',
  DESEMPREGADO_NAO_BUSCANDO_EMPREGO: 'Não e não está buscando emprego',
}

function formatDate(value: unknown): string {
  if (typeof value !== 'string' || !value) return '—'
  const parts = value.slice(0, 10).split('-')
  return parts.length === 3 ? parts.reverse().join('/') : value
}

function label(map: Record<string, string>, value: unknown): string {
  return typeof value === 'string' ? (map[value] ?? value) : '—'
}

function formatEndereco(e: EnderecoRequest): string {
  const linha = [e.rua, e.numero].filter(Boolean).join(', ')
  const local = [e.bairro, e.cidade].filter(Boolean).join(', ')
  const partes = [linha, local].filter(Boolean)
  return partes.length ? partes.join(' - ') : '—'
}

function simNao(value: boolean | null): string {
  return value == null ? '—' : value ? 'Sim' : 'Não'
}

const personalFieldsBeforeContact: DetailField<Familia>[] = [
  { field: 'nome', label: 'Nome completo' },
  { field: 'nomeSocial', label: 'Nome social' },
  { field: 'dataNascimento', label: 'Data de nascimento', render: formatDate },
  { field: 'naturalidade', label: 'Naturalidade' },
  { field: 'genero', label: 'Gênero', render: (v) => label(GENERO_LABELS, v) },
  { field: 'estadoCivil', label: 'Estado civil', render: (v) => label(ESTADO_CIVIL_LABELS, v) },
  { field: 'nomeMae', label: 'Nome da mãe' },
  { field: 'cpf', label: 'CPF' },
  { field: 'rg', label: 'RG' },
  { field: 'nis', label: 'NIS' },
]
const personalFieldsAfterContact: DetailField<Familia>[] = [
  { field: 'email', label: 'Email' },
  { field: 'indicacao', label: 'Como chegou', render: (v) => label(INDICACAO_LABELS, v) },
  { field: 'dataCadastro', label: 'Cadastrada em', render: formatDate },
]

const FAMILY_SERVICE_PATHS = ['cestas', 'roupas', 'juridico', 'psicologico']

export function FamiliaDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { can } = useAuth()
  const { showToast } = useToast()
  const { confirm, confirmDialogProps } = useConfirm()

  const services = MODULES.filter(
    (m) => FAMILY_SERVICE_PATHS.includes(m.path) && can(m.permission),
  )

  const [servicosCatalogo, setServicosCatalogo] = useState<ServicoResponse[]>([])

  useEffect(() => {
    let ativo = true
    getServicos()
      .then((resultado) => {
        if (ativo) setServicosCatalogo(resultado)
      })
      .catch(() => {
      })
    return () => {
      ativo = false
    }
  }, [])

  function nomeServico(id: number): string {
    return servicosCatalogo.find((s) => s.id === id)?.nome ?? `Serviço #${id}`
  }

  async function handleExcluir(familia: Familia) {
    const ok = await confirm({
      title: 'Excluir família',
      message: `Excluir "${familia.nome}"? Esta ação não pode ser desfeita.`,
      confirmText: 'Excluir',
      color: 'error',
    })
    if (!ok) return

    try {
      await deleteFamilia(familia.id);
      showToast('Família excluída.', 'success')
      navigate('/familias')
    } catch (cause) {
      showToast(
        cause instanceof ApiError ? cause.message : 'Não foi possível excluir a família.',
        'error',
      )
    }
  }

  return (
    <Container component="main" maxWidth="sm" sx={{ py: 1 }}>
      <Stack spacing={2}>
        <Typography component="h1" variant="h4">Detalhes da família</Typography>

        <DetailView<Familia>
          endpoint="/api/familias"
          id={id}
          fields={[]}
          renderActions={(familia) => (
            <Stack spacing={2}>
              <DetailHeaderCard icon={PersonOutlineIcon} heading={familia.nome}>
                <DetailSectionCard title="Dados pessoais">
                  <Stack spacing={1}>
                    {personalFieldsBeforeContact.map((f) => {
                      const value = familia[f.field]
                      return (
                        <DetailFieldRow key={String(f.field)} label={f.label}>
                          {f.render ? f.render(value, familia) : String(value ?? '—')}
                        </DetailFieldRow>
                      )
                    })}
                    {familia.telefones.map((telefone, i) => (
                      <DetailFieldRow key={`telefone-${i}`} label="Telefone">
                        {telefone.numero}
                      </DetailFieldRow>
                    ))}
                    {familia.enderecos.map((endereco, i) => (
                      <DetailFieldRow key={`endereco-${i}`} label="Endereço">
                        {formatEndereco(endereco)}
                      </DetailFieldRow>
                    ))}
                    {personalFieldsAfterContact.map((f) => {
                      const value = familia[f.field]
                      return (
                        <DetailFieldRow key={String(f.field)} label={f.label}>
                          {f.render ? f.render(value, familia) : String(value ?? '—')}
                        </DetailFieldRow>
                      )
                    })}
                  </Stack>
                </DetailSectionCard>
              </DetailHeaderCard>

              {services.map((m) => {
                const Icon = m.icon
                const nome = m.label.charAt(0).toLowerCase() + m.label.slice(1)
                return (
                  <Card key={m.path} variant="outlined">
                    <CardActionArea
                      onClick={() => navigate(`/${m.path}?familia=${familia.id}`)}
                      sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 2 }}
                    >
                      <Typography component="span" variant="h6" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                        Gerenciar {nome}
                      </Typography>
                      <Avatar sx={{ bgcolor: 'secondary.main', color: 'primary.main', width: 56, height: 56, flexShrink: 0 }}>
                        <Icon sx={{ fontSize: 32 }} aria-hidden="true" />
                      </Avatar>
                    </CardActionArea>
                  </Card>
                )
              })}

              {familia.dependentes.length > 0 && (
                <DetailSectionCard title="Dependentes" nested={false}>
                  <Stack spacing={2} divider={<Divider />}>
                    {familia.dependentes.map((d, i) => (
                      <Stack key={i} spacing={0.5}>
                        <DetailFieldRow label="Nome">{d.nome ?? '—'}</DetailFieldRow>
                        <DetailFieldRow label="Data de nascimento">{formatDate(d.dataNascimento)}</DetailFieldRow>
                        <DetailFieldRow label="Parentesco">{d.parentesco ?? '—'}</DetailFieldRow>
                        <DetailFieldRow label="Ocupação/Escola">{d.ocupacao ?? '—'}</DetailFieldRow>
                      </Stack>
                    ))}
                  </Stack>
                </DetailSectionCard>
              )}

              
              {familia.situacaoSocioeconomica && (
                <DetailSectionCard title="Situação socioeconômica" nested={false}>
                  <Stack spacing={1}>
                    <DetailFieldRow label="Profissão">
                      {familia.situacaoSocioeconomica.profissao ?? '—'}
                    </DetailFieldRow>

                    <DetailFieldRow label="Escolaridade">
                      {label(ESCOLARIDADE_LABELS, familia.situacaoSocioeconomica.escolaridade)}
                    </DetailFieldRow>

                    <DetailFieldRow label="Formação">
                      {familia.situacaoSocioeconomica.formacao ?? '—'}
                    </DetailFieldRow>

                    <DetailFieldRow label="Empregado atualmente">
                      {label(SITUACAO_EMPREGO_LABELS, familia.situacaoSocioeconomica.situacaoEmprego)}
                    </DetailFieldRow>

                    <DetailFieldRow label="Tipo de moradia">
                      {label(TIPO_MORADIA_LABELS, familia.situacaoSocioeconomica.tipoMoradia)}
                    </DetailFieldRow>

                    <DetailFieldRow label="Renda">
                      {label(RENDA_LABELS, familia.situacaoSocioeconomica.renda)}
                    </DetailFieldRow>

                    <DetailFieldRow label="Benefício(s)">
                      {familia.situacaoSocioeconomica.beneficio ?? '—'}
                    </DetailFieldRow>

                    <DetailFieldRow label="Possui acesso à alimentação básica diariamente?">
                      {simNao(familia.situacaoSocioeconomica.acessoAlimentacao)}
                    </DetailFieldRow>
                  </Stack>
                </DetailSectionCard>
              )}

              {(familia.problemasSaude.length > 0 || familia.medicamentos.length > 0 || familia.substancias.length > 0) && (
                <DetailSectionCard title="Saúde" nested={false}>
                  <Stack spacing={2}>
                    {familia.problemasSaude.length > 0 && (
                      <Stack spacing={0.5}>
                        <Typography sx={{ fontWeight: 700 }}>Problemas de saúde</Typography>
                        {familia.problemasSaude.map((p, i) => (
                          <Typography key={i} sx={{ overflowWrap: 'anywhere' }}>
                            {p.descricao ?? '—'} — Gravidade: {p.gravidade ?? '—'}
                          </Typography>
                        ))}
                      </Stack>
                    )}
                    {familia.medicamentos.length > 0 && (
                      <Stack spacing={0.5}>
                        <Typography sx={{ fontWeight: 700 }}>Medicamentos utilizados</Typography>
                        {familia.medicamentos.map((m, i) => (
                          <Typography key={i} sx={{ overflowWrap: 'anywhere' }}>
                            {m.descricao ?? '—'} — Dosagem: {m.dosagem ?? '—'}
                          </Typography>
                        ))}
                      </Stack>
                    )}
                    {familia.substancias.length > 0 && (
                      <Stack spacing={0.5}>
                        <Typography sx={{ fontWeight: 700 }}>Substâncias psicoativas</Typography>
                        {familia.substancias.map((s, i) => (
                          <Typography key={i} sx={{ overflowWrap: 'anywhere' }}>{s.descricao}</Typography>
                        ))}
                      </Stack>
                    )}
                  </Stack>
                </DetailSectionCard>
              )}

              {familia.servicosIds.length > 0 && (
                <DetailSectionCard title="Serviços utilizados" nested={false}>
                  <Stack spacing={0.5}>
                    {familia.servicosIds.map((id) => (
                      <Typography key={id} sx={{ overflowWrap: 'anywhere' }}>{nomeServico(id)}</Typography>
                    ))}
                  </Stack>
                </DetailSectionCard>
              )}

              {familia.observacoes && (
                <DetailSectionCard nested={false}>
                  <DetailFieldRow label="Observações">{familia.observacoes}</DetailFieldRow>
                </DetailSectionCard>
              )}

              <DetailActionsBar
                onEdit={can('FAMILIA:UPDATE') ? () => navigate(`/familias/${familia.id}/editar`) : undefined}
                onDelete={can('FAMILIA:DELETE') ? () => handleExcluir(familia) : undefined}
                onBack={() => navigate('/familias')}
              />
            </Stack>
          )}
        />
      </Stack>

      <ConfirmDialog {...confirmDialogProps} />
    </Container>
  )
}
