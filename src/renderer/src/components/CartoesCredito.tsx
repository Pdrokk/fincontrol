import { confirmarFinControl } from '../utils/dialogos'
import IconeBanco from './IconeBanco'
import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import Feedback from './Feedback'
import { gradienteBanco } from '../utils/coresBancos'
import CentralPagamentos from './CentralPagamentos'

interface Cartao {
  id: string
  arquivado: boolean
  contaId: string | null
  nome: string
  banco: string
  limiteCentavos: number
  limiteUtilizadoCentavos: number
  limiteDisponivelCentavos: number
  diaFechamento: number
  diaVencimento: number
}
interface Conta {
  id: string
  nome: string
  banco: string
  saldoAtualCentavos: number
}
interface Compra {
  id: string
  cartaoId: string
  descricao: string
  categoria: string
  data: string
  valorCentavos: number
  numeroParcelas: number
}
interface Fatura {
  cartaoId: string
  competencia: string
  vencimento: string
  totalCentavos: number
  quantidadeParcelas: number
  valorPagoCentavos: number
  saldoPendenteCentavos: number
  paga: boolean
  pagamentoId: string | null
  contaPagamentoId: string | null
  dataPagamento: string | null
}

function moeda(centavos: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    centavos / 100
  )
}

function paraCentavos(texto: string): number | null {
  const s = texto.trim()
  if (!/^\d+([,.]\d{1,2})?$/.test(s)) return null
  const [reais, centavos = ''] = s.replace(',', '.').split('.')
  const valor = Number(reais) * 100 + Number(centavos.padEnd(2, '0'))
  return Number.isSafeInteger(valor) ? valor : null
}

