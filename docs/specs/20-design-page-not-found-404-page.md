# Design page not found (404) page

From issue #20. Unticked todos were not built.

## Spec

### Goal
Taxi drivers who open a web address that doesn't exist in Taxi Beifahrer see a catchy "page not found" page. It matches the look of the home page at `/`. It shows the taxi stopped at a dead-end sign that says 404, and it gives them a way back to the home page.

### Behaviour
- The existing route `/home/runner/work/taxi-beifahrer/taxi-beifahrer/app/+not-found.tsx` is redesigned. The router from #19 stays as it is. It still shows this route for any unknown URL. The route file renders a new `NotFoundScreen` in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/screens/NotFoundScreen.tsx`, as `app/index.tsx` does with `HomeScreen`. The old text "This page doesn't exist." and the link "Go to home" are replaced.
- The screen reuses the look of `screens/HomeScreen.tsx`:
  - the ivory-to-yellow `LinearGradient` banner, using `gradientColors` and `gradientLocations` from `theme/theme.ts`;
  - the existing `TaxiSign`, `Text`, `Button` and `Skyline` components;
  - the `wideBreakpoint` (768) layout switch;
  - theme colours, fonts and Tailwind classes only.
- Content is English only, with a taxi pun to make it catchy:
  - Big hero text "404".
  - Heading: "Wrong turn, this road doesn't exist".
  - Sub-line: "The page you are looking for is not on our map. Let's get you back on the route."
  - A button labelled "Back to home".
- On wide screens (768px or wider), the hero text is on the left and the button is below it. On narrow screens everything stacks and nothing is cut off.
- The skyline sits at the bottom as on the home page, with the same city, road and taxi. The scene is changed so the taxi is stopped at a dead end.
  - `Skyline` gets an optional prop (for example `deadEnd`) and its default stays the home page look.
  - With the prop set, the taxi is parked at the end of the road and faces a dead-end sign (a German "Sackgasse" style road sign on a post, drawn from Views and theme colours). The sign carries the text "404" in the display font. A small barrier or striped bar can be added, and the scene should look artistic.
  - The artwork is built only from theme colours and Tailwind classes, as the existing `Taxi` and `Skyline` are. It is an illustration only and is hidden from screen readers.
  - The visible "404" in the hero text is the readable one. The "404" on the sign is decoration.
- Pressing "Back to home" navigates to `/` through the router, and the home page is shown.

### Error cases
- Unknown web address or deep link: the not-found screen is shown. This is the purpose of the ticket.
- Font loading failure or loading: unchanged, handled by `FontGate` in `app/_layout.tsx`.
- No other failure states: the page is static and nothing is loaded.

### Acceptance criteria
1. Rendering the router at an unknown route (for example `/does-not-exist`) shows the text "404", the heading "Wrong turn, this road doesn't exist" and the sub-line "The page you are looking for is not on our map. Let's get you back on the route."
2. The not-found screen renders a `LinearGradient` banner whose colours are the theme `gradientColors`.
3. The not-found screen has an element with role "button" and name "Back to home". The old "This page doesn't exist." and "Go to home" no longer appear.
4. Pressing "Back to home" navigates to `/` and the home page heading "Find the most profitable areas for your next fare" is shown.
5. The not-found screen renders the skyline illustration. It is hidden from screen readers and is found by its `testID` `skyline`.
6. With the dead-end option on, the skyline contains a dead-end sign with the text "404". The sign and the taxi are hidden from screen readers.
7. `Skyline` without the dead-end option renders exactly as before, with no dead-end sign. The existing Skyline and HomeScreen tests still pass.
8. When the window width is at or above 768, the hero text and the button sit in a row layout, with the hero text first. Below 768 they are stacked in a column, with the hero text on top.
9. The not-found screen stays inside `FontGate`. While fonts are not loaded, the label "Loading" is shown and no not-found content.
10. The changed `components/Skyline.tsx` and any new dead-end sign file contain no hardcoded hex colours and no numeric font sizes. Every colour comes from the theme or from Tailwind classes.
11. `screens/NotFoundScreen.tsx` and `app/+not-found.tsx` contain no hardcoded hex colours, and no numeric font sizes or inline spacing and radius values. Every such value comes from the theme or from Tailwind classes.
12. `__tests__/+not-found-test.tsx` is updated to the new text, and there are tests for `NotFoundScreen` and the Skyline option. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Add the dead-end variant to `Skyline`: the taxi stopped before a dead-end sign that says "404". The default look stays the same (AC6, AC7, AC10)
- [x] Build `screens/NotFoundScreen.tsx` with the gradient banner, "404" hero text, heading, sub-line and "Back to home" button, with the responsive row and column layout and the dead-end skyline (AC1, AC2, AC3, AC5, AC8, AC11)
- [x] Make `app/+not-found.tsx` render `NotFoundScreen`, make "Back to home" navigate to `/`, and update the route tests (AC4, AC9, AC12)

### Out of scope
- Real HTTP status 404 from a host or server. The app is a frontend-only single-page app.
- New routes or screens, search behaviour, API code and translations (English only).
- Changes to the look of the home page.
- Changes to `.claude/`, `.github/` or CLAUDE.md.

### Open questions
None
