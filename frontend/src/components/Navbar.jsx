import { NavLink, useNavigate } from 'react-router'
import { useUsuario } from '../contexts/UsuarioContext.jsx'
import './Navbar.css'

function Navbar() {
  const { usuario, sair } = useUsuario()
  const navigate = useNavigate()

  function handleSair() {
    sair()
    navigate('/')
  }

  return (
    <header className="navbar">
      <NavLink to="/" className="navbar-logo">
        UniSolidária
      </NavLink>

      <nav className="navbar-links">
        <NavLink to="/monitorias">Monitorias</NavLink>
        <NavLink to="/doar-notebook">Doar notebook</NavLink>
        <NavLink to="/pedir-notebook">Pedir notebook</NavLink>

        {usuario ? (
          <>
            {usuario.tipo === 'COORDENACAO' && (
              <NavLink to="/coordenacao/emprestimos">Coordenação</NavLink>
            )}
            <NavLink to="/minha-area">Minha área</NavLink>
            <span className="navbar-usuario">Olá, {usuario.nome.split(' ')[0]}</span>
            <button className="navbar-sair" onClick={handleSair}>
              Sair
            </button>
          </>
        ) : (
          <NavLink to="/entrar" className="navbar-botao">
            Entrar
          </NavLink>
        )}
      </nav>
    </header>
  )
}

export default Navbar