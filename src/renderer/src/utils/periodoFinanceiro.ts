type RegistroDatado = { data: string }
type RegistroFinanceiro = RegistroDatado & { id: string }

/** Intervalo ISO local, com limites inclusivos. Datas vazias não restringem a consulta. */
export function pertenceAoPeriodo(
  data: string,
  ano: string,
  mes: string,
  inicio = '',
  fim = ''
): boolean {
  return (
    (ano === 'todos' || data.slice(0, 4) === ano) &&
    (mes === 'todos' || data.slice(5, 7) === mes) &&
    (!inicio || data >= inicio) &&
    (!fim || data <= fim)
  )
}

/** Previsto não é saldo disponível: inclui lançamentos futuros e parcelas abertas. */
export function selecionarPrevisoes<T extends RegistroFinanceiro>(
  transacoes: T[],
  parcelas: T[],
  idsPendentes: string[],
  hoje: string
): T[] {
  const pendentes = new Set(idsPendentes)
  return [
    ...transacoes.filter((t) => t.data > hoje),
    ...parcelas.filter((p) => pendentes.has(p.id))
  ]
}
