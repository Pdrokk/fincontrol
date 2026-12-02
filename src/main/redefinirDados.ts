import type { DatabaseSync } from 'node:sqlite'

// Tabelas financeiras em ordem de dependência (filhas antes das tabelas pai).
export const TABELAS_FINANCEIRAS = [
  'estornos_pagamentos',
  'parcelas_arquivadas',
  'pagamentos_parcelas',
  'pagamentos_fatura',
  'cartoes_arquivados',
  'parcelas_cartao',
  'compras_cartao',
  'cartoes',
  'salarios_lancamentos',
  'salarios_recorrentes',
  'historico_cotacoes_invest',
  'movimentos_investimento',
  'historico_patrimonio_invest',
  'ativos_investimento',
  'transferencias',
  'ajustes_saldo',
  'transacoes',
  'contas'
] as const

/** Mantém esquema, índices e preferências. Não toca em backups externos. */
export function redefinirDadosFinanceiros(db: DatabaseSync, confirmacao: unknown): void {
  if (confirmacao !== 'EXCLUIR') throw new Error('Confirmação inválida.')

  db.exec('BEGIN IMMEDIATE')
  try {
    const tabelas = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
      .all() as { name: string }[]
    const nomes = new Set(tabelas.map((t) => t.name))
    const esperadas = new Set<string>(TABELAS_FINANCEIRAS)
    if (nomes.size !== esperadas.size || [...nomes].some((nome) => !esperadas.has(nome))) {
      throw new Error('Estrutura do banco não reconhecida. Nenhum dado foi apagado.')
    }

    for (const tabela of TABELAS_FINANCEIRAS) db.exec(`DELETE FROM "${tabela}"`)

    for (const tabela of TABELAS_FINANCEIRAS) {
      const total = db.prepare(`SELECT count(*) AS n FROM "${tabela}"`).get() as { n: number }
      if (total.n !== 0) throw new Error('A redefinição não esvaziou todos os registros.')
    }
    if (db.prepare('PRAGMA foreign_key_check').all().length !== 0) {
      throw new Error('Falha de integridade após a redefinição.')
    }
    db.exec('COMMIT')
  } catch (erro) {
    db.exec('ROLLBACK')
    throw erro
  }
}
