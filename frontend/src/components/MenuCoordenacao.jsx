import { NavLink } from 'react-router'
import './MenuCoordenacao.css'

function MenuCoordenacao() {
  return (
    <div className="menu-coordenacao">
      <span className="menu-coordenacao-titulo">Painel da coordenação</span>
      <nav>
        <NavLink to="/coordenacao/emprestimos">Empréstimos</NavLink>
        <NavLink to="/coordenacao/laptops">Laptops</NavLink>
        <NavLink to="/coordenacao/monitorias">Monitorias</NavLink>
      </nav>
    </div>
  )
}

export default MenuCoordenacao