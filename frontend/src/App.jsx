import { Routes, Route } from 'react-router'

import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import RotaCoordenacao from './components/RotaCoordenacao.jsx'

import Inicio from './pages/Inicio.jsx'
import Entrar from './pages/Entrar.jsx'
import Cadastro from './pages/Cadastro.jsx'
import Monitorias from './pages/Monitorias.jsx'
import DoarNotebook from './pages/DoarNotebook.jsx'
import PedirNotebook from './pages/PedirNotebook.jsx'
import MinhaArea from './pages/MinhaArea.jsx'
import NaoEncontrada from './pages/NaoEncontrada.jsx'

import CoordMonitorias from './pages/coordenacao/CoordMonitorias.jsx'
import CoordLaptops from './pages/coordenacao/CoordLaptops.jsx'
import CoordEmprestimos from './pages/coordenacao/CoordEmprestimos.jsx'

function App() {
  return (
    <div className="app">
      <Navbar />

      <main className="conteudo">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/entrar" element={<Entrar />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/monitorias" element={<Monitorias />} />
          <Route path="/doar-notebook" element={<DoarNotebook />} />
          <Route path="/pedir-notebook" element={<PedirNotebook />} />
          <Route path="/minha-area" element={<MinhaArea />} />
          <Route path="*" element={<NaoEncontrada />} />

          <Route
            path="/coordenacao/monitorias"
            element={<RotaCoordenacao><CoordMonitorias /></RotaCoordenacao>}
          />
          <Route
            path="/coordenacao/laptops"
            element={<RotaCoordenacao><CoordLaptops /></RotaCoordenacao>}
          />
          <Route
            path="/coordenacao/emprestimos"
            element={<RotaCoordenacao><CoordEmprestimos /></RotaCoordenacao>}
          />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}

export default App