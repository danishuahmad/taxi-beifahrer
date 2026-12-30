# Change: The homepage search bar should let the drivers add zip code only.

From issue #27. Unticked todos were not built.

## Spec

### Goal
Taxi drivers can search only by Berlin zip code. They pick a zip code from a searchable dropdown on the home page and can't type a free-text city or area. The list comes from a new dummy API call that returns every Berlin zip code with its Viertel name, for example "10243 - Friedrichshain Berlin".

### Behaviour
- The home page search field in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/screens/HomeScreen.tsx` becomes a searchable dropdown (combobox). It uses `SearchField` (`/home/runner/work/taxi-beifahrer/taxi-beifahrer/components/SearchField.tsx`) as the input. It works on web, iPhone and Android, using React Native components only and no new dependency.
- A new async function in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/services/dummyApi.ts` returns the zip code list.
  - Each entry has `zip` (5 digits), `area` (the Viertel name) and `city` ("Berlin").
  - The list holds all Berlin zip codes, about 190.
  - The function uses the same `FAKE_DELAY_MS` as the other functions and returns copies.
- The dropdown shows each option as `<zip> - <area> <city>`, for example "10243 - Friedrichshain Berlin".
- Typing filters the options. An option matches if the typed text, trimmed and ignoring case, appears in its zip, area name or displayed label. Typing "102" or "fried" both find "10243 - Friedrichshain Berlin". Focusing the field with no text shows the full list, and the list scrolls.
- Choosing an option puts its label in the field and closes the list. Typing anything else after choosing clears the choice.
- The options are loaded when the home page opens.
- The "Search" button works only with a chosen zip. Without one it is disabled, so free text can't be searched.
- Pressing "Search" with a chosen zip opens `/results?q=<zip>`.
- The results filter in `getBerlinRows` also matches on zip. For `?q=10243` the results page keeps only rows with zip 10243 and shows that zip's single-area view. The results layout is unchanged.
- Free-text queries (for example "Mitte" or "Berlin") and no query behave as before. Matching on area name and city is unchanged, and no query shows all areas.
- Only the home page search changes. `ResultsHeader` and its search field stay as they are.
- The page is English only. The field keeps the label and placeholder "Search a city or area".

### Error cases
- The zip list is loading: the dropdown shows "Loading zip codes..." and the Search button stays disabled.
- The zip list fails to load: the dropdown shows "Could not load zip codes." and a "Try again" button that reloads the list. Search stays disabled.
- Typed text matches no zip: the dropdown shows "No zip codes found". Search stays disabled.
- An old request must not overwrite a newer one, for example after "Try again".
- A zip query with no data in the dummy rows: the results page shows its existing empty state.

### Acceptance criteria
1. The new `services/dummyApi.ts` function is async. It resolves only after `FAKE_DELAY_MS` has passed. A test can skip the delay with Jest fake timers. It returns entries with `zip`, `area` and `city`, and the result is JSON-serialisable. Changing a returned list does not change the next call.
2. The list has unique 5-digit zip codes, all in Berlin, and includes "10243" with area "Friedrichshain". It has about 190 entries.
3. The home page shows the search field as a dropdown. Each option is labelled `<zip> - <area> <city>`, and "10243 - Friedrichshain Berlin" is shown.
4. Typing "102", "fried" or "FRIED" leaves the "10243 - Friedrichshain Berlin" option in the list and removes options that do not match.
5. Choosing an option puts its full label in the field and closes the list. Typing after choosing clears the choice.
6. "Search" is disabled while nothing is chosen, while typed text is not a chosen option, while loading and after a load failure. It is enabled once an option is chosen.
7. Pressing "Search" with a zip chosen calls the router with `/results?q=<zip>`. Pressing it while disabled does not navigate.
8. `getBerlinRows("10243")` returns only rows with zip 10243, and the results page at `/results?q=10243` shows that zip's single-area view with the layout unchanged.
9. `getBerlinRows` with no query, or with a free-text query such as "Mitte" or "Berlin", behaves as before. Matching on area name and city is unchanged, and no query returns all areas.
10. `ResultsHeader` and its search field are unchanged.
11. While the list loads, "Loading zip codes..." is shown. If loading fails, "Could not load zip codes." and a "Try again" button are shown, and pressing the button loads the list again. If the typed text matches nothing, "No zip codes found" is shown.
12. The changed files contain no hardcoded hex colours and no inline font sizes, spacing or radius values. The change adds no dependency and no server code.
13. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Add the async zip code list function to the dummy API, with all Berlin zip codes and Viertel names (AC1, AC2)
- [x] Make `getBerlinRows` also match a query on zip, keeping the current area and city matching (AC8, AC9)
- [x] Turn the home page search field into a searchable dropdown that loads the list, filters as the person types, and shows the loading, failed and empty states (AC3, AC4, AC5, AC11)
- [x] Enable "Search" only with a chosen zip and make it open `/results?q=<zip>` (AC6, AC7)
- [x] Keep `ResultsHeader` unchanged and follow the styling and dependency rules (AC10, AC12, AC13)

### Out of scope
- A real backend, API routes and server code (CLAUDE.md: frontend only).
- Cities other than Berlin.
- Changing the results page layout or look.
- The search field in the results page header.
- Zip codes with map shapes or real geographic data.
- Translations. English only.
- Changes to `.claude/`, `.github/` or CLAUDE.md.

### Open questions
None
