import { useEffect, useState } from 'react'
import { Box, Button, Checkbox, Container, FormControlLabel, Stack, Typography } from '@mui/material'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ApiError, apiFetch } from '../../api/client'
import { createCesta, getCesta, updateCesta, type CestaRequest } from '../../api/cestas'
import type { PaginatedList } from '../../api/pagination'
import { LoadingState } from '../../components/common/LoadingState'
import { ErrorState } from '../../components/common/ErrorState'
import { DateInput, NumberInput, Repeater, SelectInput, TextInput } from '../../components/fields'
import type { SelectOption } from '../../components/fields'
import { useToast } from '../../hooks/useToast'

const ITENS_PADRAO = [
  { descricao: 'Arroz', unidade: 'kg' },
  { descricao: 'Feijão', unidade: 'kg' },
  { descricao: 'Massa', unidade: 'pacote(s)' },
  { descricao: 'Óleo', unidade: 'garrafa(s)' },
  { descricao: 'Leite', unidade: 'litros' },
  { descricao: 'Café', unidade: 'pacote(s)' },
  { descricao: 'Farinha de trigo', unidade: 'kg' },
  { descricao: 'Bolacha', unidade: 'pacote(s)' },
  { descricao: 'Sal', unidade: 'kg' },
  { descricao: 'Açúcar', unidade: 'kg' },
  { descricao: 'Molho de tomate', unidade: 'pacote(s)' },
]

