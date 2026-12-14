import { useEffect, useState } from 'react'
import { api } from '../../services/api.js'
import { dataParaInput, formatarData } from '../../utils/Formatadores.js'
import MenuCoordenacao from '../../components/MenuCoordenacao.jsx'
import Tabela from '../../components/tabela.jsx'
import Modal from '../../components/Modal.jsx'
import ModalConfirmacao from '../../components/ModalConfirmacao.jsx'
import Campo from '../../components/Campo.jsx'
import Botao from '../../components/Botao.jsx'
import Mensagem from '../../components/Mensagem.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import '../Paginas.css'

// Configuração do modal de confirmação para cada ação
const ACOES = {
  recusar: {
    titulo: 'Recusar pedido',
    textoConfirmar: 'Recusar',
    variante: 'perigo',
    mensagem: (nome) => `Recusar o pedido de ${nome}?`,
    sucesso: 'Pedido recusado.',
  },
  devolver: {
    titulo: 'Registrar devolução',
    textoConfirmar: 'Registrar devolução',
    variante: 'primario',
    mensagem: (nome) => `Confirmar que ${nome} devolveu o notebook? Ele voltará a ficar disponível.`,
    sucesso: 'Devolução registrada. O notebook está disponível novamente.',
  },
  excluir: {
    titulo: 'Excluir registro',
    textoConfirmar: 'Excluir',
    variante: 'perigo',
    mensagem: (nome) => `Excluir o registro do pedido de ${nome}? Esta ação não pode ser desfeita.`,
    sucesso: 'Registro excluído.',
  },
}

