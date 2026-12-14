import { Navigate } from 'react-router'
import { useUsuario } from '../contexts/UsuarioContext.jsx'

function RotaCoordenacao({ children }) {
  const { usuario } = useUsuario()

  if (!usuario) {
    return <Navigate to="/entrar" replace />
  }

  if (usuario.tipo !== 'COORDENACAO') {
    return (
      <div>
        <h1 className="pagina-titulo">Acesso restrito</h1>
        <p>Esta área é exclusiva da coordenação do projeto.</p>
      </div>
    )
  }

  return children
}

export default RotaCoordenacao