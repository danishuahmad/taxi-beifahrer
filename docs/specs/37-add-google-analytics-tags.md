# Add google analytics tags

From issue #37. Unticked todos were not built.

## Spec

### Goal
The product owner gets visit and page-view tracking on the web build of Taxi Beifahrer through Google Analytics 4 (measurement ID `G-STDPNETF3D`). Tracking starts only after the visitor has accepted cookies in the existing consent banner.

### Behaviour
- Web only. The person confirmed this. iPhone and Android do nothing, and no native analytics package is added.
- The setup is direct GA4 with `gtag.js`. The person's later comment gave a `G-` ID, so this replaces the earlier GTM snippet (`GTM-WBFNDSVS`), which is not used.
  - The app loads `https://www.googletagmanager.com/gtag/js?id=G-STDPNETF3D` once.
  - It sets up `window.dataLayer` and a `gtag` function. It then calls `gtag('js', new Date())` and `gtag('config', ID, { send_page_view: false })`.
  - Page views are sent by hand, as described below.
- The ID is a constant in code. The person chose this, and a GA ID is public, not a secret. There is no environment variable.
- Loading depends on the stored consent choice, which the consent feature (spec 41, `hooks/useConsent.ts`) provides:
  - Choice "accepted": the script loads and page views are sent.
  - Choice "declined", no choice yet, or the choice still loading: nothing loads and nothing is sent.
  - A visitor who accepts in the banner starts tracking in the same session, without a reload. The current screen is sent as the first page view.
  - `useConsent` keeps its state per component. The tracking code therefore needs a shared way to see a choice made in the banner, for example a small shared store or event in the hook. Developers decide how. The return value of `useConsent` (`consent`, `setConsent`, `loading`) and the existing tests must keep working.
- Each screen change in expo-router sends one `page_view` event with the page path, for example `/`, `/results` or `/privacy`. An unknown route shows the 404 page and also counts as a page view. The first load after consent counts as one page view, not two.
- The privacy policy at `/privacy` currently says "No account, no tracking". That becomes false, so its text must be updated.
  - It should say that, if the visitor accepts, Google Analytics measures page visits.
  - If the visitor declines, no analytics load.
  - The search input and location are still not sent.
  - The operator placeholders stay.
  - The existing test `__tests__/privacy-test.tsx` (AC9, "states there is no tracking") checks the old text and must be updated to the new text.
- The driver sees no UI change, except the policy text.

### Error cases
- Consent is declined, missing or still loading: no script is added and no event is sent.
- The Google script is blocked (ad blocker) or fails to load: the app works as before and no error is shown.
- A native platform: the tracking code does nothing and does not throw.
- `window.dataLayer` or `window.gtag` is unavailable, or storage throws: the tracking code does not throw.
- The visitor accepts, then the route changes before the script has loaded: events are queued in `dataLayer` and Google processes them when the script arrives. Nothing is lost and nothing throws.

### Acceptance criteria
1. On web, with consent "accepted", the app adds the script `https://www.googletagmanager.com/gtag/js?id=G-STDPNETF3D` to the page exactly once, even after re-renders or route changes.
2. With consent "declined", with no choice, or while the choice is loading, no script is added and nothing is pushed to `dataLayer`.
3. When the visitor presses "Accept" in the banner, the script is added in the same session without a reload.
4. With consent accepted, the initial load sends exactly one `page_view` event with the current pathname.
5. With consent accepted, each route change sends exactly one `page_view` event with the new pathname.
6. The automatic GA4 page view is switched off with `send_page_view: false` in the config call, so route changes are not counted twice.
7. On native platforms (`Platform.OS` is not `web`), the tracking code adds no script, sends no event and does not throw.
8. If `window.dataLayer` or `window.gtag` is missing, or the script fails to load, the tracking code does not throw and the screens render.
9. The tracking component is mounted in the root layout, so it covers the home, results, privacy and not-found screens.
10. The `/privacy` page no longer says there is no tracking. It says that analytics load only after acceptance and that declining means no analytics. It keeps the operator placeholders. The privacy test is updated to match.
11. Existing screens render unchanged, and `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Add a shared consent signal, so the tracking code sees a choice made in the banner during the same session, without changing what `useConsent` returns today (AC3)
- [x] Add the tracking code with the measurement ID constant. On web, once consent is "accepted", it loads `gtag.js` one time, sets up `dataLayer` and `gtag`, and configures with `send_page_view: false`. It does nothing on native and never throws (AC1, AC2, AC6, AC7, AC8)
- [x] Send one `page_view` with the pathname on the first load and on every route change, for accepted visitors only (AC4, AC5)
- [x] Mount the tracking component in the root layout (AC9)
- [x] Update the `/privacy` text, and its existing test, to describe analytics after acceptance (AC10)
- [x] Confirm the checks pass and the existing screens are unchanged (AC11)

### Out of scope
- Native app analytics (Firebase or similar).
- The cookie banner itself and a way to change the choice later. Spec 41 covers the banner.
- Custom events such as searches or clicks.
- Google Tag Manager (`GTM-WBFNDSVS`) and the snippet from the first comment. The person's later ID replaces them.
- Configuring the GA4 property or console.
- An environment variable for the ID. The person chose a constant.
- Legal review of the policy text, and the real operator name and contact.

### Open questions
None