function CoordEmprestimos() {
  const [emprestimos, setEmprestimos] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [laptops, setLaptops] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  // Modal de aprovação
  const [aprovando, setAprovando] = useState(null)
  const [laptopEscolhido, setLaptopEscolhido] = useState('')
  const [dataPrevista, setDataPrevista] = useState('')
  const [erroAprovar, setErroAprovar] = useState('')
  const [salvando, setSalvando] = useState(false)

  // Modal de confirmação: { tipo: 'recusar' | 'devolver' | 'excluir', emprestimo }
  const [acao, setAcao] = useState(null)

  async function carregar() {
    try {
      const [listaEmprestimos, listaUsuarios, listaLaptops] = await Promise.all([
        api.get('/emprestimos'),
        api.get('/usuarios'),
        api.get('/laptops'),
      ])
      setEmprestimos(listaEmprestimos)
      setUsuarios(listaUsuarios)
      setLaptops(listaLaptops)
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  // ===== Funções de apoio =====

  function buscarUsuario(usuarioId) {
    return usuarios.find((u) => u.id === usuarioId)
  }

  function nomeDoAluno(usuarioId) {
    return buscarUsuario(usuarioId)?.nome ?? '-'
  }

  function nomeDoLaptop(laptopId) {
    return laptops.find((l) => l.id === laptopId)?.modelo ?? '-'
  }

  function calcularPrioridade(usuarioId) {
    const aluno = buscarUsuario(usuarioId)
    if (!aluno) return 0
    let pontos = 0
    if (aluno.escolaPublica) pontos++
    if (!aluno.possuiComputador) pontos++
    return pontos
  }

  function nivelDePrioridade(pontos) {
    if (pontos === 2) return 'ALTA'
    if (pontos === 1) return 'MEDIA'
    return 'BAIXA'
  }

  // ===== Listas separadas por situação =====

  const pendentes = emprestimos
    .filter((e) => e.status === 'PENDENTE')
    .sort((a, b) => {
      const diferenca = calcularPrioridade(b.usuarioId) - calcularPrioridade(a.usuarioId)
      if (diferenca !== 0) return diferenca
      return a.id - b.id
    })

  const ativos = emprestimos.filter((e) => e.status === 'ATIVO')

  const historico = emprestimos
    .filter((e) => e.status === 'DEVOLVIDO' || e.status === 'RECUSADO')
    .sort((a, b) => b.id - a.id)

  const laptopsDisponiveis = laptops.filter((l) => l.status === 'DISPONIVEL')

  const hoje = dataParaInput()

  // ===== Aprovação =====

  function abrirAprovacao(emprestimo) {
    setAprovando(emprestimo)
    setLaptopEscolhido(laptopsDisponiveis[0]?.id ?? '')
    setDataPrevista(dataParaInput(30))
    setErroAprovar('')
  }

  async function aprovar(evento) {
    evento.preventDefault()
    setErroAprovar('')
    setSalvando(true)

    try {
      await api.put(`/emprestimos/${aprovando.id}/aprovar`, {
        laptopId: Number(laptopEscolhido),
        dataPrevistaDevolucao: dataPrevista,
      })
      setSucesso(`Empréstimo aprovado para ${nomeDoAluno(aprovando.usuarioId)}.`)
      setErro('')
      setAprovando(null)
      carregar()
    } catch (e) {
      setErroAprovar(e.message)
    } finally {
      setSalvando(false)
    }
  }

  // ===== Recusar, devolver e excluir =====

  async function executarAcao() {
    const { tipo, emprestimo } = acao
    setErro('')
    setSucesso('')

    try {
      if (tipo === 'recusar') {
        await api.put(`/emprestimos/${emprestimo.id}/recusar`)
      } else if (tipo === 'devolver') {
        await api.put(`/emprestimos/${emprestimo.id}/devolver`)
      } else if (tipo === 'excluir') {
        await api.delete(`/emprestimos/${emprestimo.id}`)
      }
      setSucesso(ACOES[tipo].sucesso)
      carregar()
    } catch (e) {
      setErro(e.message)
    } finally {
      setAcao(null)
    }
  }

  // ===== Colunas das tabelas =====

  const colunaAluno = {
    titulo: 'Aluno(a)',
    render: (e) => {
      const aluno = buscarUsuario(e.usuarioId)
      return (
        <>
          {aluno?.nome ?? '-'}
          {aluno?.curso && <span className="texto-pequeno">{aluno.curso}</span>}
        </>
      )
    },
  }

  const colunasPendentes = [
    colunaAluno,
    {
      titulo: 'Prioridade',
      render: (e) => {
        const aluno = buscarUsuario(e.usuarioId)
        const detalhes = []
        if (aluno?.escolaPublica) detalhes.push('Escola pública')
        if (aluno && !aluno.possuiComputador) detalhes.push('Sem computador')
        return (
          <>
            <StatusBadge status={nivelDePrioridade(calcularPrioridade(e.usuarioId))} />
            {detalhes.length > 0 && <span className="texto-pequeno">{detalhes.join(' · ')}</span>}
          </>
        )
      },
    },
    { titulo: 'Motivo', campo: 'motivo' },
    { titulo: 'Solicitado em', render: (e) => formatarData(e.dataSolicitacao) },
    {
      titulo: 'Ações',
      render: (e) => (
        <div className="acoes-tabela">
          <Botao onClick={() => abrirAprovacao(e)}>Aprovar</Botao>
          <Botao variante="perigo" onClick={() => setAcao({ tipo: 'recusar', emprestimo: e })}>
            Recusar
          </Botao>
        </div>
      ),
    },
  ]

  const colunasAtivos = [
    colunaAluno,
    { titulo: 'Notebook', render: (e) => nomeDoLaptop(e.laptopId) },
    { titulo: 'Retirado em', render: (e) => formatarData(e.dataInicio) },
    {
      titulo: 'Devolução prevista',
      render: (e) =>
        e.dataPrevistaDevolucao < hoje ? (
          <span className="atrasado">{formatarData(e.dataPrevistaDevolucao)} (atrasado)</span>
        ) : (
          formatarData(e.dataPrevistaDevolucao)
        ),
    },
    {
      titulo: 'Ações',
      render: (e) => (
        <Botao onClick={() => setAcao({ tipo: 'devolver', emprestimo: e })}>
          Registrar devolução
        </Botao>
      ),
    },
  ]

  const colunasHistorico = [
    colunaAluno,
    { titulo: 'Notebook', render: (e) => (e.laptopId ? nomeDoLaptop(e.laptopId) : '-') },
    { titulo: 'Situação', render: (e) => <StatusBadge status={e.status} /> },
    { titulo: 'Solicitado em', render: (e) => formatarData(e.dataSolicitacao) },
    { titulo: 'Devolvido em', render: (e) => formatarData(e.dataDevolucao) },
    {
      titulo: 'Ações',
      render: (e) => (
        <Botao variante="perigo" onClick={() => setAcao({ tipo: 'excluir', emprestimo: e })}>
          Excluir
        </Botao>
      ),
    },
  ]

  if (carregando) {
    return (
      <div>
        <MenuCoordenacao />
        <p>Carregando...</p>
      </div>
    )
  }

  const configAcao = acao ? ACOES[acao.tipo] : null

  return (
    <div>
      <MenuCoordenacao />

      <h1 className="pagina-titulo">Empréstimos</h1>
      <p className="pagina-descricao">
        Analise os pedidos, aprove os empréstimos e registre as devoluções. Os pedidos de alunos
        que estudaram em escola pública e não têm computador aparecem primeiro.
      </p>

      <div className="pagina-mensagens">
        <Mensagem>{erro}</Mensagem>
        <Mensagem tipo="sucesso">{sucesso}</Mensagem>
      </div>

      <section className="secao">
        <h2>Pedidos pendentes ({pendentes.length})</h2>
        <Tabela colunas={colunasPendentes} dados={pendentes} mensagemVazia="Nenhum pedido aguardando análise." />
      </section>

      <section className="secao">
        <h2>Empréstimos ativos ({ativos.length})</h2>
        <Tabela colunas={colunasAtivos} dados={ativos} mensagemVazia="Nenhum notebook emprestado no momento." />
      </section>

      <section className="secao">
        <h2>Histórico</h2>
        <Tabela colunas={colunasHistorico} dados={historico} mensagemVazia="Nenhum registro no histórico." />
      </section>

      {/* Modal de aprovação */}
      <Modal aberto={aprovando !== null} titulo="Aprovar empréstimo" onFechar={() => setAprovando(null)}>
        {aprovando && (
          <form onSubmit={aprovar}>
            <p>
              Aluno(a): <strong>{nomeDoAluno(aprovando.usuarioId)}</strong>
            </p>

            {laptopsDisponiveis.length === 0 ? (
              <Mensagem tipo="aviso">
                Não há notebooks disponíveis no momento. Aprove uma doação na aba Laptops ou
                aguarde uma devolução.
              </Mensagem>
            ) : (
              <>
                <div className="campo">
                  <label htmlFor="laptop">Notebook</label>
                  <select
                    id="laptop"
                    value={laptopEscolhido}
                    onChange={(e) => setLaptopEscolhido(e.target.value)}
                    required
                  >
                    {laptopsDisponiveis.map((laptop) => (
                      <option key={laptop.id} value={laptop.id}>
                        {laptop.modelo} — {laptop.estadoConservacao}
                      </option>
                    ))}
                  </select>
                </div>

                <Campo
                  label="Devolução prevista"
                  name="dataPrevista"
                  type="date"
                  min={hoje}
                  value={dataPrevista}
                  onChange={(e) => setDataPrevista(e.target.value)}
                  required
                />
              </>
            )}

            <Mensagem>{erroAprovar}</Mensagem>

            <div className="modal-botoes">
              <Botao variante="secundario" onClick={() => setAprovando(null)}>
                Cancelar
              </Botao>
              <Botao tipo="submit" disabled={salvando || laptopsDisponiveis.length === 0}>
                {salvando ? 'Aprovando...' : 'Aprovar empréstimo'}
              </Botao>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal de confirmação (recusar, devolver ou excluir) */}
      <ModalConfirmacao
        aberto={acao !== null}
        titulo={configAcao?.titulo}
        mensagem={acao && configAcao.mensagem(nomeDoAluno(acao.emprestimo.usuarioId))}
        textoConfirmar={configAcao?.textoConfirmar}
        varianteConfirmar={configAcao?.variante}
        onConfirmar={executarAcao}
        onCancelar={() => setAcao(null)}
      />
    </div>
  )
}

export default CoordEmprestimos