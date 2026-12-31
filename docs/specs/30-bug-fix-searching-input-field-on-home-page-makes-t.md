# Bug Fix: Searching Input Field on Home Page makes the whole page jitter.

From issue #30. Unticked todos were not built.

## Spec

### Goal
Taxi drivers who type in the home page zip code search get a stable page. The dropdown list changes height as the typed text filters it. That must not move or resize anything else on the page.

### Behaviour
- In `/home/runner/work/taxi-beifahrer/taxi-beifahrer/screens/HomeScreen.tsx`, the dropdown panel is rendered in normal flow inside the `Card`, between the `SearchField` and the "Search" button. Each time the list grows or shrinks, the Card, the banner, the Search button, the Skyline and the scroll content all resize or move. That is the jitter.
- The dropdown becomes an overlay. It is positioned directly below the search field, on top of the content under it (the "Search" button, the rest of the card and the Skyline). It takes no space in the layout.
- While the dropdown is open, the page layout stays the same whatever the panel shows: loading, error with "Try again", "No zip codes found", or a list of any length. The positions and sizes of the banner, card, search field and Search button do not change.
- The dropdown still looks the same: rounded border, surface background, scrollable list with a maximum height. It must be drawn above the Search button and the Skyline on web, iPhone and Android, and its options must stay tappable.
- Everything else from the zip search spec (#27) is unchanged. That covers when the list opens and closes, filtering, choosing an option, the Search button's enabled state, and the loading, failed and empty states.
- The change uses React Native components and the existing styling approach. It adds no dependency, no hardcoded hex colours, and no inline font sizes, spacing or radius values.

### Error cases
- The panel shows loading, a failed load with "Try again", or no matches. Each shows as an overlay and does not change the layout.
- The overlay would run past the card or the screen edge: it stays visible and does not clip, for example from `overflow: hidden` on the Card. The list scrolls inside its maximum height.
- None otherwise. This is a layout fix and adds no new failure modes.

### Acceptance criteria
1. The dropdown panel is positioned absolutely below the search field, so it is not part of the Card's flow layout. A test can check this through a style on the panel container, or through its `testID`.
2. The Card's content has the same structure whether the dropdown is open or closed. The search field and the "Search" button are siblings, with no dropdown element between them in flow.
3. Typing so that the list goes from many options to few, to "No zip codes found", and back does not change the layout. This is checked with a stable wrapper and a panel that stays absolutely positioned in each state.
4. Loading ("Loading zip codes..."), failed ("Could not load zip codes." with "Try again") and empty ("No zip codes found") states all show in the overlay panel.
5. The overlay panel has a stacking order above the "Search" button and the Skyline, and no ancestor clips it.
6. Options in the overlay can still be pressed. Pressing one puts its label in the field and closes the list. "Search" still opens `/results?q=<zip>` with a chosen zip.
7. The existing `HomeScreen` tests still pass, and tests are added for AC1 to AC6.
8. The changed files contain no hardcoded hex colours and no inline font sizes, spacing or radius values. The change adds no dependency.
9. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Take the dropdown panel out of the layout flow. Wrap the search field and panel in a relative container, position the panel absolutely below the field, and give it a stacking order above the Search button and Skyline. Make sure nothing clips it. (AC1, AC2, AC3, AC4, AC5)
- [x] Add or adjust tests in `__tests__/HomeScreen-test.tsx` for the overlay and for the dropdown states and choosing, and follow the styling and dependency rules (AC6, AC7, AC8, AC9)

### Out of scope
- Changing what the dropdown contains, how it filters, or when it opens and closes.
- The results page and `ResultsHeader`.
- Moving the "Search" button or changing the card or banner design.
- Keyboard navigation or other new dropdown features.
- Changes to `.claude/`, `.github/` or CLAUDE.md.

### Open questions
None
