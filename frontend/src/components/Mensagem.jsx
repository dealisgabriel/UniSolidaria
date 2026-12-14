import './Mensagem.css'

function Mensagem({ children, tipo = 'erro' }) {
  if (!children) {
    return null
  }

  return <div className={`mensagem mensagem-${tipo}`}>{children}</div>
}

export default Mensagem