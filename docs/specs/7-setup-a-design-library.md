# Setup a Design Library

From issue #7. Unticked todos were not built.

## Spec

### Goal
Taxi Beifahrer gets a shared design foundation for developers. It has Tailwind styling that works on web, iPhone and Android, one project theme (colors and Roboto font) and four reusable UI components. Developers can then build consistent screens without hard-coded styles.

### Behaviour
- Tailwind class names (`className`) work on React Native components on all three platforms. The setup uses NativeWind v4 with Tailwind 3, if it works with Expo SDK 58 and React Native 0.88.
- Metro is the tool that bundles the app code for web, iPhone and Android. Tailwind only works if Metro is told to process it, and `metro.config.js` is where that happens. The file is about three lines and wraps Metro's default config. It adds no dependency. Without it, `className` is silently ignored. The ticket asks for Tailwind, so the file is part of this ticket. The reason is stated here because the comments asked "why is Metro needed".
- One theme module defines the color palette, the fonts and the type scale. The Tailwind config reads it, so classes such as `bg-primary` or `font-heading` use the project values.
  - The palette is taxi-style: yellow primary `#FACC15` on dark neutrals, plus green, red and amber for status colors.
  - It is light theme only. There is no dark mode.
- The font is Roboto, used for body text and headings. It is loaded with `expo-font` and `@expo-google-fonts/roboto`, both added with `npx expo install`. Inter is not used.
- The fonts load before the first screen shows. A neutral loading state is shown while they load. If loading fails, the app falls back to the system font and still renders.
- The component library has Text, Button, Card and Screen (a page container). All of them take their styles from the theme.
- `App.tsx` is built from these components instead of its inline styles. It still shows "Taxi Beifahrer".

### Error cases
- A font fails to load. The app renders with the system font. It does not crash or hang on the loading state.
- A class name is not in the theme. Tailwind ignores it and nothing breaks. No extra handling is needed.
- A component is given no label or children. It renders empty without throwing.
- NativeWind does not work with Expo SDK 58 and React Native 0.88. The work stops and this is reported. It is not worked around.

### Acceptance criteria
1. Tailwind is configured so that `className` is applied on React Native components. A test renders a component with a theme class and checks that it renders without error.
2. A single theme module exports the color palette, font families and type scale. The Tailwind config uses it.
3. The theme contains the named colors primary, secondary, background, text, success, error and warning. Primary is `#FACC15`. A test checks that all of them are present.
4. Roboto is loaded before the app content is shown. While it loads, a loading state is shown.
5. If font loading fails, the app content still renders.
6. Text, Button, Card and Screen exist and take their styles from the theme.
7. Button shows its label, calls `onPress` when pressed, and is exposed with the button role.
8. A disabled Button does not call `onPress`.
9. A Button, Text, Card or Screen given no label or children renders without throwing.
10. `App.tsx` is built from the library components and still shows "Taxi Beifahrer".
11. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass. The web export includes the Tailwind styles.

### Todo
- [x] Add NativeWind, Tailwind, `expo-font` and `@expo-google-fonts/roboto`. Add the Tailwind, Babel, Metro and CSS setup so `className` works on all platforms (AC1)
- [x] Add the theme module with colors, Roboto font families and type scale, and make the Tailwind config read it (AC2, AC3)
- [x] Add Text, Button, Card and Screen components styled from the theme (AC6, AC7, AC8, AC9)
- [x] Load Roboto before first render, with a loading state and a system-font fallback on failure (AC4, AC5)
- [x] Rebuild `App.tsx` from the library components, still showing "Taxi Beifahrer" (AC10)
- [x] Make typecheck, lint, tests and the web build pass, with Tailwind styles in the web export (AC11)

### Out of scope
- Real screens, navigation and map or profit features.
- Dark mode.
- A component catalog or Storybook.
- Icons and illustrations.
- Translations.
- Changes to `.claude/`, `.github/` or CLAUDE.md. If CLAUDE.md needs a note about the styling convention, a person has to add it.

### Open questions
None
