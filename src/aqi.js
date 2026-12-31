// the EPA's own categories and colors
export const LEVELS = [
  { from: 0, name: 'Good', color: '#00e400' },
  { from: 51, name: 'Moderate', color: '#ffff00' },
  { from: 101, name: 'Unhealthy for Sensitive Groups', color: '#ff7e00' },
  { from: 151, name: 'Unhealthy', color: '#ff0000' },
  { from: 201, name: 'Very Unhealthy', color: '#8f3f97' },
  { from: 301, name: 'Hazardous', color: '#7e0023' },
];

export const levelOf = (aqi) => LEVELS.findLast(({ from }) => aqi >= from).name;
