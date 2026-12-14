import { useEffect, useState } from 'react'
import { api } from '../../services/api.js'
import { AREAS, DIAS_SEMANA, formatarHora } from '../../utils/Formatadores.js'
import MenuCoordenacao from '../../components/MenuCoordenacao.jsx'
import Tabela from '../../components/tabela.jsx'
import Modal from '../../components/Modal.jsx'
import ModalConfirmacao from '../../components/ModalConfirmacao.jsx'
import Campo from '../../components/Campo.jsx'
import Botao from '../../components/Botao.jsx'
import Mensagem from '../../components/Mensagem.jsx'
import '../Paginas.css'

const FORM_VAZIO = {
  area: 'MATEMATICA_BASICA',
  monitor: '',
  diaSemana: 'Segunda-feira',
  horario: '',
  local: '',
  vagas: '',
}

function CoordMonitorias() {
  const [monitorias, setMonitorias] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  // Controle do modal de criar/editar
  const [modalAberto, setModalAberto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(FORM_VAZIO)
  const [erroForm, setErroForm] = useState('')
  const [salvando, setSalvando] = useState(false)

  // Controle do modal de exclusão
  const [excluindo, setExcluindo] = useState(null)

  async function carregar() {
    try {
      const lista = await api.get('/monitorias')
      setMonitorias(lista)
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  function abrirNova() {
    setEditando(null)
    setForm(FORM_VAZIO)
    setErroForm('')
    setModalAberto(true)
  }

  function abrirEdicao(monitoria) {
    setEditando(monitoria)
    setForm({
      area: monitoria.area,
      monitor: monitoria.monitor,
      diaSemana: monitoria.diaSemana,
      horario: formatarHora(monitoria.horario),
      local: monitoria.local,
      vagas: monitoria.vagas,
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
    setSucesso('')
    setSalvando(true)

    const dados = { ...form, vagas: Number(form.vagas) }

    try {
      if (editando) {
        await api.put(`/monitorias/${editando.id}`, dados)
        setSucesso('Monitoria atualizada.')
      } else {
        await api.post('/monitorias', dados)
        setSucesso('Monitoria criada.')
      }
      setModalAberto(false)
      carregar()
    } catch (e) {
      setErroForm(e.message)
    } finally {
      setSalvando(false)
    }
  }

  async function confirmarExclusao() {
    setErro('')
    setSucesso('')
    try {
      await api.delete(`/monitorias/${excluindo.id}`)
      setSucesso('Monitoria excluída.')
      carregar()
    } catch (e) {
      setErro(e.message)
    } finally {
      setExcluindo(null)
    }
  }

  const colunas = [
    { titulo: 'Área', render: (m) => AREAS[m.area]?.nome },
    { titulo: 'Dia', campo: 'diaSemana' },
    { titulo: 'Horário', render: (m) => formatarHora(m.horario) },
    { titulo: 'Local', campo: 'local' },
    { titulo: 'Monitor(a)', campo: 'monitor' },
    { titulo: 'Vagas', campo: 'vagas' },
    {
      titulo: 'Ações',
      render: (m) => (
        <div className="acoes-tabela">
          <Botao variante="secundario" onClick={() => abrirEdicao(m)}>
            Editar
          </Botao>
          <Botao variante="perigo" onClick={() => setExcluindo(m)}>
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
          <h1 className="pagina-titulo">Monitorias</h1>
          <p className="pagina-descricao">Cadastre e gerencie os horários de monitoria.</p>
        </div>
        <Botao onClick={abrirNova}>+ Nova monitoria</Botao>
      </div>

      <div className="pagina-mensagens">
        <Mensagem>{erro}</Mensagem>
        <Mensagem tipo="sucesso">{sucesso}</Mensagem>
      </div>

      {carregando ? (
        <p>Carregando...</p>
      ) : (
        <Tabela colunas={colunas} dados={monitorias} mensagemVazia="Nenhuma monitoria cadastrada." />
      )}

      {/* Modal de criar/editar */}
      <Modal
        aberto={modalAberto}
        titulo={editando ? 'Editar monitoria' : 'Nova monitoria'}
        onFechar={() => setModalAberto(false)}
      >
        <form onSubmit={salvar}>
          <div className="campo">
            <label htmlFor="area">Área</label>
            <select id="area" name="area" value={form.area} onChange={atualizarCampo}>
              {Object.keys(AREAS).map((area) => (
                <option key={area} value={area}>
                  {AREAS[area].nome}
                </option>
              ))}
            </select>
          </div>

          <Campo label="Monitor(a)" name="monitor" value={form.monitor} onChange={atualizarCampo} required />

          <div className="campo">
            <label htmlFor="diaSemana">Dia da semana</label>
            <select id="diaSemana" name="diaSemana" value={form.diaSemana} onChange={atualizarCampo}>
              {DIAS_SEMANA.map((dia) => (
                <option key={dia} value={dia}>
                  {dia}
                </option>
              ))}
            </select>
          </div>

          <Campo label="Horário" name="horario" type="time" value={form.horario} onChange={atualizarCampo} required />
          <Campo label="Local" name="local" value={form.local} onChange={atualizarCampo} required />
          <Campo label="Vagas" name="vagas" type="number" min="1" value={form.vagas} onChange={atualizarCampo} required />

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
        mensagem={
          excluindo &&
          `Excluir a monitoria de ${AREAS[excluindo.area]?.nome} de ${excluindo.diaSemana}, às ${formatarHora(excluindo.horario)}? As inscrições dos alunos nesse horário também serão removidas.`
        }
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  )
}

export default CoordMonitorias