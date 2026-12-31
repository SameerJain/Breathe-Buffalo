import 'maplibre-gl/dist/maplibre-gl.css'
import { useEffect, useRef, useState } from 'react'
import { AttributionControl, Map as MapLibre, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import LocationMarker from './LocationMarker'
import LocationInfoBox from './LocationInfoBox'
import Legend from './Legend'
import { LEVELS, levelOf } from '../aqi'

setWorkerUrl(workerUrl)

// coast to coast, so Buffalo and the western fires both show on any screen
const UNITED_STATES = [[-125, 24.5], [-66.5, 49.5]]

const NO_GRAPHICS = "This browser can't draw the map, usually because graphics acceleration is off. Turn it on in the browser's settings and reload."
const NO_MAP = 'The map could not load. Check your connection, or any ad blocker, and reload.'

const when = (time, style) => new Date(time).toLocaleString('en-US', style)

const fireInfo = (fire) => ({
  heading: 'Wildfire Information',
  rows: [
    ['Wildfire ID', fire.id],
    ['Name', fire.title],
    fire.acres != null && ['Size', `${fire.acres.toLocaleString('en-US')} acres`],
    fire.contained != null && ['Contained', `${fire.contained}%`],
    ['First reported', when(fire.time, { dateStyle: 'medium' })],
    ['Source', fire.source],
  ].filter(Boolean),
})

const airInfo = (monitor) => ({
  heading: 'Air Quality Information',
  rows: [
    ['Monitor', [monitor.name, monitor.state].filter(Boolean).join(', ')],
    ['AQI', `${monitor.aqi}, ${levelOf(monitor.aqi)}`],
    ['Main pollutant', monitor.pollutant],
    ['Hour', when(monitor.time, { month: 'short', day: 'numeric', hour: 'numeric' })],
    ['Source', 'AirNow'],
  ],
})

function addAir(map, air) {
  const labels = map.getStyle().layers.find(({ type }) => type === 'symbol')?.id
  map.addSource('air', {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: air.map((monitor) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [monitor.lng, monitor.lat] },
        properties: monitor,
      })),
    },
  })
  map.addLayer({
    id: 'air',
    type: 'circle',
    source: 'air',
    layout: { 'circle-sort-key': ['get', 'aqi'] }, // the worst air is drawn on top
    paint: {
      'circle-color': ['step', ['get', 'aqi'], LEVELS[0].color, ...LEVELS.slice(1).flatMap(({ from, color }) => [from, color])],
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 2, 7, 5, 18, 9, 45],
      'circle-blur': 0.6,
      'circle-opacity': 0.65,
    },
  }, labels)
}

const Map = ({ air, fires, problems }) => {
  const container = useRef(null)
  const [map, setMap] = useState(null)
  const [mapProblem, setMapProblem] = useState(null)
  const [locationInfo, setLocationInfo] = useState(null)

  useEffect(() => {
    let map
    try {
      map = new MapLibre({
        container: container.current,
        style: 'https://tiles.openfreemap.org/styles/liberty',
        bounds: UNITED_STATES,
        fitBoundsOptions: { padding: { top: 55, bottom: 10, left: 10, right: 10 } },
        attributionControl: false,
        dragRotate: false,
        maxPitch: 0,
      })
    } catch (error) {
      console.error(error)
      setMapProblem(NO_GRAPHICS)
      return
    }
    map.touchZoomRotate.disableRotation()
    map.addControl(new AttributionControl({ compact: true, customAttribution: 'Air: AirNow. Fires: NIFC, NASA EONET' }), 'bottom-right')
    map.addControl(new NavigationControl({ showCompass: false }), 'bottom-right')

    let ready = false
    map.on('style.load', () => {
      ready = true
      setMapProblem(null)
      // the style comes back with this layer already in it after the graphics card resets
      if (!map.getSource('air')) addAir(map, air)
      setMap(map)
    })
    map.on('error', ({ error }) => {
      console.error(error)
      if (!ready) setMapProblem(NO_MAP)
    })
    map.on('click', 'air', ({ features, lngLat }) => {
      const distance = ({ properties: { lat, lng } }) => Math.hypot(lat - lngLat.lat, lng - lngLat.lng)
      const nearest = features.reduce((a, b) => (distance(b) < distance(a) ? b : a))
      setLocationInfo(airInfo(nearest.properties))
    })
    map.on('mouseenter', 'air', () => { map.getCanvas().style.cursor = 'pointer' })
    map.on('mouseleave', 'air', () => { map.getCanvas().style.cursor = '' })
    return () => {
      setMap(null)
      map.remove()
    }
  }, [air])

  const messages = mapProblem ? [mapProblem, ...problems] : problems

  return (
    <div className="map">
      <div className="map-canvas" ref={container} />
      {map && fires.map((fire) => (
        <LocationMarker key={`${fire.source} ${fire.id}`} map={map} {...fire} onClick={() => setLocationInfo(fireInfo(fire))} />
      ))}
      {messages.length > 0 && (
        <div className="problems" role="alert">
          {messages.map((message) => <p key={message}>{message}</p>)}
        </div>
      )}
      {air.length > 0 && <Legend buffalo={air.find(({ name, state }) => name === 'Buffalo' && state === 'NY')} />}
      {locationInfo && <LocationInfoBox {...locationInfo} onClose={() => setLocationInfo(null)} />}
    </div>
  )
}

export default Map
