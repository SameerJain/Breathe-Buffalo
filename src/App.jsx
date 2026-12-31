import { useState, useEffect } from 'react'
import Map from './components/map'
import Loader from './components/loader'
import Header from './components/header'
import { getAir, getUsFires, getWorldFires } from './feeds'

const FEEDS = [
  { load: getAir, failed: 'Air quality readings from AirNow could not load.' },
  { load: getUsFires, failed: 'US wildfires from NIFC could not load.' },
  { load: getWorldFires, failed: 'Wildfires outside the US from NASA could not load.' },
]

// This is the main component for our application
// This component will render other components

function App() {
  const [results, setResults] = useState([])

  useEffect(() => {
    // one feed being down or slow shouldn't hide the others
    FEEDS.forEach(({ load, failed }, i) => {
      load()
        .then((items) => ({ items }), (error) => {
          console.error(error)
          return { items: [], problem: failed }
        })
        .then((result) => setResults((all) => Object.assign([], all, { [i]: result })))
    })
  }, [])

  const [air, usFires, worldFires] = results

  return (
    <div>
      {air && usFires
        ? <Map
            air={air.items}
            fires={[...usFires.items, ...(worldFires?.items ?? [])]}
            problems={results.flatMap((result) => result?.problem ?? [])}
          />
        : <Loader />}
      <Header />
    </div>
  )
}

export default App
