import './Tabela.css'

function Tabela({ colunas, dados, mensagemVazia = 'Nenhum registro encontrado.' }) {
  if (dados.length === 0) {
    return <p className="vazio">{mensagemVazia}</p>
  }

  return (
    <div className="tabela-container">
      <table className="tabela">
        <thead>
          <tr>
            {colunas.map((coluna) => (
              <th key={coluna.titulo}>{coluna.titulo}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dados.map((item) => (
            <tr key={item.id}>
              {colunas.map((coluna) => (
                <td key={coluna.titulo}>
                  {coluna.render ? coluna.render(item) : item[coluna.campo]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Tabela