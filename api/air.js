// AirNow's hourly files can't be read from a browser and are 1 MB each, so this trims them down
const FILES = 'https://s3-us-west-1.amazonaws.com/files.airnowtech.org/airnow';
const HOURS_BACK = 4;
const POLLUTANTS = { PM25_AQI: 'PM2.5', OZONE_AQI: 'Ozone', PM10_AQI: 'PM10' };

// outside the US the state column holds codes like CC and DS
const regionOf = ({ CountryCode, StateName }) => ({ US: StateName, CA: 'Canada' })[CountryCode] ?? '';

const cells = (line) => line.slice(1, -1).split('","');

// one entry per monitor that has an AQI, which is its worst pollutant's number
export function parseHour(text, time) {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  const names = cells(header);
  if (!names.includes('PM25_AQI')) throw new Error('AirNow changed its file format');
  return lines.flatMap((line) => {
    const row = Object.fromEntries(cells(line).map((value, i) => [names[i], value]));
    const lat = Number(row.Latitude);
    const lng = Number(row.Longitude);
    const readings = Object.keys(POLLUTANTS)
      .filter((key) => row[key] && Number(row[key]) >= 0)
      .map((key) => ({ aqi: Number(row[key]), pollutant: POLLUTANTS[key] }));
    if (!readings.length || !lat || !lng) return [];
    const worst = readings.reduce((a, b) => (b.aqi > a.aqi ? b : a));
    return [{ id: row.AQSID, name: row.SiteName, state: regionOf(row), lat, lng, ...worst, time }];
  });
}

// monitors report at different times, so each one keeps its newest hour
export const newest = (hours) => [
  ...new Map(hours.flat().sort((a, b) => a.time - b.time).map((monitor) => [monitor.id, monitor])).values(),
];

async function readHour(time) {
  const [date, hour] = new Date(time).toISOString().split(/[T:]/);
  const day = date.replaceAll('-', '');
  const res = await fetch(`${FILES}/${day.slice(0, 4)}/${day}/HourlyAQObs_${day}${hour}.dat`, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) return []; // the newest hour or two usually aren't out yet
  return parseHour(await res.text(), time);
}

export async function GET() {
  const now = Math.floor(Date.now() / 3600000) * 3600000;
  const hours = await Promise.allSettled(Array.from({ length: HOURS_BACK }, (_, i) => readHour(now - i * 3600000)));
  for (const { reason } of hours) if (reason) console.error(reason);
  const monitors = newest(hours.map(({ value }) => value ?? []));
  if (!monitors.length) return Response.json({ error: 'AirNow has no recent readings' }, { status: 502 });
  return Response.json({ monitors }, { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=600' } });
}
