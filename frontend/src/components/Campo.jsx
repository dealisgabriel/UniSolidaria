import './Campo.css'

function Campo({ label, name, ...props }) {
  return (
    <div className="campo">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} {...props} />
    </div>
  )
}

export default Campo