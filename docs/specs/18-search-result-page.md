# Search Result Page

From issue #18. Unticked todos were not built.

## Spec

### Goal
Taxi drivers get a results page at `/results`. It shows a Berlin map silhouette with colour-coded zip codes on the left. On the right it lists areas by one-hour time slot, with the number of nearby events and how busy each area is. It shows drivers the best times to be in an area or a neighbouring one, so they can pick up fares back to back.

### Behaviour
- `/results` is a new route in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/app/results.tsx`. expo-router is installed and `app/` already has `index.tsx`, `_layout.tsx` and `+not-found.tsx`. The screen itself goes in `screens/`, like `HomeScreen` and `NotFoundScreen`.
- At 768px and wider (`wideBreakpoint` in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/theme/theme.ts`), the map is on the left and the list is on the right. On narrower screens they stack, with the map on top.
- The map is not interactive. It shows a Berlin silhouette with a few selected zip codes filled in a busyness colour. It has no zoom, pan, press or tiles, and it needs no API key.
  - It is drawn as vector shapes that work on web, iPhone and Android. `react-native-svg` is not installed yet. If it is used, add it with `npx expo install react-native-svg`.
  - Zip codes outside the selected set are left unfilled.
  - A small legend names the three levels and shows their colours.
- Each list row shows a time range, zip code, area name, event count and busyness label. One example is "13:00 - 14:00 | Berlin Hauptbahnhof | 3 Events Nearby | Very Busy".
  - The levels are Quiet, Busy and Very Busy. They use the theme colours success, warning and error.
  - The map colour of a zip code is the busyness of its row in the first listed slot.
- The list shows the next 6 one-hour slots, starting at the current hour. Within a slot, the busiest area comes first.
- Data comes from `/home/runner/work/taxi-beifahrer/taxi-beifahrer/services/dummyApi.ts`. It has `getAreas` (with `Demand` and `FAKE_DELAY_MS`) but no time slots, events or zip codes. This ticket adds a function for them.
  - The function is async. It returns Berlin sample data with a slot start hour, event count, busyness and zip code per area.
  - It uses the same fake delay and returns copies.
  - It accepts the search query. `getAreas` stays unchanged.
- The home page "Search" button opens `/results?q=<text>`. `/results` keeps areas whose name or city contains the query, ignoring case. With no query it shows all areas.
- The page uses the existing `Screen`, `Text` and `Card` components and the theme. Text is in English.

### Error cases
- The data fails to load. The page shows an error message and a "Try again" button, and the map is not shown. Pressing the button loads the data again.
- While loading, the page shows a loading state.
- No area matches the search. The page shows "No areas found". The map is shown with no coloured zip codes.
- The map fails to draw. The list still works and a short notice replaces the map.
- `/results` has no query. All areas are shown.
- An empty or whitespace-only query is treated as no query.

### Acceptance criteria
1. Opening `/results` renders the results screen. `/` still renders the home page.
2. Typing text in the home page field and pressing "Search" navigates to `/results` with that text as `q`. An empty field opens `/results` with no query.
3. At window width 768 or more, the map and the list sit side by side, with the map on the left.
4. Below 768, the map and the list are stacked, with the map on top.
5. Each list row shows its time range, zip code, area name, "<n> Events Nearby" and a busyness label (Quiet, Busy or Very Busy).
6. The list shows 6 one-hour slots starting at the current hour. Within a slot, rows are sorted from busiest to quietest.
7. The map shows a Berlin silhouette. Each selected zip code is filled with the theme colour for its busyness level in the first listed slot (success, warning or error). A legend names the three levels.
8. The map has no press handlers and no pan or zoom.
9. With a query, only areas whose name or city contains it, ignoring case, are listed. Without a query, or with a whitespace-only one, all areas are listed.
10. While the data loads, a loading state is shown.
11. If the data fails to load, an error message and a "Try again" button are shown and the map is not. Pressing the button loads the data again.
12. If no area matches, "No areas found" is shown and the map has no coloured zip codes.
13. If the map fails to draw, the list is still shown, with a notice where the map would be.
14. The new dummy API function resolves after the fake delay, returns Berlin rows with the fields above, is JSON-serialisable, and returns copies. `getAreas` behaves as before.
15. The results files contain no hardcoded hex colours and no inline font sizes, spacing or radius values. Every such value comes from the theme or from Tailwind classes.
16. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Extend `services/dummyApi.ts` with an async function that returns Berlin rows (slot, area, zip code, event count, busyness). It filters by query, has the fake delay and returns copies. Add tests. (AC14)
- [x] Add the Berlin silhouette map component. It has colour-coded zip codes from the theme, a legend, and a fallback notice if drawing fails. (AC7, AC8, AC13)
- [x] Add the results list. It shows the next 6 slots from now, with the busiest area first in each slot. Each row shows time, zip code, area, events and busyness label. (AC5, AC6)
- [x] Add the `/results` route and screen. It has the two-column and stacked layouts, the query filter, and the loading, empty and error states with "Try again". (AC1, AC3, AC4, AC9, AC10, AC11, AC12, AC15)
- [x] Make the home page "Search" button open `/results?q=<text>`. (AC2)
- [x] Make typecheck, lint, tests and the web build pass. (AC16)

### Out of scope
- A real backend, API routes and server code. CLAUDE.md says the app is frontend only for now.
- An interactive map, map tiles, a map library with API keys, and row-to-marker linking.
- Live event or demand data.
- Cities other than Berlin on the map. Other cities in `getAreas` stay unchanged.
- User accounts, saved searches and filters.
- Translations. English only.
- Changes to `.claude/`, `.github/` or CLAUDE.md.

### Open questions
None
