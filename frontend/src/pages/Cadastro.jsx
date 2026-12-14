import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../services/api.js'
import { useUsuario } from '../contexts/UsuarioContext.jsx'
import Campo from '../components/Campo.jsx'
import Checkbox from '../components/Checkbox.jsx'
import Botao from '../components/Botao.jsx'
import Mensagem from '../components/Mensagem.jsx'
import './Formularios.css'

function Cadastro() {
  const [form, setForm] = useState({
    nome: '',
    email: '',
    curso: '',
    periodo: '',
    tipo: 'ALUNO',
    escolaPublica: false,
    possuiComputador: false,
  })
  const [maiorDeIdade, setMaiorDeIdade] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  const { entrar } = useUsuario()
  const navigate = useNavigate()

  function atualizarCampo(evento) {
    const { name, value, type, checked } = evento.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErro('')
    setCarregando(true)

    try {
      const dados = {
        ...form,
        periodo: form.periodo ? Number(form.periodo) : null,
      }
      const novoUsuario = await api.post('/usuarios', dados)
      entrar(novoUsuario)
      navigate('/minha-area')
    } catch (e) {
      if (e.status === 409) {
        setErro('Este e-mail já está cadastrado. Tente entrar.')
      } else {
        setErro(e.message)
      }
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="pagina-formulario">
      <h1>Criar conta</h1>
      <p className="subtitulo">
        Cadastre-se para participar das monitorias e do programa de notebooks.
      </p>

      <form onSubmit={enviar}>
        <Campo label="Nome completo" name="nome" value={form.nome} onChange={atualizarCampo} required />
        <Campo label="E-mail" name="email" type="email" value={form.email} onChange={atualizarCampo} required />
        <Campo label="Curso" name="curso" value={form.curso} onChange={atualizarCampo} />
        <Campo label="Período" name="periodo" type="number" min="1" value={form.periodo} onChange={atualizarCampo} />

        <div className="campo">
          <label htmlFor="tipo">Você é</label>
          <select id="tipo" name="tipo" value={form.tipo} onChange={atualizarCampo}>
            <option value="ALUNO">Aluno</option>
            <option value="PROFESSOR">Professor</option>
          </select>
        </div>

        <Checkbox
          label="Cursei o ensino médio em escola pública"
          name="escolaPublica"
          checked={form.escolaPublica}
          onChange={atualizarCampo}
        />
        <Checkbox
          label="Tenho computador próprio"
          name="possuiComputador"
          checked={form.possuiComputador}
          onChange={atualizarCampo}
        />
        <Checkbox
          label="Declaro ter 18 anos ou mais"
          name="maiorDeIdade"
          checked={maiorDeIdade}
          onChange={(e) => setMaiorDeIdade(e.target.checked)}
          required
        />

        <Mensagem>{erro}</Mensagem>

        <Botao tipo="submit" disabled={carregando}>
          {carregando ? 'Cadastrando...' : 'Cadastrar'}
        </Botao>
      </form>

      <p className="rodape-formulario">
        Já tem conta? <Link to="/entrar">Entrar</Link>
      </p>
    </div>
  )
}

export default Cadastro