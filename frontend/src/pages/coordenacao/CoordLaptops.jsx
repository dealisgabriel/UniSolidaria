import { useEffect, useState } from 'react'
import { api } from '../../services/api.js'
import { useUsuario } from '../../contexts/UsuarioContext.jsx'
import { ESTADOS_CONSERVACAO, formatarData } from '../../utils/Formatadores.js'
import MenuCoordenacao from '../../components/MenuCoordenacao.jsx'
import Tabela from '../../components/tabela.jsx'
import Modal from '../../components/Modal.jsx'
import ModalConfirmacao from '../../components/ModalConfirmacao.jsx'
import Campo from '../../components/Campo.jsx'
import Botao from '../../components/Botao.jsx'
import Mensagem from '../../components/Mensagem.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import '../Paginas.css'

const NOMES_STATUS = {
  EM_ANALISE: 'Em análise',
  DISPONIVEL: 'Disponível',
  EMPRESTADO: 'Emprestado',
  MANUTENCAO: 'Manutenção',
}

// A coordenação só pode escolher esses status manualmente.
// O "EMPRESTADO" é controlado automaticamente pelos empréstimos.
const STATUS_EDITAVEIS = ['EM_ANALISE', 'DISPONIVEL', 'MANUTENCAO']

const FORM_VAZIO = {
  modelo: '',
  estadoConservacao: 'Bom',
  observacao: '',
  status: 'EM_ANALISE',
}

