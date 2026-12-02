import type { Fundamentos } from '../../../main/fundamentos'
import type {
  NovoAtivo,
  Operacao,
  Posicao,
  Movimento,
  ObservacaoPatrimonio,
  ObservacaoCotacao
} from '../../../main/investimentos'
export {}

type TipoFinanceiro = 'receita' | 'despesa'

interface TransacaoFinanceira {
  id: string
  descricao: string
  valorCentavos: number
  tipo: TipoFinanceiro
  categoria: string
  data: string
  contaId: string | null
}

interface ContaFinanceira {
  id: string
  banco: string
  nome: string
  tipo: 'corrente' | 'poupanca' | 'salario' | 'dinheiro' | 'outra'
  cor: string
  saldoInicialCentavos: number
  saldoAtualCentavos: number
}

interface AjusteSaldoFinanceiro {
  id: string
  contaId: string
  diferencaCentavos: number
  saldoAnteriorCentavos: number
  saldoDesejadoCentavos: number
  motivo: string
  data: string
}

interface TransferenciaFinanceira {
  id: string
  origemId: string
  destinoId: string
  valorCentavos: number
  data: string
  descricao: string
}

interface CartaoFinanceiro {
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
interface CompraCartaoFinanceira {
  id: string
  cartaoId: string
  descricao: string
  categoria: string
  data: string
  valorCentavos: number
  numeroParcelas: number
}
interface FaturaPrevistaFinanceira {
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

interface PagamentoFaturaFinanceiro {
  id: string
  cartaoId: string
  competencia: string
  contaId: string
  dataPagamento: string
  valorCentavos: number
}

interface DespesaCartaoRealizadaFinanceira {
  id: string
  descricao: string
  valorCentavos: number
  categoria: string
  tipo: 'despesa'
  data: string
  contaId: null
  origem: 'cartao-pago'
}
interface ParcelaRelatorioFinanceira {
  id: string
  descricao: string
  valorCentavos: number
  categoria: string
  tipo: 'despesa'
  data: string
  contaId: null
  origem: 'cartao'
}

interface ParcelaPagamentoFinanceira {
  id: string
  compraId: string
  cartaoId: string
  descricao: string
  competencia: string
  numero: number
  valorCentavos: number
  paga: boolean
  arquivada: boolean
  pagamentoId: string | null
  pagamentoTipo: 'fatura' | 'parcela' | null
}
interface EstornoPagamentoFinanceiro {
  id: string
  pagamentoId: string
  tipo: 'fatura' | 'parcela'
  contaId: string
  valorCentavos: number
  dataPagamento: string
  motivo: string
  estornadoEm: string
}
interface SalarioRecorrenteFinanceiro {
  id: string
  contaId: string
  descricao: string
  valorCentavos: number
  dia: number
  mesInicio: string
  quantidadeMeses: number
  ativo: number
}
declare global {
  interface Window {
    fincontrol: {
      sincronizarCotacoes: (
        forcar?: boolean
      ) => Promise<{ atualizadas: number; falhas: { codigo: string; motivo: string }[] }>
      configurarChaveCotacoes: (chave: string) => Promise<void>
      chaveCotacoesConfigurada: () => Promise<boolean>
      reativarAtivoInvestimento: (id: string) => Promise<void>
      excluirAtivoInvestimento: (id: string) => Promise<void>
      atualizarQuantidadeMercado: (id: string, quantidade: number) => Promise<void>
      consultarFundamentos: (id: string) => Promise<Fundamentos>
      listarHistoricoCotacoes: (id: string) => Promise<ObservacaoCotacao[]>
      abrirFonteInvestimento: (fonte: 'cvm' | 'sec' | 'bcb') => Promise<void>
      listarInvestimentos: () => Promise<{
        posicoes: Posicao[]
        movimentos: Movimento[]
        evolucao: ObservacaoPatrimonio[]
      }>
      atualizarValorAtivo: (id: string, centavos: number) => Promise<void>
      cadastrarAtivo: (dados: NovoAtivo) => Promise<string>
      atualizarCotacao: (id: string, centavos: number) => Promise<void>
      registrarInvestimento: (dados: Operacao) => Promise<void>
      exportarBackup: () => Promise<string | null>
      restaurarBackup: () => Promise<boolean>
      redefinirDados: (confirmacao: string, comBackup: boolean) => Promise<boolean>
      estornarPagamento: (dados: {
        tipo: 'fatura' | 'parcela'
        pagamentoId: string
        motivo: string
      }) => Promise<EstornoPagamentoFinanceiro>
      listarEstornosPagamentos: () => Promise<EstornoPagamentoFinanceiro[]>
      onAtualizacaoAutomatica: (callback: () => void) => () => void
      excluirConta: (id: string) => Promise<boolean>
      listarSalarios: () => Promise<SalarioRecorrenteFinanceiro[]>
      cadastrarSalario: (
        dados: Omit<SalarioRecorrenteFinanceiro, 'id' | 'ativo'> & { permitirRetroativo?: boolean }
      ) => Promise<SalarioRecorrenteFinanceiro>
      desativarSalario: (id: string) => Promise<void>
      listarParcelasPagamento: () => Promise<ParcelaPagamentoFinanceira[]>
      arquivarParcela: (id: string, arquivar: boolean) => Promise<void>
      pagarParcelasSelecionadas: (dados: {
        parcelaIds: string[]
        contaId: string
        dataPagamento: string
      }) => Promise<{ valorCentavos: number; parcelasPagas: number }>
      listarCartoes: () => Promise<CartaoFinanceiro[]>
      excluirCartao: (id: string) => Promise<boolean>
      atualizarCartao: (
        id: string,
        dados: Omit<
          CartaoFinanceiro,
          'id' | 'arquivado' | 'limiteUtilizadoCentavos' | 'limiteDisponivelCentavos'
        >
      ) => Promise<CartaoFinanceiro>
      cadastrarCartao: (
        dados: Omit<
          CartaoFinanceiro,
          'id' | 'arquivado' | 'limiteUtilizadoCentavos' | 'limiteDisponivelCentavos'
        >
      ) => Promise<CartaoFinanceiro>
      listarComprasCartao: () => Promise<CompraCartaoFinanceira[]>
      cadastrarCompraCartao: (
        dados: Omit<CompraCartaoFinanceira, 'id'>
      ) => Promise<CompraCartaoFinanceira>
      listarFaturasPrevistas: () => Promise<FaturaPrevistaFinanceira[]>
      listarParcelasRelatorio: () => Promise<ParcelaRelatorioFinanceira[]>
      listarDespesasCartaoRealizadas: () => Promise<DespesaCartaoRealizadaFinanceira[]>
      pagarFatura: (
        dados: Omit<PagamentoFaturaFinanceiro, 'id' | 'valorCentavos'>
      ) => Promise<PagamentoFaturaFinanceiro>
      listarTransacoes: () => Promise<TransacaoFinanceira[]>

      salvarTransacao: (dados: Omit<TransacaoFinanceira, 'id'>) => Promise<TransacaoFinanceira>

      removerTransacao: (id: string) => Promise<boolean>

      editarTransacao: (
        id: string,
        dados: Omit<TransacaoFinanceira, 'id'>
      ) => Promise<TransacaoFinanceira>

      listarContas: () => Promise<ContaFinanceira[]>
      editarConta: (
        id: string,
        dados: Pick<ContaFinanceira, 'banco' | 'nome' | 'tipo' | 'cor'>
      ) => Promise<ContaFinanceira>
      ajustarSaldo: (
        dados: Pick<AjusteSaldoFinanceiro, 'contaId' | 'saldoDesejadoCentavos' | 'motivo' | 'data'>
      ) => Promise<AjusteSaldoFinanceiro>
      listarAjustesSaldo: () => Promise<AjusteSaldoFinanceiro[]>

      cadastrarConta: (
        dados: Omit<ContaFinanceira, 'id' | 'saldoAtualCentavos'>
      ) => Promise<ContaFinanceira>

      listarTransferencias: () => Promise<TransferenciaFinanceira[]>

      criarTransferencia: (
        dados: Omit<TransferenciaFinanceira, 'id'>
      ) => Promise<TransferenciaFinanceira>
    }
  }
}
