import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Marker } from 'maplibre-gl'
import FireIcon from './FireIcon'

const LocationMarker = ({ map, lat, lng, title, onClick }) => {
  const [element] = useState(() => document.createElement('div'))

  useEffect(() => {
    const marker = new Marker({ element }).setLngLat([lng, lat]).addTo(map)
    return () => marker.remove()
  }, [map, element, lat, lng])

  // stopped here so the map doesn't also pick the air monitor underneath
  return createPortal(
    <button className="location-marker" aria-label={title} onClick={(e) => { e.stopPropagation(); onClick() }}>
      <FireIcon />
    </button>,
    element
  )
}

export default LocationMarker
