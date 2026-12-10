import reducer, { favouriteToggled } from '../src/features/favourites/favouritesSlice';
import { japan } from './fixtures';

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