function dataLocal(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

interface Props {
  onAlteracao?: () => void
}

export default function CartoesCredito({ onAlteracao }: Props): React.JSX.Element {
  const [cartoes, setCartoes] = useState<Cartao[]>([])
  const [contas, setContas] = useState<Conta[]>([])
  const [compras, setCompras] = useState<Compra[]>([])
  const [faturas, setFaturas] = useState<Fatura[]>([])
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [cartaoExcluindoId, setCartaoExcluindoId] = useState<string | null>(null)
  const [erro, setErro] = useState('')
  const [secao, setSecao] = useState<'pagamentos' | 'compras' | 'gerenciar'>('pagamentos')
  const [cartaoEmFoco, setCartaoEmFoco] = useState('')
  const [focoVersao, setFocoVersao] = useState(0)
  const [aviso, setAviso] = useState('')
  const [erroFormulario, setErroFormulario] = useState('')

  const [banco, setBanco] = useState('')
  const [nome, setNome] = useState('')
  const [contaId, setContaId] = useState('')
  const [limite, setLimite] = useState('0')
  const [fechamento, setFechamento] = useState('25')
  const [vencimento, setVencimento] = useState('5')
  const [cartaoEditandoId, setCartaoEditandoId] = useState<string | null>(null)

  const [cartaoId, setCartaoId] = useState('')
  const [descricao, setDescricao] = useState('')
  const [categoria, setCategoria] = useState('Outros')
  const [valor, setValor] = useState('')
  const [parcelas, setParcelas] = useState('1')
  const [data, setData] = useState(dataLocal)

  async function atualizar(): Promise<void> {
    const [listaCartoes, listaContas, listaCompras, listaFaturas] = await Promise.all([
      window.fincontrol.listarCartoes(),
      window.fincontrol.listarContas(),
      window.fincontrol.listarComprasCartao(),
      window.fincontrol.listarFaturasPrevistas()
    ])
    setCartoes(listaCartoes)
    setContas(listaContas)
    setCompras(listaCompras)
    setFaturas(listaFaturas)
    // Invalida os indicadores do painel e relatórios após compras, pagamentos ou estornos.
    onAlteracao?.()
  }

  useEffect((): (() => void) => {
    let ativo = true
    Promise.all([
      window.fincontrol.listarCartoes(),
      window.fincontrol.listarContas(),
      window.fincontrol.listarComprasCartao(),
      window.fincontrol.listarFaturasPrevistas()
    ])
      .then(([c, b, comprasCarregadas, faturasCarregadas]): void => {
        if (ativo) {
          setCartoes(c)
          setContas(b)
          setCompras(comprasCarregadas)
          setFaturas(faturasCarregadas)
        }
      })
      .catch((falha: unknown): void => {
        console.error(falha)
        if (ativo) setErro('Não foi possível carregar cartões ou faturas.')
      })
      .finally((): void => {
        if (ativo) setCarregando(false)
      })
    return (): void => {
      ativo = false
    }
  }, [])

  function iniciarEdicaoCartao(cartao: Cartao): void {
    setCartaoEditandoId(cartao.id)
    setBanco(cartao.banco)
    setNome(cartao.nome)
    setContaId(cartao.contaId || '')
    setLimite((cartao.limiteCentavos / 100).toFixed(2).replace('.', ','))
    setFechamento(String(cartao.diaFechamento))
    setVencimento(String(cartao.diaVencimento))
    setErroFormulario('')
    setAviso('')
    setSecao('gerenciar')
    window.setTimeout(
      () =>
        document
          .getElementById('formulario-cartao')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      0
    )
  }

  function limparFormularioCartao(): void {
    setCartaoEditandoId(null)
    setBanco('')
    setNome('')
    setContaId('')
    setLimite('0')
    setFechamento('25')
    setVencimento('5')
  }

  function abrirCompra(cartao: Cartao): void {
    setCartaoId(cartao.id)
    setCartaoEmFoco(cartao.id)
    setErroFormulario('')
    setAviso('')
    setSecao('compras')
  }

  function abrirPagamentos(cartao: Cartao): void {
    setCartaoEmFoco(cartao.id)
    setFocoVersao((anterior) => anterior + 1)
    setErroFormulario('')
    setAviso('')
    setSecao('pagamentos')
  }

  async function salvarCartao(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault()
    if (salvando || carregando || erro) return
    setErroFormulario('')
    setAviso('')
    const limiteCentavos = paraCentavos(limite)
    if (limiteCentavos === null) {
      setErroFormulario('Informe um limite válido, por exemplo 2500,00.')
      return
    }
    const dados = {
      nome: nome.trim(),
      banco: banco.trim(),
      contaId: contaId || null,
      limiteCentavos,
      diaFechamento: Number(fechamento),
      diaVencimento: Number(vencimento)
    }
    try {
      setSalvando(true)
      if (cartaoEditandoId) {
        await window.fincontrol.atualizarCartao(cartaoEditandoId, dados)
      } else {
        await window.fincontrol.cadastrarCartao(dados)
      }
      await atualizar()
      limparFormularioCartao()
      setAviso('Cartão salvo com sucesso. Os limites foram atualizados.')
      setSecao('pagamentos')
    } catch (falha) {
      console.error(falha)
      setErroFormulario(
        falha instanceof Error ? falha.message : 'Não foi possível salvar o cartão.'
      )
    } finally {
      setSalvando(false)
    }
  }

  async function removerCartao(cartao: Cartao): Promise<void> {
    if (salvando || cartaoExcluindoId || carregando || erro) return
    const confirmado = await confirmarFinControl(
      `Excluir o cartão "${cartao.banco} · ${cartao.nome}"?\n\n` +
        'Todas as parcelas precisam estar quitadas. O cartão sairá da lista ativa e o histórico financeiro será mantido.',
      'Excluir cartão',
      'Excluir',
      true
    )
    if (!confirmado) return

    setCartaoExcluindoId(cartao.id)
    setErroFormulario('')
    setAviso('')
    try {
      await window.fincontrol.excluirCartao(cartao.id)
      if (cartaoEditandoId === cartao.id) limparFormularioCartao()
      if (cartaoId === cartao.id) setCartaoId('')
      if (cartaoEmFoco === cartao.id) {
        setCartaoEmFoco('')
        setFocoVersao((anterior) => anterior + 1)
      }
      await atualizar()
      setAviso('Cartão removido da lista ativa. O histórico financeiro foi preservado.')
    } catch (falha) {
      console.error(falha)
      setErroFormulario(
        falha instanceof Error ? falha.message : 'Não foi possível excluir o cartão.'
      )
    } finally {
      setCartaoExcluindoId(null)
    }
  }

  async function salvarCompra(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault()
    if (salvando || carregando || erro) return
    setErroFormulario('')
    setAviso('')
    const valorCentavos = paraCentavos(valor)
    if (valorCentavos === null || valorCentavos <= 0) {
      setErroFormulario('Informe um valor de compra maior que zero, por exemplo 150,00.')
      return
    }
    try {
      setSalvando(true)
      await window.fincontrol.cadastrarCompraCartao({
        cartaoId,
        descricao: descricao.trim(),
        categoria: categoria.trim(),
        data,
        valorCentavos,
        numeroParcelas: Number(parcelas)
      })
      await atualizar()
      setDescricao('')
      setValor('')
      setParcelas('1')
      setAviso('Compra registrada com sucesso. As parcelas já estão na Central de pagamentos.')
      setSecao('pagamentos')
    } catch (falha) {
      console.error(falha)
      setErroFormulario(
        falha instanceof Error ? falha.message : 'Não foi possível cadastrar a compra.'
      )
    } finally {
      setSalvando(false)
    }
  }

  const nomeCartao = (id: string): string => {
    const c = cartoes.find((item) => item.id === id)
    return c ? `${c.banco} · ${c.nome}` : 'Cartão não encontrado'
  }
  const ativos = cartoes.filter((c) => !c.arquivado)
  const totalAberto = faturas
    .filter((f) => !f.paga)
    .reduce((soma, fatura) => soma + fatura.saldoPendenteCentavos, 0)

  return (
    <div className="pagina-cartoes">
      <section className="painel">
        <div className="titulo-contas">
          <div>
            <h3>Meus cartões de crédito</h3>
            <p>Cartões cadastrados manualmente, sem conexão bancária.</p>
          </div>
          {secao !== 'gerenciar' && (
            <button
              type="button"
              className="botao-primario acao-contextual"
              disabled={salvando || carregando || Boolean(erro)}
              onClick={(): void => {
                setErroFormulario('')
                setSecao('gerenciar')
                window.setTimeout(() => {
                  const formulario = document.getElementById('formulario-cartao')
                  formulario?.scrollIntoView({ block: 'start' })
                  formulario
                    ?.querySelector<HTMLInputElement>('input')
                    ?.focus({ preventScroll: true })
                }, 0)
              }}
            >
              {cartaoEditandoId ? (
                <Pencil size={17} aria-hidden="true" />
              ) : (
                <Plus size={17} aria-hidden="true" />
              )}
              {cartaoEditandoId ? 'Continuar edição' : 'Novo cartão'}
            </button>
          )}
        </div>

        <div className="resumo-contas">
          <span>Total de faturas em aberto</span>
          <strong>{moeda(totalAberto)}</strong>
          <small>
            Pagamentos são registrados na conta escolhida e não geram despesas duplicadas.
          </small>
        </div>

        {carregando && <p>Carregando dados...</p>}
        {erro && <p role="alert">{erro}</p>}

        <div className="grade-contas">
          {ativos.map((c) => (
            <article
              className="cartao-conta"
              key={c.id}
              style={{ background: gradienteBanco(c.banco) }}
            >
              <div className="cartao-conta-topo">
                <IconeBanco banco={c.banco} />
                <strong>{c.banco}</strong>
              </div>
              <span>{c.nome}</span>
              <h3>Disponível: {moeda(c.limiteDisponivelCentavos)}</h3>
              <p>Limite contratado: {moeda(c.limiteCentavos)}</p>
              <p>Utilizado: {moeda(c.limiteUtilizadoCentavos)}</p>
              <p>
                Fechamento: dia {c.diaFechamento} · Vencimento: dia {c.diaVencimento}
              </p>
              <small>
                {c.contaId
                  ? 'Conta: ' + (contas.find((x) => x.id === c.contaId)?.nome ?? 'Vinculada')
                  : 'Sem conta para pagamento definida'}
              </small>
              <div className="acoes-conta">
                <button
                  type="button"
                  onClick={(): void => abrirPagamentos(c)}
                  aria-label={`Ver faturas de ${c.nome}`}
                >
                  Ver faturas
                </button>
                <button
                  type="button"
                  onClick={(): void => abrirCompra(c)}
                  aria-label={`Registrar compra em ${c.nome}`}
                >
                  <Plus size={15} /> Nova compra
                </button>
                <button
                  type="button"
                  onClick={(): void => iniciarEdicaoCartao(c)}
                  aria-label={`Editar cartão: ${c.nome}`}
                >
                  <Pencil size={15} /> Editar cartão
                </button>
                <button
                  type="button"
                  disabled={salvando || Boolean(cartaoExcluindoId)}
                  onClick={(): void => {
                    void removerCartao(c)
                  }}
                  aria-label={`Excluir cartão: ${c.banco} · ${c.nome}`}
                >
                  <Trash2 size={15} />
                  {cartaoExcluindoId === c.id ? 'Excluindo...' : 'Excluir'}
                </button>
              </div>
            </article>
          ))}
        </div>
        {!carregando && !erro && ativos.length === 0 && (
          <p className="vazio">
            Nenhum cartão ativo. Cartões excluídos com histórico continuam nos registros de
            pagamentos.
          </p>
        )}
      </section>

      <Feedback mensagem={aviso} tipo="sucesso" onDismiss={setAviso} />
      <Feedback mensagem={erroFormulario} tipo="erro" onDismiss={setErroFormulario} />

      <nav className="cartoes-navegacao" aria-label="Áreas dos cartões">
        <button
          type="button"
          className={secao === 'pagamentos' ? 'ativo' : ''}
          aria-pressed={secao === 'pagamentos'}
          onClick={(): void => {
            setErroFormulario('')
            setSecao('pagamentos')
          }}
        >
          Pagamentos e faturas
        </button>
        <button
          type="button"
          className={secao === 'compras' ? 'ativo' : ''}
          aria-pressed={secao === 'compras'}
          onClick={(): void => {
            setErroFormulario('')
            setSecao('compras')
          }}
        >
          Compras e parcelas
        </button>
        <button
          type="button"
          className={secao === 'gerenciar' ? 'ativo' : ''}
          aria-pressed={secao === 'gerenciar'}
          onClick={(): void => {
            setErroFormulario('')
            setSecao('gerenciar')
          }}
        >
          Cadastrar ou editar cartão
        </button>
      </nav>
      {secao === 'pagamentos' && (
        <CentralPagamentos
          key={`${cartaoEmFoco}:${focoVersao}`}
          onPagamento={atualizar}
          cartaoInicialId={cartaoEmFoco}
        />
      )}

      {secao === 'gerenciar' && (
        <section id="formulario-cartao" className="painel">
          <h3>{cartaoEditandoId ? 'Editar cartão' : 'Cadastrar cartão'}</h3>
          <form
            className="formulario"
            onSubmit={(e): void => {
              void salvarCartao(e)
            }}
          >
            <label>
              Banco ou instituição
              <input
                value={banco}
                maxLength={100}
                onChange={(e): void => setBanco(e.target.value)}
                required
                placeholder="Ex: Nubank"
              />
            </label>
            <label>
              Nome do cartão
              <input
                value={nome}
                maxLength={100}
                onChange={(e): void => setNome(e.target.value)}
                required
                placeholder="Ex: Cartão principal"
              />
            </label>
            <label>
              Conta associada (opcional)
              <select value={contaId} onChange={(e): void => setContaId(e.target.value)}>
                <option value="">Nenhuma</option>
                {contas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.banco} · {c.nome}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Limite contratado (R$)
              <input
                value={limite}
                inputMode="decimal"
                onChange={(e): void => setLimite(e.target.value)}
                required
              />
            </label>
            <label>
              Dia de fechamento (1–28)
              <input
                type="number"
                min="1"
                max="28"
                value={fechamento}
                onChange={(e): void => setFechamento(e.target.value)}
                required
              />
            </label>
            <label>
              Dia de vencimento (1–28)
              <input
                type="number"
                min="1"
                max="28"
                value={vencimento}
                onChange={(e): void => setVencimento(e.target.value)}
                required
              />
            </label>
            <button
              type="submit"
              className="botao-primario"
              disabled={salvando || carregando || Boolean(erro)}
            >
              {cartaoEditandoId ? <Pencil size={17} /> : <Plus size={17} />}
              {salvando
                ? 'Salvando...'
                : cartaoEditandoId
                  ? 'Salvar alterações'
                  : 'Cadastrar cartão'}
            </button>
            {cartaoEditandoId && (
              <button type="button" className="botao-cancelar" onClick={limparFormularioCartao}>
                Cancelar edição
              </button>
            )}
          </form>
        </section>
      )}

      {secao === 'compras' && (
        <>
          <section className="painel">
            <h3>Registrar compra no cartão</h3>
            {cartoes.length > 0 &&
              cartaoId &&
              (() => {
                const selecionado = cartoes.find((c) => c.id === cartaoId)
                return selecionado ? (
                  <p className="cartoes-contexto">
                    <strong>
                      {selecionado.banco} · {selecionado.nome}
                    </strong>
                    <span>Limite disponível: {moeda(selecionado.limiteDisponivelCentavos)}</span>
                  </p>
                ) : null
              })()}
            <form
              className="formulario"
              onSubmit={(e): void => {
                void salvarCompra(e)
              }}
            >
              <label>
                Cartão utilizado
                <select
                  value={cartaoId}
                  onChange={(e): void => setCartaoId(e.target.value)}
                  required
                >
                  <option value="">Selecione</option>
                  {ativos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.banco} · {c.nome}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Descrição
                <input
                  value={descricao}
                  maxLength={200}
                  onChange={(e): void => setDescricao(e.target.value)}
                  required
                  placeholder="Ex: Notebook"
                />
              </label>
              <label>
                Categoria
                <select value={categoria} onChange={(e): void => setCategoria(e.target.value)}>
                  {[
                    'Alimentação',
                    'Moradia',
                    'Transporte',
                    'Saúde',
                    'Educação',
                    'Lazer',
                    'Outros'
                  ].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Valor total (R$)
                <input
                  value={valor}
                  inputMode="decimal"
                  onChange={(e): void => setValor(e.target.value)}
                  required
                  placeholder="3600,00"
                />
              </label>
              <label>
                Quantidade de parcelas
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={parcelas}
                  onChange={(e): void => setParcelas(e.target.value)}
                  required
                />
              </label>
              <label>
                Data da compra
                <input
                  type="date"
                  value={data}
                  onChange={(e): void => setData(e.target.value)}
                  required
                />
              </label>
              <button
                className="botao-primario"
                type="submit"
                disabled={salvando || carregando || Boolean(erro) || ativos.length === 0}
              >
                <Plus size={17} /> Registrar compra e gerar parcelas
              </button>
            </form>
          </section>

          <section className="painel">
            <h3>Compras registradas</h3>
            {compras.length === 0 && <p className="vazio">Nenhuma compra cadastrada.</p>}
            {compras.map((c) => (
              <div className="transacao" key={c.id}>
                <div className="transacao-info">
                  <strong>{c.descricao}</strong>
                  <span>
                    {nomeCartao(c.cartaoId)} · {c.categoria} ·{' '}
                    {c.data.split('-').reverse().join('/')} · {c.numeroParcelas}x
                  </span>
                </div>
                <strong>{moeda(c.valorCentavos)}</strong>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  )
}
