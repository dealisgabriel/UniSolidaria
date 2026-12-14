import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../services/api.js'
import { useUsuario } from '../contexts/UsuarioContext.jsx'
import Campo from '../components/Campo.jsx'
import Checkbox from '../components/Checkbox.jsx'
import Botao from '../components/Botao.jsx'
import Mensagem from '../components/Mensagem.jsx'
import './Formularios.css'

const FORM_INICIAL = {
  modelo: '',
  estadoConservacao: 'Bom',
  observacao: '',
}

function DoarNotebook() {
  const { usuario } = useUsuario()
  const [form, setForm] = useState(FORM_INICIAL)
  const [confirmaDoacao, setConfirmaDoacao] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [carregando, setCarregando] = useState(false)

  function atualizarCampo(evento) {
    const { name, value } = evento.target
    setForm({ ...form, [name]: value })
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErro('')
    setSucesso('')
    setCarregando(true)

    try {
      await api.post('/laptops', { ...form, doadorId: usuario.id })
      setSucesso(
        'Obrigado pela doação! A coordenação vai entrar em contato para receber o notebook e avaliar o estado dele.'
      )
      setForm(FORM_INICIAL)
      setConfirmaDoacao(false)
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando(false)
    }
  }

  if (!usuario) {
    return (
      <div className="pagina-formulario">
        <h1>Doar um notebook</h1>
        <p className="subtitulo">
          Você precisa <Link to="/entrar">entrar</Link> para fazer uma doação.
        </p>
      </div>
    )
  }

  return (
    <div className="pagina-formulario">
      <h1>Doar um notebook</h1>
      <p className="subtitulo">
        Tem um notebook parado? Doe para o projeto e ajude um estudante que não tem computador
        para estudar.
      </p>

      <form onSubmit={enviar}>
        <Campo
          label="Modelo do notebook"
          name="modelo"
          placeholder="Ex.: Dell Inspiron 15"
          value={form.modelo}
          onChange={atualizarCampo}
          required
        />

        <div className="campo">
          <label htmlFor="estadoConservacao">Estado de conservação</label>
          <select
            id="estadoConservacao"
            name="estadoConservacao"
            value={form.estadoConservacao}
            onChange={atualizarCampo}
          >
            <option value="Novo">Novo</option>
            <option value="Muito bom">Muito bom</option>
            <option value="Bom">Bom</option>
            <option value="Regular">Regular</option>
          </select>
        </div>

        <div className="campo">
          <label htmlFor="observacao">Observações (opcional)</label>
          <textarea
            id="observacao"
            name="observacao"
            rows="3"
            placeholder="Ex.: bateria dura 3 horas, acompanha carregador"
            value={form.observacao}
            onChange={atualizarCampo}
          />
        </div>

        <Checkbox
          label="Declaro que estou doando este equipamento definitivamente ao projeto."
          name="confirmaDoacao"
          checked={confirmaDoacao}
          onChange={(e) => setConfirmaDoacao(e.target.checked)}
          required
        />

        <Mensagem>{erro}</Mensagem>
        <Mensagem tipo="sucesso">{sucesso}</Mensagem>

        <Botao tipo="submit" disabled={carregando}>
          {carregando ? 'Enviando...' : 'Doar notebook'}
        </Botao>
      </form>
    </div>
  )
}

export default DoarNotebook