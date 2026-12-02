import { useEffect } from 'react'

interface FeedbackProps {
  mensagem: string
  tipo?: 'erro' | 'sucesso' | 'informacao'
  id?: string
  /** Mensagens críticas sem callback permanecem visíveis. */
  onDismiss?: (mensagem: string) => void
}

export default function Feedback({
  mensagem,
  tipo = 'informacao',
  id,
  onDismiss
}: FeedbackProps): React.JSX.Element | null {
  useEffect(() => {
    if (!mensagem || !onDismiss) return
    const timer = window.setTimeout(() => onDismiss(''), 4000)
    return (): void => window.clearTimeout(timer)
  }, [mensagem, onDismiss])

  if (!mensagem) return null
  return (
    <div id={id} className={`fincontrol-feedback fincontrol-feedback--${tipo}`}>
      <span role={tipo === 'erro' ? 'alert' : 'status'}>
        {mensagem.replace(/^Error invoking remote method '[^']+': Error:\s*/, '')}
      </span>
      {onDismiss && (
        <button
          type="button"
          className="fincontrol-feedback-fechar"
          aria-label="Fechar aviso"
          onClick={(): void => onDismiss('')}
        >
          ×
        </button>
      )}
    </div>
  )
}
