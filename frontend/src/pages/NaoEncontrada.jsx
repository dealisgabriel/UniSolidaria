import { Link } from 'react-router'

function NaoEncontrada() {
  return (
    <div style={{ textAlign: 'center', padding: '48px 0' }}>
      <h1 className="pagina-titulo">Página não encontrada</h1>
      <p>
        O endereço que você acessou não existe. <Link to="/">Voltar para o início</Link>
      </p>
    </div>
  )
}

export default NaoEncontrada