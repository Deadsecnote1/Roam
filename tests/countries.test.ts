import {
  filterCountries,
  normalizeCountries,
  normalizeCountry,
} from '../src/features/countries/model';
import { japan, italy, rawJapan } from './fixtures';

test('normalizer tolerates missing optional API fields', () => {
  const country = normalizeCountry({ cca3: 'ATA', name: { common: 'Antarctica' } });
  expect(country.capital).toBe('Not listed');
  expect(country.currencies).toEqual([]);
  expect(country.flagUrl).toBe('');
});
test('invalid or empty API lists cannot silently replace the saved catalogue', () => {
  expect(() => normalizeCountries([])).toThrow();
  expect(() => normalizeCountries([{ cca3: 'bad' }])).toThrow();
  expect(normalizeCountries([rawJapan, rawJapan])).toEqual([japan]);
});
test('local search combines region and case-insensitive name, capital, or country code', () => {
  expect(filterCountries([japan, italy], ' tokYO ', 'Asia')).toEqual([japan]);
  expect(filterCountries([japan, italy], 'JPN', 'All')).toEqual([japan]);
  expect(filterCountries([japan, italy], 'Japan', 'Europe')).toEqual([]);
});
