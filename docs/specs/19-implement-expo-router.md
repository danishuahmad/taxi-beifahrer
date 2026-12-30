# Implement expo-router

From issue #19. Unticked todos were not built.

## Spec

### Goal
Taxi drivers who open the app on web get real URL routing. Each screen has its own address, and the browser back button and reload work. The app uses `expo-router` for this. iPhone and Android keep working, because the same router runs there.

### Behaviour
- `expo-router` is added with `npx expo install expo-router`, together with the peer packages it needs for this Expo SDK. These are `react-native-screens`, `react-native-safe-area-context`, `expo-linking` and `expo-constants`, as far as they are not yet installed.
- Routes are files in a new `/home/runner/work/taxi-beifahrer/taxi-beifahrer/app/` folder.
  - `app/_layout.tsx` is the root layout. It imports `global.css`, which moves over from `index.ts`. It wraps the routes in `FontGate`, renders the router `Slot` or `Stack`, and renders the dark `StatusBar`, as `App.tsx` does today.
  - `app/index.tsx` is the route for `/`. It renders the existing `HomeScreen` from `/home/runner/work/taxi-beifahrer/taxi-beifahrer/screens/HomeScreen.tsx`. The home page looks and behaves exactly as in the spec for #14.
  - `app/+not-found.tsx` is shown for any unknown URL. It says "This page doesn't exist." and has a link "Go to home" that goes to `/`.
- The app entry changes to the router entry. `package.json` `main` changes from `index.ts` to `expo-router/entry`. `/home/runner/work/taxi-beifahrer/taxi-beifahrer/index.ts` and `/home/runner/work/taxi-beifahrer/taxi-beifahrer/App.tsx` are removed. Their jobs move into `app/_layout.tsx`.
- `app.json` gets a `scheme` (`taxi-beifahrer`), which the router needs for deep links. It also gets the `expo-router` plugin and `web.bundler` set to `metro`. `web.output` is `single`, so the web build stays a plain single-page app and `npm run build` still produces a deployable `dist/`.
- Opening `/` on web shows the home page. Opening any other path shows the not-found screen. The home page resizes with the window as before.
- No new screens are added. Only `/` exists.

### Error cases
- Unknown URL or deep link: the not-found screen is shown, with a link back to `/`.
- Fonts not yet loaded or failed: unchanged, handled by `FontGate`. The layout puts `FontGate` around the routes, so no route renders before fonts are ready.
- No other new failure states: the routes are static and nothing is loaded.

### Acceptance criteria
1. `package.json` lists `expo-router` and its required peer packages as dependencies, and `main` is `expo-router/entry`.
2. `app.json` has the `scheme`, the `expo-router` plugin, `web.bundler` `metro` and `web.output` `single`.
3. Rendering the router at the route `/` (for example with `renderRouter` from `expo-router/testing-library`) shows the home page. The heading "Find the most profitable areas for your next fare", the placeholder "Search a city or area" and the button "Search" are present.
4. While fonts are not loaded, the layout shows the loading state (label "Loading") and no route content. This is the same `FontGate` behaviour as before.
5. Rendering an unknown route, for example `/does-not-exist`, shows "This page doesn't exist." and the link "Go to home".
6. Pressing "Go to home" on the not-found screen navigates to `/` and shows the home page.
7. `app/_layout.tsx` imports `global.css`. `App.tsx` and `index.ts` no longer exist, and nothing imports them.
8. The not-found screen uses the existing theme, `Text` and `Screen` components and Tailwind classes. It has no hardcoded hex colours and no numeric font sizes.
9. The existing tests for `HomeScreen` and the other components still pass. The tests in `__tests__/App-test.tsx` are replaced by tests for the layout and routes (AC3, AC4).
10. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass. The build output contains the web app for `/`.

### Todo
- [x] Install `expo-router` and its peer packages with `npx expo install`. Set `main` to `expo-router/entry`. Update `app.json` with the scheme, plugin and web settings (AC1, AC2)
- [x] Create `app/_layout.tsx` with `global.css`, `FontGate`, the router `Slot` or `Stack` and the `StatusBar`. Create `app/index.tsx` that renders `HomeScreen`. Remove `App.tsx` and `index.ts`. Replace the `App` test with route tests (AC3, AC4, AC7, AC9)
- [x] Create `app/+not-found.tsx` with the message and the "Go to home" link, using the theme and existing components (AC5, AC6, AC8)
- [x] Make typecheck, lint, tests and the web build pass (AC10)

### Out of scope
- New screens, tabs, drawers or navigation menus. Only `/` and the not-found screen exist.
- Static rendering per route (`web.output` `static`), server code and API routes.
- Search behaviour or navigation from the search button.
- Changes to the look of the home page.
- Changes to `.claude/`, `.github/` or CLAUDE.md.

### Open questions
None