function normalizarDescricao(descricao: string) {
  return descricao
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

interface ItemForm {
  descricao: string
  quantidade: number | ''
}

interface FamiliaOption {
  id: number
  nome: string
}

export function CestaFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { showToast } = useToast()

  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState<Error | null>(null)
  const [salvando, setSalvando] = useState(false)

  const [familias, setFamilias] = useState<FamiliaOption[]>([])
  const [familiaId, setFamiliaId] = useState('')
  const [data, setData] = useState(() => {
    const hoje = new Date()
    const ano = hoje.getFullYear()
    const mes = String(hoje.getMonth() + 1).padStart(2, '0')
    const dia = String(hoje.getDate()).padStart(2, '0')

    return `${ano}-${mes}-${dia}`
  })
  const [itens, setItens] = useState<ItemForm[]>([])
  const [familiaErro, setFamiliaErro] = useState<string>()

  const [itensPadrao, setItensPadrao] = useState<Record<string, number | ''>>({})
  const padrao: Record<string, number | ''> = {}
  const personalizados: ItemForm[] = []

  useEffect(() => {
    let ativo = true
    async function carregar() {
      setCarregando(true)
      setErroCarga(null)
      try {
        const lista = await apiFetch<PaginatedList<FamiliaOption>>(
          '/api/familias?size=1000&sort=nome,asc',
        )
        if (!ativo) return
        setFamilias(lista.content)

        if (isEdit && id) {
          const cesta = await getCesta(id)
          if (!ativo) return
          setFamiliaId(String(cesta.familiaId))
          setData(cesta.data?.slice(0, 10) ?? '')
          const padrao: Record<string, number | ''> = {}
          const personalizados: ItemForm[] = []

          cesta.itens.forEach((item) => {
            const itemPadrao = ITENS_PADRAO.find(
              (padrao) =>
                normalizarDescricao(padrao.descricao) ===
                normalizarDescricao(item.descricao),
            )

            if (itemPadrao) {
              padrao[itemPadrao.descricao] = item.quantidade
            } else {
              personalizados.push({
                descricao: item.descricao,
                quantidade: item.quantidade,
              })
            }
          })

          setItensPadrao(padrao)
          setItens(personalizados)
        } else {
          const preFamilia = searchParams.get('familia')
          if (preFamilia) setFamiliaId(preFamilia)
        }
      } catch (cause) {
        if (ativo) setErroCarga(cause instanceof Error ? cause : new Error('Falha ao carregar.'))
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    carregar()
    return () => {
      ativo = false
    }
  }, [id, isEdit, searchParams])

  const familiaOptions: SelectOption[] = familias.map((f) => ({ value: String(f.id), label: f.nome }))

  async function handleSubmit() {
    const itensSelecionados: ItemForm[] = Object.entries(itensPadrao).map(
      ([descricao, quantidade]) => ({
        descricao,
        quantidade,
      }),
    )

    const todosItens = [...itensSelecionados, ...itens]

    setFamiliaErro(undefined)

    if (!familiaId) {
      setFamiliaErro('Selecione a família.')
      return
    }

    if (todosItens.length === 0) {
      showToast('Informe ao menos um item.', 'error')
      return
    }

    const itemInvalido = todosItens.some(
      (item) =>
        !item.descricao.trim() ||
        item.quantidade === '' ||
        Number(item.quantidade) <= 0,
    )

    if (itemInvalido) {
      showToast('Informe uma quantidade maior que zero para todos os itens.', 'error')
      return
    }

    const req: CestaRequest = {
      familiaId: Number(familiaId),
      data: data || null,
      itens: todosItens.map((item) => ({
        descricao: item.descricao.trim(),
        quantidade: Number(item.quantidade),
      })),
    }

    setSalvando(true)
    try {
      const salva = isEdit && id ? await updateCesta(id, req) : await createCesta(req)
      showToast(isEdit ? 'Doação atualizada.' : 'Doação registrada.', 'success')
      navigate(`/cestas/${salva.id}`)
    } catch (cause) {
      showToast(
        cause instanceof ApiError ? cause.message : 'Não foi possível salvar a doação.',
        'error',
      )
    } finally {
      setSalvando(false)
    }
  }

  if (carregando) return <LoadingState />
  if (erroCarga) return <ErrorState message={erroCarga.message} onRetry={() => navigate(0)} />

  return (
    <Container component="main" maxWidth="md" sx={{ py: 1 }}>
      <Stack spacing={3}>
        <Button
          variant="outlined"
          onClick={() => navigate(isEdit && id ? `/cestas/${id}` : '/cestas')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Cancelar
        </Button>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          {isEdit ? 'Editar doação de cesta' : 'Nova doação de cesta'}
        </Typography>

        <SelectInput
          label="Família"
          value={familiaId}
          onChange={setFamiliaId}
          options={familiaOptions}
          placeholder="Selecione a família"
          error={familiaErro}
          required
        />

        <DateInput label="Data" value={data} onChange={setData} />

          <Stack spacing={2}>
                    
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Itens recebidos na entrega
          </Typography>

          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
            <Button
              size="small"
              onClick={() => {
                setItensPadrao(
                  Object.fromEntries(
                    ITENS_PADRAO.map((item) => [item.descricao, 1]),
                  ),
                )
              }}
            >
              Marcar todos
            </Button>

            <Button
              size="small"
              color="inherit"
              onClick={() => setItensPadrao({})}
            >
              Desmarcar todos
            </Button>
          </Stack>

          <Stack spacing={1}>
            {ITENS_PADRAO.map((item) => {
              const selecionado = Object.prototype.hasOwnProperty.call(
                itensPadrao,
                item.descricao,
              )

              return (
                <Box
                  key={item.descricao}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    flexWrap: 'wrap',
                  }}
                >
                  <FormControlLabel
                    sx={{ minWidth: 210 }}
                    control={
                      <Checkbox
                        checked={selecionado}
                        onChange={(event) => {
                          setItensPadrao((anterior) => {
                            const novo = { ...anterior }

                            if (event.target.checked) {
                              novo[item.descricao] = 1
                            } else {
                              delete novo[item.descricao]
                            }

                            return novo
                          })
                        }}
                      />
                    }
                    label={`${item.descricao} (${item.unidade})`}
                  />

                  {selecionado && (
                    <Box sx={{ width: 130 }}>
                      <NumberInput
                        label={`Quantidade (${item.unidade})`}
                        value={itensPadrao[item.descricao]}
                        onChange={(quantidade) => {
                          setItensPadrao((anterior) => ({
                            ...anterior,
                            [item.descricao]: quantidade,
                          }))
                        }}
                        min={0}
                        step={1}
                      />
                    </Box>
                  )}
                </Box>
              )
            })}
          </Stack>
        </Stack>

        <Stack spacing={1}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Outros itens
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Utilize esta opção para adicionar itens que não estão na lista padrão.
          </Typography>
        </Stack>

        <Repeater<ItemForm>
          label="Itens"
          required
          value={itens}
          onChange={setItens}
          createEmpty={() => ({ descricao: '', quantidade: '' })}
          getItemLabel={(item) =>
            item.descricao ? `${item.descricao} — ${item.quantidade}` : 'Novo item'
          }
          validateItem={(item) => {
            if (!item.descricao.trim()) return 'Informe a descrição do item.'
            if (item.quantidade === '' || Number(item.quantidade) <= 0) {
              return 'A quantidade deve ser maior que zero.'
            }
            return undefined
          }}
          renderForm={({ item, onChange }) => (
            <Stack spacing={2}>
              <TextInput
                label="Descrição"
                value={item.descricao}
                onChange={(descricao) => onChange({ ...item, descricao })}
              />
              <NumberInput
                label="Quantidade"
                value={item.quantidade}
                onChange={(quantidade) => onChange({ ...item, quantidade })}
                min={0}
                step={0.5}
              />
            </Stack>
          )}
        />

        <Button variant="contained" onClick={handleSubmit} disabled={salvando} sx={{ alignSelf: 'flex-start' }}>
          {salvando ? 'Salvando…' : 'Salvar doação'}
        </Button>
      </Stack>
    </Container>
  )
}