# Add cookie consent banner

From issue #41. Unticked todos were not built.

## Spec

### Goal
Web visitors are asked for their cookie choice in a banner. They can open a privacy policy page from the banner and from the home page. The app is then ready for tracking or storage features it may get later.

### Behaviour
- On a first visit on web, a banner shows at the bottom of every screen. It has a short text, a "Privacy policy" link, and "Accept" and "Decline" buttons.
- Pressing either button hides the banner. The choice is stored in `localStorage`, so the banner doesn't return on later visits.
- The privacy policy is a new screen at `/privacy`, in `app/privacy.tsx`. It uses the same look as the other screens (`Screen`, `Text`). It has a heading, the policy sections and a link back to the home page. It works on web, iPhone and Android.
- The policy is short and true. It says:
  - There is no account and there is no tracking.
  - Only the consent choice is stored on the device.
  - The search input and location are not sent anywhere.
  - The operator name and contact are placeholders, for example `[Operator name]` and `[Contact address]`. The person fills them in, because they didn't give them.
- The banner doesn't cover the policy text. The policy stays readable while the banner is shown, for example through bottom padding or a scrollable page.
- The banner and policy are in English, like the existing screens.
- The banner shows on web only. On iPhone and Android it never renders and nothing is stored.
- The stored choice is available to other code through a hook, `useConsent`. It returns the current value ("accepted", "declined" or none) and a way to set it.

### Error cases
- Storage is unavailable or blocked, for example in private browsing. The app doesn't crash. The banner shows on each visit, and the choice only lasts for the session.
- A stored value that isn't recognised is treated as "no choice made yet", and the banner shows.
- While the stored choice is loading, the banner isn't shown, so it doesn't flash for returning visitors.
- An unknown route still shows the existing not-found page.

### Acceptance criteria
1. With no stored choice on web, the banner shows its text, a "Privacy policy" link, and "Accept" and "Decline" buttons.
2. Pressing "Accept" hides the banner and stores "accepted".
3. Pressing "Decline" hides the banner and stores "declined".
4. With a stored choice of "accepted" or "declined", the banner does not show.
5. A stored value that isn't recognised makes the banner show.
6. If reading or writing storage throws, the app renders without error. The banner hides for the session after a choice.
7. The banner is not shown while the stored choice is still loading.
8. The "Privacy policy" link in the banner goes to `/privacy`.
9. The `/privacy` route renders a heading and the policy sections. The sections state that there is no tracking and that only the consent choice is stored. They show the operator name and contact placeholders.
10. The `/privacy` page has a link back to the home page.
11. The banner is mounted in the root layout, so it shows on the home, results and privacy screens.
12. The home page has a "Privacy policy" link that goes to `/privacy`, so the policy can be opened after the banner is gone.
13. The `useConsent` hook returns the current consent value ("accepted", "declined" or none) and updates it when a choice is made.
14. On iPhone and Android (`Platform.OS` is not `web`), the banner does not render.

### Todo
- [x] Add the `useConsent` hook. It reads and writes the choice in `localStorage`, validates the value, survives storage errors, and reports a loading state (AC4, AC5, AC6, AC7, AC13)
- [x] Add the consent banner component with text, policy link, and Accept and Decline buttons. It renders on web only (AC1, AC2, AC3, AC8, AC14)
- [x] Mount the banner in the root layout without covering screen content (AC11)
- [x] Add the `/privacy` screen with the heading, the policy sections with operator placeholders, and a link back home (AC9, AC10)
- [x] Add a "Privacy policy" link to the home page (AC12)

### Out of scope
- Loading any analytics, ads or other tracking. None exists today.
- Legal review of the policy text, and the real operator name and contact. A person has to supply and check them.
- A way to change the choice later, other than clearing site data.
- Translations.
- A consent banner and stored choice on iPhone and Android.
- Adding `@react-native-async-storage/async-storage` or any other new package.

### Open questions
None
