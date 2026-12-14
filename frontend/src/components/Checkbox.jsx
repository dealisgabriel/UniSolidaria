import './Campo.css'

function Checkbox({ label, name, ...props }) {
  return (
    <label className="checkbox">
      <input type="checkbox" id={name} name={name} {...props} />
      <span>{label}</span>
    </label>
  )
}

export default Checkbox