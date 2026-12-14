import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../services/api.js'
import { useUsuario } from '../contexts/UsuarioContext.jsx'
import { formatarData } from '../utils/formatadores.js'
import Botao from '../components/Botao.jsx'
import Mensagem from '../components/Mensagem.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import './Formularios.css'
import './Paginas.css'

function PedirNotebook() {
  const { usuario } = useUsuario()
  const [emprestimos, setEmprestimos] = useState([])
  const [motivo, setMotivo] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  async function carregar() {
    try {
      const lista = await api.get(`/emprestimos/usuario/${usuario.id}`)
      setEmprestimos(lista)
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    if (usuario) {
      carregar()
    }
  }, [usuario])

  async function enviar(evento) {
    evento.preventDefault()
    setErro('')
    setSucesso('')
    setEnviando(true)

    try {
      await api.post('/emprestimos', { usuarioId: usuario.id, motivo })
      setSucesso('Pedido enviado! A coordenação vai analisar e você pode acompanhar pela Minha área.')
      setMotivo('')
      carregar()
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  if (!usuario) {
    return (
      <div className="pagina-formulario">
        <h1>Pedir um notebook</h1>
        <p className="subtitulo">
          Você precisa <Link to="/entrar">entrar</Link> para fazer um pedido.
        </p>
      </div>
    )
  }

  if (carregando) {
    return <p>Carregando...</p>
  }

  const pedidoEmAndamento = emprestimos.find(
    (emprestimo) => emprestimo.status === 'PENDENTE' || emprestimo.status === 'ATIVO'
  )

  return (
    <div className="pagina-formulario">
      <h1>Pedir um notebook</h1>
      <p className="subtitulo">
        Os notebooks foram doados por alunos e professores e são emprestados para quem não tem
        computador para estudar.
      </p>

      <div className="pagina-mensagens">
        <Mensagem>{erro}</Mensagem>
        <Mensagem tipo="sucesso">{sucesso}</Mensagem>
      </div>

      {pedidoEmAndamento ? (
        <div>
          <div className="pedido-topo">
            <strong>Seu pedido</strong>
            <StatusBadge status={pedidoEmAndamento.status} />
          </div>

          <ul className="info-lista">
            <li>
              <strong>Solicitado em:</strong> {formatarData(pedidoEmAndamento.dataSolicitacao)}
            </li>
            <li>
              <strong>Motivo:</strong> {pedidoEmAndamento.motivo}
            </li>
            {pedidoEmAndamento.status === 'ATIVO' && (
              <li>
                <strong>Devolução prevista:</strong>{' '}
                {formatarData(pedidoEmAndamento.dataPrevistaDevolucao)}
              </li>
            )}
          </ul>

          {pedidoEmAndamento.status === 'PENDENTE' && (
            <p className="subtitulo" style={{ marginTop: 16 }}>
              Seu pedido está aguardando a análise da coordenação. Estudantes que cursaram o
              ensino médio em escola pública e não têm computador próprio têm prioridade.
            </p>
          )}

          <p className="rodape-formulario">
            Acompanhe tudo pela <Link to="/minha-area">Minha área</Link>.
          </p>
        </div>
      ) : (
        <form onSubmit={enviar}>
          {usuario.possuiComputador && (
            <Mensagem tipo="aviso">
              Você informou no cadastro que tem computador próprio. Os notebooks são destinados
              prioritariamente a quem não tem.
            </Mensagem>
          )}

          <div className="campo">
            <label htmlFor="motivo">Por que você precisa de um notebook?</label>
            <textarea
              id="motivo"
              name="motivo"
              rows="4"
              placeholder="Conte um pouco da sua situação e de como o notebook vai ajudar nos seus estudos."
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              required
            />
          </div>

          <Botao tipo="submit" disabled={enviando}>
            {enviando ? 'Enviando...' : 'Enviar pedido'}
          </Botao>
        </form>
      )}
    </div>
  )
}

export default PedirNotebook