# Understanding Roam's decisions

These are teaching notes prepared with AI assistance. They are not your personal Key decisions submission. Read them, check the named files, and explain what you understand in your own words.

## 1. Why Expo and Expo Router?

React Native builds mobile interfaces using JavaScript/TypeScript. Expo supplies the tools and compatible packages needed to run, build and test that app. Starting with Expo saves us from assembling that setup ourselves.

Expo Router decides which screen appears. In Roam, signed-out users see Login/Register; signed-in users see Explore, Favourites and Profile. Opening France passes its code, `FRA`, to the country details screen. That screen then loads the facts it needs.

Look at `src/app/_layout.tsx` and the routes inside `src/app`. Ask yourself: what job does Expo do, and what different job does Router do?

## 2. Why Redux Toolkit and RTK Query?

Suppose you tap the heart on France in Explore. Favourites and Details need to agree that France is saved. Redux gives those screens one shared state, rather than each screen keeping an unrelated list. Redux Toolkit helps write the updates to that state.

RTK Query handles requests for countries: whether a request is loading, succeeded or failed, its cached response, and when to request fresh data. It is part of Redux Toolkit. It does not, by itself, guarantee that data survives closing the app.

Roam therefore also saves the durable information to disk. The journey is: heart tap → Redux action → favourites reducer → storage listener → disk snapshot. On the next launch, startup reads the snapshot back into Redux before showing screens.

Look at `src/features/favourites/favouritesSlice.ts` and `src/store/store.ts`. Ask yourself: how does another screen learn about the heart tap, and how does tomorrow's app launch remember it?

## 3. Why two storage methods?

A login token is like a temporary pass issued by the sign-in service. It lets the app make authenticated requests. Someone who obtains it may be able to act as that user, so Roam stores tokens with Expo SecureStore, using Android's protected storage facilities. Roam does not save the password.

Country names, capitals, favourites and theme preferences do not need secret storage. Roam saves those in AsyncStorage as a validated snapshot. This makes downloaded information available after a process restart without internet. AsyncStorage is ordinary app storage; it is not encrypted secret storage.

Look at `src/shared/storage/session.ts` and `src/shared/storage/disk.ts`. Ask yourself: which information is a login credential, and which information is ordinary app data?

## Try explaining it

After checking the code, write one or two sentences for each decision. Say what the tool/storage choice does in Roam and why that helps this app. Use words you would naturally say in your narrated video. If something still does not make sense, ask about that part before submitting it.
