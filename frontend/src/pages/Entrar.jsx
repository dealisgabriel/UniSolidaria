import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../services/api.js'
import { useUsuario } from '../contexts/UsuarioContext.jsx'
import Campo from '../components/Campo.jsx'
import Botao from '../components/Botao.jsx'
import Mensagem from '../components/Mensagem.jsx'
import './Formularios.css'

function Entrar() {
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  const { entrar } = useUsuario()
  const navigate = useNavigate()

  async function enviar(evento) {
    evento.preventDefault()
    setErro('')
    setCarregando(true)

    try {
      const usuario = await api.get(`/usuarios/buscar?email=${encodeURIComponent(email)}`)
      entrar(usuario)
      navigate('/minha-area')
    } catch (e) {
      if (e.status === 404) {
        setErro('E-mail não encontrado. Verifique ou crie uma conta.')
      } else {
        setErro(e.message)
      }
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="pagina-formulario">
      <h1>Entrar</h1>
      <p className="subtitulo">Digite o e-mail que você usou no cadastro.</p>

      <form onSubmit={enviar}>
        <Campo
          label="E-mail"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Mensagem>{erro}</Mensagem>

        <Botao tipo="submit" disabled={carregando}>
          {carregando ? 'Entrando...' : 'Entrar'}
        </Botao>
      </form>

      <p className="rodape-formulario">
        Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
      </p>
    </div>
  )
}

export default Entrar