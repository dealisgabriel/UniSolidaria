import './Modal.css'

function Modal({ aberto, titulo, onFechar, children }) {
  if (!aberto) {
    return null
  }

  return (
    <div className="modal-fundo" onClick={onFechar}>
      <div className="modal-caixa" onClick={(evento) => evento.stopPropagation()}>
        <div className="modal-topo">
          <h2>{titulo}</h2>
          <button className="modal-fechar" onClick={onFechar} aria-label="Fechar">
            ×
          </button>
        </div>
        <div className="modal-conteudo">{children}</div>
      </div>
    </div>
  )
}

export default Modal