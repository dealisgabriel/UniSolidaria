import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../services/api.js'
import { useUsuario } from '../contexts/UsuarioContext.jsx'
import { formatarData } from '../utils/Formatadores.js'
import CardMonitoria from '../components/CardMonitoria.jsx'
import Botao from '../components/Botao.jsx'
import Mensagem from '../components/Mensagem.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Modal from '../components/Modal.jsx'
import ModalConfirmacao from '../components/ModalConfirmacao.jsx'
import Campo from '../components/Campo.jsx'
import Checkbox from '../components/Checkbox.jsx'
import './Paginas.css'

const NOMES_TIPO = {
  ALUNO: 'Aluno(a)',
  PROFESSOR: 'Professor(a)',
  COORDENACAO: 'Coordenação',
}

function MinhaArea() {
  const { usuario, entrar, sair } = useUsuario()
  const navigate = useNavigate()

  const [monitorias, setMonitorias] = useState([])
  const [inscricoes, setInscricoes] = useState([])
  const [emprestimos, setEmprestimos] = useState([])
  const [laptops, setLaptops] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  // Editar perfil
  const [editandoPerfil, setEditandoPerfil] = useState(false)
  const [formPerfil, setFormPerfil] = useState({})
  const [erroPerfil, setErroPerfil] = useState('')
  const [salvandoPerfil, setSalvandoPerfil] = useState(false)

  // Excluir conta
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)

  async function carregar() {
    try {
      const [listaMonitorias, listaInscricoes, listaEmprestimos, listaLaptops] = await Promise.all([
        api.get('/monitorias'),
        api.get(`/inscricoes/usuario/${usuario.id}`),
        api.get(`/emprestimos/usuario/${usuario.id}`),
        api.get('/laptops'),
      ])
      setMonitorias(listaMonitorias)
      setInscricoes(listaInscricoes)
      setEmprestimos(listaEmprestimos)
      setLaptops(listaLaptops)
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

  function limparMensagens() {
    setErro('')
    setSucesso('')
  }

  // ===== Monitorias e pedidos =====

  async function cancelarInscricao(inscricaoId) {
    limparMensagens()
    try {
      await api.delete(`/inscricoes/${inscricaoId}`)
      setSucesso('Inscrição cancelada.')
      carregar()
    } catch (e) {
      setErro(e.message)
    }
  }

  async function cancelarPedido(emprestimoId) {
    limparMensagens()
    try {
      await api.delete(`/emprestimos/${emprestimoId}`)
      setSucesso('Pedido cancelado.')
      carregar()
    } catch (e) {
      setErro(e.message)
    }
  }

  // ===== Perfil =====

  function abrirEdicaoPerfil() {
    setFormPerfil({
      nome: usuario.nome,
      email: usuario.email,
      curso: usuario.curso ?? '',
      periodo: usuario.periodo ?? '',
      escolaPublica: usuario.escolaPublica,
      possuiComputador: usuario.possuiComputador,
    })
    setErroPerfil('')
    setEditandoPerfil(true)
  }

  function atualizarCampoPerfil(evento) {
    const { name, value, type, checked } = evento.target
    setFormPerfil({ ...formPerfil, [name]: type === 'checkbox' ? checked : value })
  }

  async function salvarPerfil(evento) {
    evento.preventDefault()
    setErroPerfil('')
    limparMensagens()
    setSalvandoPerfil(true)

    try {
      const dados = {
        ...formPerfil,
        periodo: formPerfil.periodo ? Number(formPerfil.periodo) : null,
      }
      const atualizado = await api.put(`/usuarios/${usuario.id}`, dados)
      entrar(atualizado)
      setEditandoPerfil(false)
      setSucesso('Perfil atualizado.')
    } catch (e) {
      if (e.status === 409) {
        setErroPerfil('Este e-mail já está sendo usado por outra conta.')
      } else {
        setErroPerfil(e.message)
      }
    } finally {
      setSalvandoPerfil(false)
    }
  }

  async function excluirConta() {
    limparMensagens()
    try {
      await api.delete(`/usuarios/${usuario.id}`)
      sair()
      navigate('/')
    } catch (e) {
      if (e.status === 409) {
        setErro(
          'Não é possível excluir sua conta porque existem empréstimos de notebook registrados no seu nome. Fale com a coordenação.'
        )
      } else {
        setErro(e.message)
      }
    } finally {
      setConfirmandoExclusao(false)
    }
  }

  // ===== Telas =====

  if (!usuario) {
    return (
      <div>
        <h1 className="pagina-titulo">Minha área</h1>
        <p>
          Você precisa <Link to="/entrar">entrar</Link> para ver esta página.
        </p>
      </div>
    )
  }

  if (carregando) {
    return <p>Carregando...</p>
  }

  const minhasMonitorias = inscricoes
    .map((inscricao) => ({
      inscricao,
      monitoria: monitorias.find((monitoria) => monitoria.id === inscricao.monitoriaId),
    }))
    .filter((item) => item.monitoria)

  const meusPedidos = [...emprestimos].sort((a, b) => b.id - a.id)

  function nomeDoLaptop(laptopId) {
    const laptop = laptops.find((l) => l.id === laptopId)
    return laptop ? laptop.modelo : '-'
  }

  return (
    <div>
      <h1 className="pagina-titulo">Olá, {usuario.nome}!</h1>
      <p className="pagina-descricao">
        Aqui você acompanha suas monitorias e seus pedidos de notebook.
      </p>

      <div className="pagina-mensagens">
        <Mensagem>{erro}</Mensagem>
        <Mensagem tipo="sucesso">{sucesso}</Mensagem>
      </div>

      {/* ===== Perfil ===== */}
      <section className="secao">
        <h2>Meu perfil</h2>
        <div className="caixa" style={{ marginTop: 12 }}>
          <ul className="info-lista">
            <li><strong>Perfil:</strong> {NOMES_TIPO[usuario.tipo] ?? usuario.tipo}</li>
            <li><strong>E-mail:</strong> {usuario.email}</li>
            <li><strong>Curso:</strong> {usuario.curso || 'Não informado'}</li>
            <li><strong>Período:</strong> {usuario.periodo || 'Não informado'}</li>
            <li><strong>Escola pública:</strong> {usuario.escolaPublica ? 'Sim' : 'Não'}</li>
            <li><strong>Computador próprio:</strong> {usuario.possuiComputador ? 'Sim' : 'Não'}</li>
          </ul>

          <div className="acoes-perfil">
            <Botao variante="secundario" onClick={abrirEdicaoPerfil}>
              Editar perfil
            </Botao>
            {usuario.tipo !== 'COORDENACAO' && (
              <Botao variante="perigo" onClick={() => setConfirmandoExclusao(true)}>
                Excluir conta
              </Botao>
            )}
          </div>
        </div>
      </section>

      {/* ===== Monitorias ===== */}
      <section className="secao">
        <h2>Minhas monitorias</h2>
        {minhasMonitorias.length === 0 ? (
          <p className="vazio" style={{ marginTop: 12 }}>
            Você ainda não está inscrito em nenhuma monitoria.{' '}
            <Link to="/monitorias" className="link-acao">Ver horários</Link>
          </p>
        ) : (
          <div className="grade-cards" style={{ marginTop: 12 }}>
            {minhasMonitorias.map(({ inscricao, monitoria }) => (
              <CardMonitoria key={inscricao.id} monitoria={monitoria}>
                <Botao variante="secundario" onClick={() => cancelarInscricao(inscricao.id)}>
                  Cancelar inscrição
                </Botao>
              </CardMonitoria>
            ))}
          </div>
        )}
      </section>

      {/* ===== Pedidos de notebook ===== */}
      <section className="secao">
        <h2>Meus pedidos de notebook</h2>
        {meusPedidos.length === 0 ? (
          <p className="vazio" style={{ marginTop: 12 }}>
            Você não fez nenhum pedido.{' '}
            <Link to="/pedir-notebook" className="link-acao">Pedir um notebook</Link>
          </p>
        ) : (
          <div className="lista-pedidos" style={{ marginTop: 12 }}>
            {meusPedidos.map((pedido) => (
              <div key={pedido.id} className="caixa pedido-item">
                <div>
                  <div className="pedido-topo">
                    <strong>Pedido #{pedido.id}</strong>
                    <StatusBadge status={pedido.status} />
                  </div>
                  <ul className="info-lista">
                    <li><strong>Solicitado em:</strong> {formatarData(pedido.dataSolicitacao)}</li>
                    {pedido.laptopId && (
                      <li><strong>Notebook:</strong> {nomeDoLaptop(pedido.laptopId)}</li>
                    )}
                    {pedido.dataInicio && (
                      <li><strong>Retirado em:</strong> {formatarData(pedido.dataInicio)}</li>
                    )}
                    {pedido.status === 'ATIVO' && (
                      <li><strong>Devolução prevista:</strong> {formatarData(pedido.dataPrevistaDevolucao)}</li>
                    )}
                    {pedido.dataDevolucao && (
                      <li><strong>Devolvido em:</strong> {formatarData(pedido.dataDevolucao)}</li>
                    )}
                  </ul>
                </div>

                {pedido.status === 'PENDENTE' && (
                  <Botao variante="secundario" onClick={() => cancelarPedido(pedido.id)}>
                    Cancelar pedido
                  </Botao>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ===== Modal: editar perfil ===== */}
      <Modal aberto={editandoPerfil} titulo="Editar perfil" onFechar={() => setEditandoPerfil(false)}>
        <form onSubmit={salvarPerfil}>
          <Campo label="Nome completo" name="nome" value={formPerfil.nome ?? ''} onChange={atualizarCampoPerfil} required />
          <Campo label="E-mail" name="email" type="email" value={formPerfil.email ?? ''} onChange={atualizarCampoPerfil} required />
          <Campo label="Curso" name="curso" value={formPerfil.curso ?? ''} onChange={atualizarCampoPerfil} />
          <Campo label="Período" name="periodo" type="number" min="1" value={formPerfil.periodo ?? ''} onChange={atualizarCampoPerfil} />
          <Checkbox
            label="Cursei o ensino médio em escola pública"
            name="escolaPublica"
            checked={formPerfil.escolaPublica ?? false}
            onChange={atualizarCampoPerfil}
          />
          <Checkbox
            label="Tenho computador próprio"
            name="possuiComputador"
            checked={formPerfil.possuiComputador ?? false}
            onChange={atualizarCampoPerfil}
          />

          <Mensagem>{erroPerfil}</Mensagem>

          <div className="modal-botoes">
            <Botao variante="secundario" onClick={() => setEditandoPerfil(false)}>
              Cancelar
            </Botao>
            <Botao tipo="submit" disabled={salvandoPerfil}>
              {salvandoPerfil ? 'Salvando...' : 'Salvar'}
            </Botao>
          </div>
        </form>
      </Modal>

      {/* ===== Modal: excluir conta ===== */}
      <ModalConfirmacao
        aberto={confirmandoExclusao}
        titulo="Excluir conta"
        mensagem="Tem certeza que deseja excluir sua conta? Suas inscrições nas monitorias também serão removidas. Esta ação não pode ser desfeita."
        textoConfirmar="Excluir minha conta"
        onConfirmar={excluirConta}
        onCancelar={() => setConfirmandoExclusao(false)}
      />
    </div>
  )
}

export default MinhaArea