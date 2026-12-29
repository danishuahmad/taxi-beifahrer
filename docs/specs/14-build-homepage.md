# Build Homepage

From issue #14. Unticked todos were not built.

## Spec

### Goal
Taxi drivers who open the app on web, iPhone or Android see a good-looking home page at `/`. It has a gradient banner with hero text on the left and a search field with a search button on the right. This is the first real screen of the app.

### Behaviour
- The home page is served at `/`. The app has no router, so a new home screen replaces the "Taxi Beifahrer" placeholder card in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/App.tsx`. It is the only screen and stays inside `FontGate`.
- The screen uses the existing theme in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/theme/theme.ts`, which already exists. It also uses the Tailwind classes that NativeWind maps to the theme, and the existing `Text`, `Button`, `Card` and `Screen` components. Colours, font families and font sizes come from the theme. Spacing and radii use the Tailwind scale, for example `p-6` and `rounded-lg`. The theme has no spacing or radius entries, and this ticket doesn't add any.
- `expo-linear-gradient` is added with `npx expo install expo-linear-gradient`. It draws the banner background on all three platforms. The gradient colours are new named entries in `theme/theme.ts`, based on the primary yellow and the secondary dark neutral. They are not hex values in the screen file.
- The banner fills the top of the page and has the gradient background.
- On wide screens, the hero text (heading plus sub-line) is on the left. The search field and the search button are on the right.
- On narrow screens (phone, narrow browser), the layout stacks. The hero text is on top and the search area is below it. Nothing overflows or is cut off. The search field and button are full width.
- The wide-layout breakpoint is 768px window width. It is one named value in the theme. The layout switches when the window is resized.
- The search field accepts typed text. The button is labelled "Search" and can be pressed or tapped. Pressing it does nothing yet.
- All text is in English (the main language of the app):
  - Heading: "Find the most profitable areas for your next fare".
  - Sub-line: "Taxi Beifahrer shows you where demand is highest, right now."
  - Placeholder: "Search a city or area".
  - Button: "Search".
- Text on the gradient is readable. Heading and sub-line use the dark theme text colour on the yellow side of the gradient.

### Error cases
None. The page is static. Nothing is loaded and the search button has no action, so there is no loading, empty or failed state. An empty search field is allowed and pressing the button does nothing. Font loading failure is already handled by `FontGate`.

### Acceptance criteria
1. `theme/theme.ts` exports the gradient colours and the wide-layout breakpoint (768). The home screen takes these values from it.
2. `App` renders the home screen inside `FontGate`, and it is the only screen. The text "Taxi Beifahrer" alone no longer appears as a placeholder card.
3. The home screen renders a banner with a `LinearGradient` background. Its colours are the theme gradient colours.
4. The banner shows the heading "Find the most profitable areas for your next fare" and the sub-line "Taxi Beifahrer shows you where demand is highest, right now."
5. The banner shows a text input with the placeholder "Search a city or area". It can be found by the placeholder and has an accessibility label.
6. The banner shows a button with the role "button" and the label "Search".
7. Typing in the search field updates its value.
8. Pressing "Search" throws no error and changes nothing. The typed text stays in the field and no other content appears.
9. When the window width is at or above 768, the hero text and the search area sit side by side in a row, with the hero text first (on the left).
10. When the window width is below 768, the hero text and the search area are stacked in a column, with the hero text on top.
11. The home screen files contain no hardcoded hex colours, and no numeric font sizes or inline spacing and radius values. Every such value comes from the theme or from Tailwind classes.
12. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Add `expo-linear-gradient` with `npx expo install`. Add the gradient colours and wide-layout breakpoint to `theme/theme.ts` (AC1)
- [x] Build the home screen with the gradient banner, hero text, search field and search button. The button does nothing (AC3, AC4, AC5, AC6, AC7, AC8, AC11)
- [x] Make the layout responsive: side by side at 768 and wider, stacked below (AC9, AC10)
- [x] Render the home screen from `App.tsx` inside `FontGate` as the only screen. Make typecheck, lint, tests and the web build pass (AC2, AC12)

### Out of scope
- Search behaviour, results, navigation, and any API or server code.
- Adding a router or further screens.
- Map or profit-area data.
- Translations. English only.
- Adding spacing or radius tokens to `theme/theme.ts`. The Tailwind scale is used.
- Changes to `.claude/`, `.github/` or CLAUDE.md.

### Open questions
None
