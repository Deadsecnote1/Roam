import { z } from 'zod';

export const countrySchema = z.object({
  id: z.string().regex(/^[A-Z]{3}$/),
  name: z.string().min(1),
  officialName: z.string(),
  flagUrl: z.string(),
  capital: z.string(),
  region: z.string(),
  population: z.number().nonnegative(),
  currencies: z.array(z.string()),
  languages: z.array(z.string()),
  area: z.number().nonnegative(),
  timezones: z.array(z.string()),
});

export type Country = z.infer<typeof countrySchema>;

const apiCountrySchema = z.object({
  cca3: z.string(),
  name: z.object({ common: z.string(), official: z.string().optional() }),
  flags: z.object({ png: z.string().optional() }).optional(),
  capital: z.array(z.string()).optional(),
  region: z.string().optional(),
  population: z.number().optional(),
  currencies: z
    .record(z.string(), z.object({ name: z.string(), symbol: z.string().optional() }))
    .optional(),
  languages: z.record(z.string(), z.string()).optional(),
  area: z.number().optional(),
  timezones: z.array(z.string()).optional(),
});

export function normalizeCountry(input: unknown): Country {
  const raw = apiCountrySchema.parse(input);
  return countrySchema.parse({
    id: raw.cca3,
    name: raw.name.common,
    officialName: raw.name.official ?? raw.name.common,
    flagUrl: raw.flags?.png ?? '',
    capital: raw.capital?.join(', ') || 'Not listed',
    region: raw.region || 'Other',
    population: raw.population ?? 0,
    currencies: Object.values(raw.currencies ?? {}).map((item) =>
      item.symbol ? `${item.name} (${item.symbol})` : item.name,
    ),
    languages: Object.values(raw.languages ?? {}),
    area: raw.area ?? 0,
    timezones: raw.timezones ?? [],
  });
}

export function normalizeCountries(input: unknown): Country[] {
  const countries = z.array(z.unknown()).parse(input).map(normalizeCountry);
  if (!countries.length) throw new Error('The country service returned an empty catalogue.');
  return [...new Map(countries.map((country) => [country.id, country])).values()].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

export function filterCountries(countries: Country[], query: string, region: string): Country[] {
  const search = query.trim().toLocaleLowerCase();
  return countries.filter(
    (country) =>
      (region === 'All' || country.region === region) &&
      (!search ||
        `${country.name} ${country.capital} ${country.id}`.toLocaleLowerCase().includes(search)),
  );
}

export const REGIONS = [
  'All',
  'Asia',
  'Europe',
  'Americas',
  'Africa',
  'Oceania',
  'Antarctic',
] as const;
