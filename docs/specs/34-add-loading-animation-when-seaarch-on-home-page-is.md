# add loading animation when seaarch on home page is clicked

From issue #34. Unticked todos were not built.

## Spec

### Goal
Taxi drivers see a small taxi drive along the street and hop over bumps while their search results load. It runs in front of the same city landscape as the home page, so the wait feels like part of the app.

### Behaviour
The person accepted all earlier suggestions ("my pick"), so they are now decisions.

Today:
- "Search" on the home page (`/home/runner/work/taxi-beifahrer/taxi-beifahrer/screens/HomeScreen.tsx`) calls `router.push('/results?q=<zip>')` at once. Only the results page waits.
- The loading state in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/screens/ResultsScreen.tsx` shows a static `Taxi`, the text "Loading areas..." and an `ActivityIndicator`. It has no skyline.
- `/home/runner/work/taxi-beifahrer/taxi-beifahrer/components/Skyline.tsx` draws the landscape: skyline, street, and a static `Taxi` on the street.

What changes:
- After "Search" is pressed, the results page loading state shows the home `Skyline` as its background. A new animated taxi replaces the static taxi and the spinner.
- The taxi drives left to right along the street across its full width, then loops. It hops up and down as if on a bumpy road, and its wheels spin.
- Only a small strip along the street moves. The rest of the skyline stays still.
- The skyline's own static taxi must not show in this state, or two taxis would appear. `Skyline` gets an optional prop to hide it.
- The taxi is built from React Native views and the built-in `Animated` API, with the existing `Taxi` look. There is no new dependency and no SVG library. Colours and sizes come from the theme and Tailwind classes.
- It works on web, iPhone and Android. Use `useNativeDriver` where the platform supports it.
- The text "Loading areas..." stays, and the loading container keeps the role "progressbar". The taxi is decoration only and is hidden from screen readers.
- With the system "reduce motion" setting on, the taxi stands still.
- Text is English.

### Error cases
- Loading fails: the "Could not load the areas." card with "Try again" shows as before. The animation and the skyline background are gone.
- "Try again" is pressed: the loading state with the animation shows again until the data arrives.
- Reduce motion is on: the taxi is shown without moving.
- The screen goes away or loading ends: the animation stops and cleans up, so no animation or timer keeps running.

### Acceptance criteria
1. While the results data loads, the loading state shows the animated taxi and the text "Loading areas...". It keeps the accessibility role "progressbar", and the `ActivityIndicator` is gone.
2. The loading state shows the `Skyline` (testID `skyline`) as its background. It shows no static taxi from the skyline, so only one taxi is on screen.
3. Only a small strip along the street is animated. The rest of the skyline is not animated.
4. With Jest fake timers, the taxi's horizontal position changes over time and loops back to the start. Its vertical position changes (the hop), and the wheel rotation changes.
5. The animated taxi is hidden from screen readers and adds no accessible text.
6. With reduce motion on, the taxi is shown and its position stays the same after time passes.
7. When loading ends with data, the animation and skyline background are gone and the results show. After a failure, "Could not load the areas." and "Try again" show. Pressing "Try again" shows the animation again.
8. When the loading state unmounts, the animation is stopped. No animation or timer is left running.
9. The new and changed files have no hardcoded hex colours and no inline font sizes, spacing or radius values. The change adds no dependency and no server code.
10. The loaded, empty and failed results states look as before. The home page, its zip dropdown and the "Search" button behave as before. The 404 page skyline with `deadEnd` is unchanged.
11. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Add an option to `Skyline` to hide its static taxi. The default look, the home page and the 404 page stay as they are. (AC2, AC10)
- [x] Build an animated taxi component from views and `Animated`. It drives across the street and loops, hops, spins its wheels, is hidden from screen readers, stands still with reduce motion, and stops on unmount. (AC4, AC5, AC6, AC8, AC9)
- [x] Use it in the results loading state. That means the `Skyline` background, the animated taxi in a small strip along the street, the "Loading areas..." text and role "progressbar" kept, and the spinner removed. The error and "Try again" flow works with it. (AC1, AC3, AC7)
- [x] Add tests for the new component and the loading state, and update existing tests that expect the spinner. Check that all checks pass. (AC11)

### Out of scope
- A real backend, API routes and server code (CLAUDE.md: frontend only).
- Any loading wait or animation on the home page. "Search" still navigates at once.
- Changes to search behaviour, the zip dropdown, or the results data and layout.
- Redrawing the skyline illustration.
- An SVG taxi or `react-native-svg` for this animation.
- Translations. English only.
- Changes to `.claude/`, `.github/` or CLAUDE.md.

### Open questions
None
