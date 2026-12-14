import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../services/api.js'
import { useUsuario } from '../contexts/UsuarioContext.jsx'
import '../components/Botao.css'
import './Inicio.css'

function Inicio() {
  const { usuario } = useUsuario()
  const [numeros, setNumeros] = useState(null)

  useEffect(() => {
    async function carregarNumeros() {
      try {
        const [monitorias, laptops, emprestimos] = await Promise.all([
          api.get('/monitorias'),
          api.get('/laptops'),
          api.get('/emprestimos'),
        ])
        setNumeros({
          monitorias: monitorias.length,
          notebooks: laptops.filter((l) => l.status !== 'EM_ANALISE').length,
          emprestimos: emprestimos.filter((e) => e.status === 'ATIVO' || e.status === 'DEVOLVIDO').length,
        })
      } catch {
        setNumeros(null)
      }
    }

    carregarNumeros()
  }, [])

  return (
    <div className="inicio">
      {/* ===== Apresentação ===== */}
      <section className="hero">
        <span className="hero-etiqueta">Rede de apoio estudantil</span>
        <h1>Nenhum estudante deve ficar para trás por falta de base ou de computador.</h1>
        <p>
          O UniSolidária oferece monitorias gratuitas de matemática e programação e empresta
          notebooks doados pela própria comunidade universitária para estudantes de tecnologia
          que mais precisam.
        </p>
        <div className="hero-botoes">
          <Link to="/monitorias" className="botao botao-claro">
            Ver monitorias
          </Link>
          {usuario ? (
            <Link to="/minha-area" className="botao botao-contorno">
              Minha área
            </Link>
          ) : (
            <Link to="/cadastro" className="botao botao-contorno">
              Criar conta
            </Link>
          )}
        </div>
      </section>

      {/* ===== Números ao vivo ===== */}
      {numeros && (
        <section className="numeros">
          <div className="numero">
            <strong>{numeros.monitorias}</strong>
            <span>horários de monitoria</span>
          </div>
          <div className="numero">
            <strong>{numeros.notebooks}</strong>
            <span>notebooks no projeto</span>
          </div>
          <div className="numero">
            <strong>{numeros.emprestimos}</strong>
            <span>empréstimos realizados</span>
          </div>
        </section>
      )}

      {/* ===== O problema ===== */}
      <section className="inicio-secao">
        <h2>O problema</h2>
        <div className="grade-inicio">
          <div className="inicio-card">
            <h3>Base fraca em matemática</h3>
            <p>
              Muitos estudantes que vêm do ensino público chegam à graduação sem uma base sólida
              em matemática. Disciplinas como Cálculo e Álgebra têm altos índices de reprovação
              nos cursos de tecnologia, o que leva ao atraso no curso e à evasão.
            </p>
          </div>
          <div className="inicio-card">
            <h3>Falta de computador</h3>
            <p>
              Em cursos de tecnologia, o computador é essencial para estudar e programar. Quem não
              tem um próprio depende dos laboratórios, com horários limitados, e fica em
              desvantagem em relação aos colegas.
            </p>
          </div>
        </div>
      </section>

      {/* ===== Como funciona ===== */}
      <section className="inicio-secao">
        <h2>Como funciona</h2>
        <div className="grade-inicio grade-tres">
          <div className="inicio-card">
            <span className="passo">1</span>
            <h3>Monitorias</h3>
            <p>
              Horários de Matemática Básica e Programação Básica para apoiar as disciplinas com
              mais reprovação. É só se inscrever no horário que couber na sua rotina.
            </p>
          </div>
          <div className="inicio-card">
            <span className="passo">2</span>
            <h3>Doação de notebooks</h3>
            <p>
              Alunos e professores doam notebooks que estão parados. A coordenação avalia cada
              equipamento antes de colocá-lo em circulação.
            </p>
          </div>
          <div className="inicio-card">
            <span className="passo">3</span>
            <h3>Empréstimo com prioridade</h3>
            <p>
              Estudantes sem computador pedem um notebook emprestado. Quem cursou o ensino médio
              em escola pública e não tem computador próprio tem prioridade.
            </p>
          </div>
        </div>
      </section>

      {/* ===== ODS ===== */}
      <section className="inicio-secao">
        <h2>Objetivos de Desenvolvimento Sustentável</h2>
        <div className="grade-inicio">
          <div className="ods ods-4">
            <span className="ods-numero">ODS 4</span>
            <h3>Educação de Qualidade</h3>
            <p>
              As monitorias ajudam os estudantes a superar as dificuldades de base e a
              permanecer no curso.
            </p>
          </div>
          <div className="ods ods-10">
            <span className="ods-numero">ODS 10</span>
            <h3>Redução das Desigualdades</h3>
            <p>
              O empréstimo de notebooks e a prioridade para quem mais precisa diminuem a
              diferença de oportunidades entre os estudantes.
            </p>
          </div>
        </div>
      </section>

      {/* ===== Público e impacto ===== */}
      <section className="inicio-secao">
        <div className="grade-inicio">
          <div className="inicio-card">
            <h2>Público-alvo</h2>
            <p>
              Universitários maiores de 18 anos de cursos da área de tecnologia, especialmente
              quem cursou o ensino médio em escola pública e quem não tem computador próprio.
              Também alunos e professores que querem doar um equipamento.
            </p>
          </div>
          <div className="inicio-card">
            <h2>Impacto esperado</h2>
            <ul className="lista-impacto">
              <li>Menos reprovação e evasão nas disciplinas de matemática e programação</li>
              <li>Acesso a um computador para estudar e programar</li>
              <li>Notebooks parados voltando a ser úteis</li>
              <li>Uma rede de solidariedade dentro da universidade</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ===== Chamada final ===== */}
      <section className="chamada-final">
        <h2>Tem um notebook parado?</h2>
        <p>Ele pode fazer toda a diferença na formação de um colega.</p>
        <Link to="/doar-notebook" className="botao botao-primario">
          Doar um notebook
        </Link>
      </section>
    </div>
  )
}

export default Inicio