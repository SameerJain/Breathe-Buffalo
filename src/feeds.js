const NIFC = 'https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/WFIGS_Incident_Locations_Current/FeatureServer/0/query';
const EONET = 'https://eonet.gsfc.nasa.gov/api/v3/events?category=wildfires&status=all&days=7';

// the list keeps small fires nobody closed for over a year, so a fire needs to be new or have a recent report
const ACTIVE = `IncidentTypeCategory = 'WF'
  AND (PercentContained IS NULL OR PercentContained < 100)
  AND (FireDiscoveryDateTime > CURRENT_TIMESTAMP - INTERVAL '30' DAY
    OR ICS209ReportDateTime > CURRENT_TIMESTAMP - INTERVAL '30' DAY)`;

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.json();
}

export const getAir = async () => (await getJson('/api/air')).monitors;

export async function getUsFires() {
  const query = new URLSearchParams({
    where: ACTIVE,
    outFields: 'UniqueFireIdentifier,IncidentName,POOCounty,POOState,IncidentSize,PercentContained,FireDiscoveryDateTime',
    outSR: 4326,
    f: 'json',
  });
  return parseNifc(await getJson(`${NIFC}?${query}`));
}

export const getWorldFires = async () => parseEonet(await getJson(EONET));

export function parseNifc({ features, error }) {
  // ArcGIS sends its errors with a 200
  if (!features) throw new Error(error?.message ?? 'NIFC sent no fires');
  return features.filter(({ geometry }) => geometry).map(({ attributes: fire, geometry }) => ({
    id: fire.UniqueFireIdentifier,
    title: [fire.IncidentName, fire.POOCounty, fire.POOState?.replace('US-', '')].filter(Boolean).join(', '),
    lat: geometry.y,
    lng: geometry.x,
    acres: fire.IncidentSize,
    contained: fire.PercentContained,
    time: fire.FireDiscoveryDateTime,
    source: 'NIFC',
  }));
}

// NASA copies its US fires from NIFC, without closing most of them and with prescribed burns mixed in
export function parseEonet({ events }) {
  return events
    .filter((event) => !event.sources.some(({ id }) => id === 'IRWIN') && !event.title.includes('United States'))
    .map((event) => {
      const [first] = event.geometry;
      const [lng, lat] = first.type === 'Point' ? first.coordinates : first.coordinates[0][0];
      return { id: event.id, title: event.title, lat, lng, time: Date.parse(first.date), source: 'NASA EONET' };
    });
}
