import test from 'node:test';
import assert from 'node:assert/strict';
import { newest, parseHour } from '../api/air.js';
import { parseEonet, parseNifc } from '../src/feeds.js';
import { levelOf } from '../src/aqi.js';

const HEADER = '"AQSID","SiteName","Latitude","Longitude","CountryCode","StateName","OZONE_AQI","PM10_AQI","PM25_AQI"';

test('a monitor shows its worst pollutant, and one with no reading is left out', () => {
  const text = [HEADER, '"1","Buffalo","42.8","-78.8","US","NY","20","","34"', '"2","Niagara Falls","42.9","-78.9","US","NY","","",""', '"3","Broken","42","-78","US","NY","-999","",""', '"4","Nowhere","0","0","US","NY","5","",""'].join('\r\n');
  assert.deepEqual(parseHour(text, 7), [{ id: '1', name: 'Buffalo', state: 'NY', lat: 42.8, lng: -78.8, aqi: 34, pollutant: 'PM2.5', time: 7 }]);
});

test('a monitor in Canada says so instead of showing its code', () => {
  assert.equal(parseHour(`${HEADER}\n"1","Genesee","53","-114","CA","CC","","","104"`, 7)[0].state, 'Canada');
});

test('an AQI of zero is a reading', () => {
  assert.equal(parseHour(`${HEADER}\n"1","Clean","42","-78","US","NY","0","",""`, 7)[0].aqi, 0);
});

test('a changed AirNow file fails instead of showing nothing', () => {
  assert.throws(() => parseHour('<html>\n<p>', 7));
});

test('each monitor keeps its newest hour', () => {
  assert.deepEqual(newest([[{ id: 'a', time: 2 }], [{ id: 'a', time: 1 }, { id: 'b', time: 1 }]]).map(({ id, time }) => id + time), ['a2', 'b1']);
});

test('NIFC errors that arrive with a 200 still count as errors', () => {
  assert.throws(() => parseNifc({ error: { message: 'Invalid query' } }), /Invalid query/);
});

test('NIFC fires get a readable name', () => {
  const attributes = { UniqueFireIdentifier: '2026-X', IncidentName: 'MERRY', POOCounty: 'Creek', POOState: 'US-OK' };
  assert.equal(parseNifc({ features: [{ attributes, geometry: { x: -96, y: 35 } }] })[0].title, 'MERRY, Creek, OK');
});

test('NASA only adds fires outside the US', () => {
  const geometry = [{ type: 'Point', date: '2026-12-29T00:00:00Z', coordinates: [130, -20] }];
  const events = [
    { id: '1', title: 'Wildfire in Australia 1', sources: [{ id: 'GDACS' }], geometry },
    { id: '2', title: 'Wildfire in United States 2', sources: [{ id: 'GDACS' }], geometry },
    { id: '3', title: 'Prescribed Fire RX', sources: [{ id: 'IRWIN' }], geometry },
  ];
  assert.deepEqual(parseEonet({ events }).map(({ id, lat, lng }) => [id, lat, lng]), [['1', -20, 130]]);
});

test('AQI levels change at the EPA breakpoints', () => {
  assert.deepEqual([0, 50, 51, 150, 151, 300, 301, 600].map(levelOf), ['Good', 'Good', 'Moderate', 'Unhealthy for Sensitive Groups', 'Unhealthy', 'Very Unhealthy', 'Hazardous', 'Hazardous']);
});
