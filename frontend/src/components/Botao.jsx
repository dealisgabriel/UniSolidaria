import './Botao.css'

function Botao({ children, tipo = 'button', variante = 'primario', ...props }) {
  return (
    <button type={tipo} className={`botao botao-${variante}`} {...props}>
      {children}
    </button>
  )
}

export default Botao