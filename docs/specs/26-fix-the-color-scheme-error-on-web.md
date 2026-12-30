# Fix the color scheme error on web

From issue #26. Unticked todos were not built.

## Spec

### Goal
Developers who run `npm run web` get the app in the browser without the NativeWind color scheme crash. The app looks the same as before.

### Behaviour
- `/home/runner/work/taxi-beifahrer/taxi-beifahrer/tailwind.config.ts` sets `darkMode: 'class'`. A short comment next to it says that NativeWind crashes on web without it.
- `npm run web` opens the app without the error "Cannot manually set color scheme, as dark mode is type 'media'".
- The app has no dark mode and gets none from this ticket. With `class` mode, no `dark:` style turns on unless a `dark` class is set, and the app sets none. The look stays the same on web, iPhone and Android.
- A test reads the Tailwind config and fails if `darkMode` is removed or is `media`.

### Error cases
- `darkMode` is removed or set back to `media`: the new test fails.
- None otherwise. This is a one-line config change and adds no new runtime paths.

### Acceptance criteria
1. `tailwind.config.ts` exports a config whose `darkMode` is `'class'`. A test checks this.
2. The test fails when `darkMode` is missing or is `'media'`.
3. `tailwind.config.ts` has a comment near `darkMode` that says NativeWind crashes on web without it.
4. The rest of the Tailwind config (content, presets, theme colors, font families and font sizes) is unchanged. A test checks that the theme still has the same colors, `fontFamily` and `fontSize` as `theme/theme`.
5. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Set `darkMode: 'class'` in `tailwind.config.ts` with a short comment on why (AC1, AC3, AC4)
- [x] Add a test in `__tests__/` that loads the Tailwind config, fails if `darkMode` is missing or `media`, and checks the theme values are unchanged (AC2, AC5)

### Out of scope
- Adding dark mode, `dark:` styles or a theme toggle.
- Any visual change to the app.
- Opening the app in a browser as an automated test. The test checks the config value, and the browser check is done by hand with `npm run web`.
- Changes to `.claude/`, `.github/` or CLAUDE.md.

### Open questions
None
