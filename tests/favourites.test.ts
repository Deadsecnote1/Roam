import reducer, { favouriteToggled } from '../src/features/favourites/favouritesSlice';
import { japan, italy } from './fixtures';
import { catalogueReceived, countryReceived } from '../src/features/countries/catalogSlice';

test('favourite toggle adds one snapshot and removes it on the next toggle', () => {
  const added = reducer({}, favouriteToggled({ userId: 1, country: japan }));
  expect(Object.keys(added['1'])).toEqual(['JPN']);
  expect(added['1'].JPN.capital).toBe('Tokyo');
  expect(reducer(added, favouriteToggled({ userId: 1, country: japan }))['1']).toEqual({});
});
test('favourites are isolated between users', () => {
  const first = reducer({}, favouriteToggled({ userId: 1, country: japan }));
  const second = reducer(first, favouriteToggled({ userId: 2, country: japan }));
  const removed = reducer(second, favouriteToggled({ userId: 1, country: japan }));
  expect(removed['1']).toEqual({});
  expect(removed['2'].JPN).toEqual(japan);
});

test('a catalogue refresh updates favourite facts without changing membership or dropping omitted countries', () => {
  let state = reducer({}, favouriteToggled({ userId: 1, country: japan }));
  state = reducer(state, favouriteToggled({ userId: 1, country: italy }));
  state = reducer(state, favouriteToggled({ userId: 2, country: japan }));
  const updated = { ...japan, population: japan.population + 1 };
  state = reducer(
    state,
    catalogueReceived({ countries: [updated], updatedAt: '2026-12-10T10:00:00.000Z' }),
  );
  expect(state['1'].JPN.population).toBe(updated.population);
  expect(state['2'].JPN.population).toBe(updated.population);
  expect(state['1'].ITA).toEqual(italy);
  expect(Object.keys(state['1']).sort()).toEqual(['ITA', 'JPN']);
  expect(Object.keys(state['2'])).toEqual(['JPN']);
});

test('live details refresh an existing favourite without adding it to other accounts', () => {
  const state = reducer({}, favouriteToggled({ userId: 1, country: japan }));
  const updated = { ...japan, capital: 'Updated capital' };
  const refreshed = reducer(state, countryReceived(updated));
  expect(refreshed['1'].JPN.capital).toBe('Updated capital');
  expect(Object.keys(refreshed)).toEqual(['1']);
});
