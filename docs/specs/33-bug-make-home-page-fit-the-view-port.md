# Bug: Make home page fit the view port

From issue #33. Unticked todos were not built.

## Spec

### Goal
On desktop (768px and wider), drivers see the whole home page inside the browser window with no page scroll. The page only shows static content, so it shouldn't need to scroll on a normal desktop window.

### Behaviour
- This applies only to wide layouts. These are windows at or above `wideBreakpoint` (768) in `/home/runner/work/taxi-beifahrer/taxi-beifahrer/theme/theme.ts`. The screen is `/home/runner/work/taxi-beifahrer/taxi-beifahrer/screens/HomeScreen.tsx`.
- On a wide window, the home page is exactly as tall as the window and never scrolls vertically. Today the banner has large vertical padding (`py-20`) and sits above the `Skyline` inside a page-level `ScrollView`, so the content can be taller than the window.
- The hero text, the search card and the `Skyline` all stay fully visible. The banner uses the space above the `Skyline`. It centres its content vertically in that space, and its padding shrinks when needed. The `Skyline` keeps its natural height at the bottom of the window. The gradient still covers the page.
- The zip dropdown list inside the search card is open by default. The list scrolls inside itself and is capped at `max-h-64`. On a wide window it must not push the page beyond the window height. If space is short, the list gets smaller and scrolls inside itself. The search card and the "Search" button stay visible.
- Narrow layouts (below 768px) stay as they are. The page scrolls as a whole and the banner is stacked, with the hero text on top.
- Search behaviour, the loading, failed and empty dropdown states, the texts, and the navigation to `/results?q=<zip>` do not change.

### Error cases
- The window is very short, for example under 600px high. The content may not fit at a usable size. The page keeps a minimum height and may scroll in that case, as on the results page (#31). It must not clip the search card or the "Search" button.
- The zip list fails to load, or no zip matches the typed text. The message and the "Try again" button still fit inside the window on wide screens.
- The window is resized across 768px. The layout switches between contained and scrolling without errors.

### Acceptance criteria
1. At width 768 or more, the home screen's root container is as tall as the window, and no vertical page scroll area (`ScrollView`) wraps the content.
2. At width 768 or more, the banner (hero text plus search card) and the `Skyline` are both rendered in the contained layout, with the `Skyline` at the bottom of the page.
3. At width 768 or more, the open dropdown list scrolls inside itself, and the search card with the "Search" button is still rendered.
4. Below 768, the home page still scrolls vertically as a whole and the layout is stacked, with the hero text on top.
5. These work as before on both layouts:
   - the home page texts
   - the dropdown filtering
   - the loading state
   - "Could not load zip codes." with "Try again"
   - "No zip codes found"
   - the "Search" button, which is disabled until a zip is chosen and then opens `/results?q=<zip>`
6. Existing home screen tests pass. They are updated only where they relied on the old scroll container.
7. The changed files contain no hardcoded hex colours and no inline font sizes, spacing or radius values beyond those in the theme or Tailwind classes. The change adds no dependency.
8. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Make the wide home screen fill exactly the window height with no page scroll. The banner uses the space above the `Skyline`, which stays at the bottom. The narrow layout keeps its page scroll. (AC1, AC2, AC4)
- [x] Make the open zip dropdown shrink and scroll inside itself on wide windows, so the search card and the "Search" button stay visible. (AC3)
- [x] Add or update tests for the wide and narrow layouts and the unchanged home page behaviour. Keep the files free of hardcoded styling values. Make typecheck, lint, tests and the web build pass. (AC5, AC6, AC7, AC8)

### Out of scope
- Changes to the narrow (phone) layout.
- Changes to the results page, the 404 page or any other screen.
- Redesigning the banner, the `Skyline`, the search card or the dropdown, or changing texts and data.
- Changing how the dropdown opens or closes, or the search behaviour.
- Changes to `.claude/`, `.github/` or CLAUDE.md.

### Open questions
None
