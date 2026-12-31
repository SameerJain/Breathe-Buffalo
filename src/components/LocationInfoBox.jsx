const LocationInfoBox = ({ heading, rows, onClose }) => {
  return (
    <div className="location-info" role="status">
      <button className="info-close" aria-label="Close" onClick={onClose}>×</button>
      <h2 className="info-heading">{heading}</h2>
      <ul>
        {rows.map(([label, value]) => (
          <li key={label}>
            {label}: <strong className="info-value">{value}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default LocationInfoBox
