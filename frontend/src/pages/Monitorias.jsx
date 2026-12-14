import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../services/api.js'
import { useUsuario } from '../contexts/UsuarioContext.jsx'
import { AREAS } from '../utils/Formatadores.js'
import CardMonitoria from '../components/CardMonitoria.jsx'
import Botao from '../components/Botao.jsx'
import Mensagem from '../components/Mensagem.jsx'
import './Paginas.css'

function Monitorias() {
  const { usuario } = useUsuario()
  const [monitorias, setMonitorias] = useState([])
  const [inscricoes, setInscricoes] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  async function carregar() {
    try {
      const [listaMonitorias, listaInscricoes] = await Promise.all([
        api.get('/monitorias'),
        api.get('/inscricoes'),
      ])
      setMonitorias(listaMonitorias)
      setInscricoes(listaInscricoes)
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  function contarInscritos(monitoriaId) {
    return inscricoes.filter((inscricao) => inscricao.monitoriaId === monitoriaId).length
  }

  function buscarMinhaInscricao(monitoriaId) {
    if (!usuario) return undefined
    return inscricoes.find(
      (inscricao) => inscricao.monitoriaId === monitoriaId && inscricao.usuarioId === usuario.id
    )
  }

  async function inscrever(monitoriaId) {
    setErro('')
    setSucesso('')
    try {
      await api.post('/inscricoes', { usuarioId: usuario.id, monitoriaId })
      setSucesso('Inscrição realizada com sucesso!')
      carregar()
    } catch (e) {
      setErro(e.message)
    }
  }

  async function cancelar(inscricaoId) {
    setErro('')
    setSucesso('')
    try {
      await api.delete(`/inscricoes/${inscricaoId}`)
      setSucesso('Inscrição cancelada.')
      carregar()
    } catch (e) {
      setErro(e.message)
    }
  }

  function renderizarAcao(monitoria) {
    if (!usuario) {
      return (
        <Link to="/entrar" className="link-acao">
          Entre para se inscrever
        </Link>
      )
    }

    const minhaInscricao = buscarMinhaInscricao(monitoria.id)
    if (minhaInscricao) {
      return (
        <Botao variante="secundario" onClick={() => cancelar(minhaInscricao.id)}>
          Cancelar inscrição
        </Botao>
      )
    }

    const vagasRestantes = monitoria.vagas - contarInscritos(monitoria.id)
    if (vagasRestantes <= 0) {
      return <Botao disabled>Sem vagas</Botao>
    }

    return <Botao onClick={() => inscrever(monitoria.id)}>Inscrever-se</Botao>
  }

  if (carregando) {
    return <p>Carregando monitorias...</p>
  }

  return (
    <div>
      <h1 className="pagina-titulo">Monitorias</h1>
      <p className="pagina-descricao">
        Monitorias gratuitas para ajudar nas disciplinas com maior índice de reprovação.
        Escolha um horário e garanta sua vaga.
      </p>

      <div className="pagina-mensagens">
        <Mensagem>{erro}</Mensagem>
        <Mensagem tipo="sucesso">{sucesso}</Mensagem>
      </div>

      {Object.keys(AREAS).map((area) => {
        const monitoriasDaArea = monitorias.filter((monitoria) => monitoria.area === area)

        return (
          <section key={area} className="secao">
            <h2>{AREAS[area].nome}</h2>
            <p className="secao-descricao">{AREAS[area].descricao}</p>

            {monitoriasDaArea.length === 0 ? (
              <p className="vazio">Nenhum horário cadastrado no momento.</p>
            ) : (
              <div className="grade-cards">
                {monitoriasDaArea.map((monitoria) => (
                  <CardMonitoria
                    key={monitoria.id}
                    monitoria={monitoria}
                    vagasRestantes={monitoria.vagas - contarInscritos(monitoria.id)}
                    inscrito={Boolean(buscarMinhaInscricao(monitoria.id))}
                  >
                    {renderizarAcao(monitoria)}
                  </CardMonitoria>
                ))}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

export default Monitorias