# Three-minute demonstration outline

Use your own narration and understanding. Practise to approximately **2:55** so the recording stays within the assignment's three-minute limit. Prepare the emulator and code tabs before starting. Do not clear app data during the restart demonstration.

## 0:00–1:00: app flow

| Time      | Show and explain                                                                             |
| --------- | -------------------------------------------------------------------------------------------- |
| 0:00–0:08 | Sign in using the demo account; show the user's name.                                        |
| 0:08–0:18 | Browse country cards, search or filter briefly, and open a country.                          |
| 0:18–0:28 | Show facts and add a favourite. Open Favourites.                                             |
| 0:28–0:40 | Disable network, fully close the app and reopen it.                                          |
| 0:40–0:52 | Show the restored catalogue, saved favourite and offline detail facts; point out the banner. |
| 0:52–1:00 | Restore the network and show refresh; briefly mention remembered dark mode if time allows.   |

## 1:00–2:55: narrated code walkthrough

| Time      | Code location                                     | Explain in your words                                                                                       |
| --------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1:00–1:15 | `package.json`, `src/app/_layout.tsx`             | Expo, React Native, TypeScript, and the protected auth/app split.                                           |
| 1:15–1:30 | Tabs layout, `CountryCard.tsx`, Details route     | Bottom tabs and passing only a typed country code.                                                          |
| 1:30–1:48 | `countriesApi.ts`, `model.ts`                     | RTK Query request state, API adaptation and details loading by ID.                                          |
| 1:48–2:12 | `store.ts`, `disk.ts`                             | Versioned snapshot hydration before routing, serial disk writes, and retaining old data when refresh fails. |
| 2:12–2:30 | `AppProvider.tsx`, offline branch of `getCountry` | NetInfo, offline banner, network-free detail lookup and reconnect refresh.                                  |
| 2:30–2:43 | `session.ts`, `authSlice.ts`                      | SecureStore for tokens, auth thunks, logout, and user-scoped favourites.                                    |
| 2:43–2:55 | `tests/offline.test.ts`, validation/reducer tests | What meaningful behaviours the tests verify and the passing check output.                                   |

## Prepare before recording

- A clean, understandable emulator display with readable text.
- Working internet for the initial download and a quick way to toggle emulator connectivity.
- A known favourite country with its details already downloaded.
- A reliable full-process restart method that preserves storage.
- Editor tabs already opened at the code locations above.
- A recent terminal result for `npm run check`.
- Your own explanation of at least three technical decisions.

Avoid spending the code walkthrough listing package names without showing where each is used. Explain the data journey: country ID → query → API or disk → UI; favourite action → reducer → persistence listener → restart restoration.