function CoordLaptops() {
  const { usuario } = useUsuario()
  const [laptops, setLaptops] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [filtro, setFiltro] = useState('TODOS')

  const [modalAberto, setModalAberto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(FORM_VAZIO)
  const [erroForm, setErroForm] = useState('')
  const [salvando, setSalvando] = useState(false)

  const [excluindo, setExcluindo] = useState(null)

  async function carregar() {
    try {
      const [listaLaptops, listaUsuarios] = await Promise.all([
        api.get('/laptops'),
        api.get('/usuarios'),
      ])
      setLaptops(listaLaptops)
      setUsuarios(listaUsuarios)
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  function nomeDoDoador(doadorId) {
    const doador = usuarios.find((u) => u.id === doadorId)
    return doador ? doador.nome : '-'
  }

  function limparMensagens() {
    setErro('')
    setSucesso('')
  }

  function abrirNovo() {
    setEditando(null)
    setForm(FORM_VAZIO)
    setErroForm('')
    setModalAberto(true)
  }

  function abrirEdicao(laptop) {
    setEditando(laptop)
    setForm({
      modelo: laptop.modelo,
      estadoConservacao: laptop.estadoConservacao,
      observacao: laptop.observacao ?? '',
      status: laptop.status,
    })
    setErroForm('')
    setModalAberto(true)
  }

  function atualizarCampo(evento) {
    const { name, value } = evento.target
    setForm({ ...form, [name]: value })
  }

  async function salvar(evento) {
    evento.preventDefault()
    setErroForm('')
    limparMensagens()
    setSalvando(true)

    try {
      if (editando) {
        await api.put(`/laptops/${editando.id}`, form)
        setSucesso('Laptop atualizado.')
      } else {
        await api.post('/laptops', { ...form, doadorId: usuario.id })
        setSucesso('Laptop cadastrado. Ele entra como "Em análise".')
      }
      setModalAberto(false)
      carregar()
    } catch (e) {
      setErroForm(e.message)
    } finally {
      setSalvando(false)
    }
  }

  async function aprovar(laptop) {
    limparMensagens()
    try {
      await api.put(`/laptops/${laptop.id}`, { ...laptop, status: 'DISPONIVEL' })
      setSucesso(`O laptop ${laptop.modelo} agora está disponível para empréstimo.`)
      carregar()
    } catch (e) {
      setErro(e.message)
    }
  }

  async function confirmarExclusao() {
    limparMensagens()
    try {
      await api.delete(`/laptops/${excluindo.id}`)
      setSucesso('Laptop excluído.')
      carregar()
    } catch (e) {
      if (e.status === 409) {
        setErro(
          'Este laptop tem empréstimos registrados e não pode ser excluído. Para tirá-lo de uso, mude o status para "Manutenção".'
        )
      } else {
        setErro(e.message)
      }
    } finally {
      setExcluindo(null)
    }
  }

  const laptopsFiltrados =
    filtro === 'TODOS' ? laptops : laptops.filter((laptop) => laptop.status === filtro)

  function contarPorStatus(status) {
    return laptops.filter((laptop) => laptop.status === status).length
  }

  const colunas = [
    { titulo: 'Modelo', campo: 'modelo' },
    { titulo: 'Estado', campo: 'estadoConservacao' },
    { titulo: 'Doador(a)', render: (l) => nomeDoDoador(l.doadorId) },
    { titulo: 'Doado em', render: (l) => formatarData(l.dataDoacao) },
    { titulo: 'Status', render: (l) => <StatusBadge status={l.status} /> },
    {
      titulo: 'Ações',
      render: (l) => (
        <div className="acoes-tabela">
          {l.status === 'EM_ANALISE' && <Botao onClick={() => aprovar(l)}>Aprovar</Botao>}
          <Botao variante="secundario" onClick={() => abrirEdicao(l)}>
            Editar
          </Botao>
          <Botao variante="perigo" onClick={() => setExcluindo(l)}>
            Excluir
          </Botao>
        </div>
      ),
    },
  ]

  return (
    <div>
      <MenuCoordenacao />

      <div className="cabecalho-pagina">
        <div>
          <h1 className="pagina-titulo">Laptops</h1>
          <p className="pagina-descricao">
            Notebooks doados ao projeto. Avalie as doações novas e acompanhe a situação de cada
            equipamento.
          </p>
        </div>
        <Botao onClick={abrirNovo}>+ Cadastrar laptop</Botao>
      </div>

      <div className="pagina-mensagens">
        <Mensagem>{erro}</Mensagem>
        <Mensagem tipo="sucesso">{sucesso}</Mensagem>
      </div>

      <div className="filtro">
        <label htmlFor="filtro">Mostrar:</label>
        <select id="filtro" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="TODOS">Todos ({laptops.length})</option>
          {Object.keys(NOMES_STATUS).map((status) => (
            <option key={status} value={status}>
              {NOMES_STATUS[status]} ({contarPorStatus(status)})
            </option>
          ))}
        </select>
      </div>

      {carregando ? (
        <p>Carregando...</p>
      ) : (
        <Tabela colunas={colunas} dados={laptopsFiltrados} mensagemVazia="Nenhum laptop encontrado." />
      )}

      {/* Modal de cadastrar/editar */}
      <Modal
        aberto={modalAberto}
        titulo={editando ? 'Editar laptop' : 'Cadastrar laptop'}
        onFechar={() => setModalAberto(false)}
      >
        <form onSubmit={salvar}>
          <Campo label="Modelo" name="modelo" value={form.modelo} onChange={atualizarCampo} required />

          <div className="campo">
            <label htmlFor="estadoConservacao">Estado de conservação</label>
            <select
              id="estadoConservacao"
              name="estadoConservacao"
              value={form.estadoConservacao}
              onChange={atualizarCampo}
            >
              {ESTADOS_CONSERVACAO.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>
          </div>

          <div className="campo">
            <label htmlFor="observacao">Observações</label>
            <textarea
              id="observacao"
              name="observacao"
              rows="3"
              value={form.observacao}
              onChange={atualizarCampo}
            />
          </div>

          {editando &&
            (editando.status === 'EMPRESTADO' ? (
              <Mensagem tipo="aviso">
                Este laptop está emprestado. O status volta para "Disponível" automaticamente
                quando a devolução for registrada.
              </Mensagem>
            ) : (
              <div className="campo">
                <label htmlFor="status">Status</label>
                <select id="status" name="status" value={form.status} onChange={atualizarCampo}>
                  {STATUS_EDITAVEIS.map((status) => (
                    <option key={status} value={status}>
                      {NOMES_STATUS[status]}
                    </option>
                  ))}
                </select>
              </div>
            ))}

          <Mensagem>{erroForm}</Mensagem>

          <div className="modal-botoes">
            <Botao variante="secundario" onClick={() => setModalAberto(false)}>
              Cancelar
            </Botao>
            <Botao tipo="submit" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar'}
            </Botao>
          </div>
        </form>
      </Modal>

      {/* Modal de exclusão */}
      <ModalConfirmacao
        aberto={excluindo !== null}
        mensagem={excluindo && `Excluir o laptop ${excluindo.modelo}? Esta ação não pode ser desfeita.`}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  )
}

export default CoordLaptops