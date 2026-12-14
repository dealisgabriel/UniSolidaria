import Modal from './Modal.jsx'
import Botao from './Botao.jsx'

function ModalConfirmacao({
  aberto,
  titulo = 'Confirmar exclusão',
  mensagem,
  textoConfirmar = 'Excluir',
  varianteConfirmar = 'perigo',
  onConfirmar,
  onCancelar,
}) {
  return (
    <Modal aberto={aberto} titulo={titulo} onFechar={onCancelar}>
      <p>{mensagem}</p>
      <div className="modal-botoes">
        <Botao variante="secundario" onClick={onCancelar}>
          Cancelar
        </Botao>
        <Botao variante={varianteConfirmar} onClick={onConfirmar}>
          {textoConfirmar}
        </Botao>
      </div>
    </Modal>
  )
}

export default ModalConfirmacao