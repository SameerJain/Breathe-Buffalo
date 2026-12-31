import { LEVELS, levelOf } from '../aqi'

const Legend = ({ buffalo }) => {
  return (
    <div className="legend">
      <h2>Air Quality Index</h2>
      {buffalo && <p>Buffalo: <strong>{buffalo.aqi}, {levelOf(buffalo.aqi)}</strong></p>}
      <ul>
        {LEVELS.map(({ from, name, color }) => (
          <li key={name}><span style={{ backgroundColor: color }} />{from}+ {name}</li>
        ))}
      </ul>
    </div>
  )
}

export default Legend
