# Bugfix: The Results page on desktop should be contained inside the viewport.

From issue #31. Unticked todos were not built.

## Spec

### Goal
On desktop (768px and wider), drivers see the whole Results page inside the browser window, with no page scroll. Today the map on the left is as tall as its aspect ratio makes it. That pushes the page taller than the window.

### Behaviour
- This applies only to `wide` layouts. These are windows at or above `wideBreakpoint` (768) in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/theme/theme.ts`. The screen is `/home/runner/work/taxi-beifahrer/taxi-beifahrer/screens/ResultsScreen.tsx`.
- On a wide window, the results page is exactly as tall as the window. The page itself never scrolls vertically. This holds for the many-areas view and the single-area view.
- The header (back button and search) and the title row keep their natural height. The map and list columns share the rest of the height.
- The map column (`MapCard` and `BerlinMap` in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/components/`) shrinks to fit the space it has. The whole map, the legend and the "best pick" bar stay visible and keep the map's aspect ratio. Nothing is cropped or hidden.
- The list column (`AreaList` or `HourList`) has the same height as the map column. If its rows don't fit, the list scrolls inside its own column and the page doesn't.
- Narrow layouts (below 768px) stay as they are. They are stacked with the map on top, and the page scrolls as a whole.
- Loading and error states, the empty state ("No areas found") and the "Try again" button keep working. They also fit in the window on wide screens.
- Nothing changes in how the data loads, how the query filters, or what the rows show.

### Error cases
- The window is very short, for example under 500px high. The page may not fit the map at a usable size. The map keeps its minimum readable size and the page may scroll in that case. It must not clip the map.
- The map fails to draw. The notice replaces the map and the list still fits inside the window.
- The window is resized across 768px. The layout switches between contained and scrolling without errors.

### Acceptance criteria
1. At width 768 or more, the results screen's root container is as tall as the window, and no vertical page scroll area wraps the content.
2. At width 768 or more, the list column scrolls inside itself, and the screen's own scrolling is disabled. This holds when the list has more rows than fit.
3. At width 768 or more, the map card is sized to the height of its column and keeps the aspect ratio of the Berlin map. It never makes its container taller than the window.
4. At width 768 or more, the single-area view (one zip code matched) is also contained in the window.
5. Below 768, the page still scrolls vertically as a whole, and the map and list are stacked with the map on top.
6. Loading, error with "Try again", "No areas found" and the map failure notice still render and behave as before on both layouts.
7. Existing results, map and list tests pass. They are updated only where they relied on the old scroll container.
8. The results files contain no hardcoded hex colours and no inline font sizes, spacing or radius values beyond those already in the theme or Tailwind classes.
9. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Make the wide results screen fill exactly the window height with no page scroll. The narrow layout keeps its page scroll. (AC1, AC5)
- [x] Make the wide map card fit the height left for it, with the aspect ratio kept and the legend and best-pick bar visible. (AC3)
- [x] Make the wide list column the same height as the map and scroll inside itself, in both the many-areas and single-area views. (AC2, AC4)
- [x] Add or update tests for the wide and narrow layouts and the unchanged states. Keep the results files free of hardcoded styling values. Make typecheck, lint, tests and the web build pass. (AC6, AC7, AC8, AC9)

### Out of scope
- Changes to the narrow (phone) layout.
- Changes to the home page, the 404 page or any other screen.
- Redesigning the map, the legend or the list rows, or changing the data.
- Changes to `.claude/`, `.github/` or CLAUDE.md.

### Open questions
None
