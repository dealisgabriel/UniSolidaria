import { AREAS, formatarHora } from '../utils/Formatadores.js'
import './CardMonitoria.css'

function CardMonitoria({ monitoria, vagasRestantes, inscrito, children }) {
  return (
    <div className="card-monitoria">
      <div className="card-monitoria-topo">
        <span className="card-monitoria-area">{AREAS[monitoria.area]?.nome}</span>
        {inscrito && <span className="card-monitoria-inscrito">✓ Inscrito</span>}
      </div>

      <h3>
        {monitoria.diaSemana} · {formatarHora(monitoria.horario)}
      </h3>

      <ul className="card-monitoria-info">
        <li>
          <strong>Monitor(a):</strong> {monitoria.monitor}
        </li>
        <li>
          <strong>Local:</strong> {monitoria.local}
        </li>
        {vagasRestantes !== undefined && (
          <li>
            <strong>Vagas:</strong> {vagasRestantes} de {monitoria.vagas}
          </li>
        )}
      </ul>

      {children && <div className="card-monitoria-acoes">{children}</div>}
    </div>
  )
}

export default CardMonitoria