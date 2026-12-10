import type { Country } from '../src/features/countries/model';
import type { Session } from '../src/features/auth/validation';

export const japan: Country = {
  id: 'JPN',
  name: 'Japan',
  officialName: 'Japan',
  capital: 'Tokyo',
  region: 'Asia',
  flagUrl: 'https://flagcdn.com/w320/jp.png',
  population: 125000000,
  currencies: ['Japanese yen (¥)'],
  languages: ['Japanese'],
  area: 377930,
  timezones: ['UTC+09:00'],
};
export const italy: Country = {
  ...japan,
  id: 'ITA',
  name: 'Italy',
  capital: 'Rome',
  region: 'Europe',
};
export const session: Session = {
  user: {
    id: 1,
    username: 'emilys',
    firstName: 'Emily',
    lastName: 'Johnson',
    email: 'emily@example.com',
  },
  accessToken: 'secret-access',
  refreshToken: 'secret-refresh',
};
export const rawJapan = {
  cca3: 'JPN',
  name: { common: 'Japan', official: 'Japan' },
  capital: ['Tokyo'],
  region: 'Asia',
  flags: { png: japan.flagUrl },
  population: japan.population,
  currencies: { JPY: { name: 'Japanese yen', symbol: '¥' } },
  languages: { jpn: 'Japanese' },
  area: japan.area,
  timezones: japan.timezones,
};
