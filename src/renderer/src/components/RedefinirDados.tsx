import { useState } from 'react'
import Feedback from './Feedback'

interface Props {
  ocupado: boolean
  setOcupado: (valor: boolean) => void
}

export default function RedefinirDados({ ocupado, setOcupado }: Props): React.JSX.Element {
  const [aberto, setAberto] = useState(false)
  const [confirmacao, setConfirmacao] = useState('')
  const [comBackup, setComBackup] = useState(true)
  const [erro, setErro] = useState('')

  async function redefinir(): Promise<void> {
    if (ocupado || confirmacao !== 'EXCLUIR') return
    setOcupado(true)
    setErro('')
    try {
      const concluido = await window.fincontrol.redefinirDados(confirmacao, comBackup)
      if (concluido) window.location.reload()
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Falha ao redefinir os dados.')
    } finally {
      setOcupado(false)
    }
  }

  return (
    <section className="painel" aria-labelledby="titulo-redefinir">
      <h3 id="titulo-redefinir">Zona de perigo</h3>
      <p>
        Começar do zero apaga transações, contas, cartões, faturas, salários recorrentes,
        investimentos e seus históricos. O tema e as categorias padrão são mantidos.
      </p>
      <Feedback mensagem={erro} tipo="erro" />
      {!aberto ? (
        <div className="configuracoes-backup">
          <button
            type="button"
            className="botao-excluir"
            disabled={ocupado}
            onClick={(): void => setAberto(true)}
          >
            Começar do zero
          </button>
        </div>
      ) : (
        <form
          className="formulario"
          onSubmit={(evento): void => {
            evento.preventDefault()
            void redefinir()
          }}
        >
          <p>A ação é irreversível sem um backup. Digite EXCLUIR para continuar.</p>
          <label>
            Confirmação
            <input
              type="text"
              value={confirmacao}
              autoComplete="off"
              disabled={ocupado}
              onChange={(evento): void => setConfirmacao(evento.target.value)}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={comBackup}
              disabled={ocupado}
              onChange={(evento): void => setComBackup(evento.target.checked)}
            />
            Exportar backup antes de apagar (recomendado)
          </label>
          <div className="configuracoes-backup">
            <button
              type="button"
              className="botao-secundario"
              disabled={ocupado}
              onClick={(): void => {
                setAberto(false)
                setConfirmacao('')
                setErro('')
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="botao-excluir"
              disabled={ocupado || confirmacao !== 'EXCLUIR'}
            >
              {ocupado ? 'Processando...' : 'Apagar todos os dados'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
