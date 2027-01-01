# Update App Name to the "NextFare"

From issue #43. Unticked todos were not built.

## Spec

### Goal
Visitors see the app as "Next Fare" instead of "Taxi Beifahrer". They can open an Impressum page that names IT Bright as developer and operator and lists the legal details German law requires. This matches the new production site at https://nextfare.de.

### Behaviour
- **Rename.** Every visible "Taxi Beifahrer" becomes "Next Fare". This covers:
  - the home sub-line in `screens/HomeScreen.tsx`. It becomes "Next Fare shows you where demand is highest, right now."
  - the privacy policy text in `app/privacy.tsx`
  - `README.md`
  - the `name` in `app.json`. This also sets the web page title and the app name on phones.
  - the examples in `docs/testing.md` and `docs/ticket-workflow.md`
  - the quoted name in `__tests__/HomeScreen-test.tsx`
- **Technical identifiers stay.** The `slug` and `scheme` in `app.json` and the `name` in `package.json` and `package-lock.json` keep the value `taxi-beifahrer`. Visitors don't see them, and changing them would break deep links.
- **Logo.** The existing image assets in `assets/` stay as they are. No text logo is added. This ticket changes text only.
- **Impressum page.**
  - It is a new route at `/impressum`, in `app/impressum.tsx`. It looks like `/privacy` and uses `Screen` and `Text`.
  - It has the heading "Impressum" and a link back to the home page.
  - It works on web, iPhone and Android.
  - The text is in English.
  - It has these sections:
    - **Provider and operator:** "Next Fare is developed and run by IT Bright", with a link to https://it-bright.com.
    - **Website:** https://nextfare.de.
    - **Address and contact:** legal name and form, street address, email, and phone.
    - **Represented by.**
    - **Register entry.**
    - **VAT ID.**
    - **Responsible for content** under § 18 MStV.
  - The ticket doesn't give the legal details. They are shown as bracketed placeholders, for example `[Street and number]`. They use the same style as in `/privacy`.
- **Links.**
  - The home page gets an "Impressum" link next to its "Privacy policy" link.
  - The "Operator" section of the privacy policy names IT Bright and links to `/impressum`. It replaces the placeholders there.
  - The Impressum links use the existing link style.
  - The link to https://it-bright.com opens in the browser on all platforms.

### Error cases
- An unknown route still shows the existing not-found page.
- If the external link can't open, for example because there is no browser, the page still renders and the URL is shown as text.
- Nothing else can fail. The page is static and loads no data.

### Acceptance criteria
1. The `/impressum` route renders the heading "Impressum" and a link back to the home page.
2. The Impressum text says that Next Fare is developed and run by IT Bright.
3. The Impressum has a link to https://it-bright.com and shows https://nextfare.de.
4. The Impressum has sections for address and contact, representative, register entry, VAT ID and responsible person. Details not supplied are shown as bracketed placeholders.
5. The home page has an "Impressum" link that goes to `/impressum`.
6. The home sub-line reads "Next Fare shows you where demand is highest, right now."
7. The privacy policy text uses "Next Fare". Its operator section names IT Bright and links to `/impressum`.
8. The `name` in `app.json` is "Next Fare". The `slug` and `scheme` are unchanged. No user-facing text or web title contains "Taxi Beifahrer".
9. `README.md`, `docs/testing.md`, `docs/ticket-workflow.md` and the existing tests use "Next Fare" where they quoted the old name. The files in `docs/specs/` are not edited.

### Todo
- [x] Rename the app to "Next Fare" in `app.json` `name`, the home sub-line, the privacy policy text, `README.md`, the docs examples and the existing tests. Leave `slug`, `scheme` and the package name as they are. (AC6, AC8, AC9)
- [ ] Add the `/impressum` page with the provider and operator text, the IT Bright link, the website, and the placeholder sections, plus tests. (AC1, AC2, AC3, AC4)
- [x] Add the "Impressum" link to the home page. In the privacy policy's operator section, name IT Bright and link to `/impressum`. (AC5, AC7)

### Out of scope
- Legal review of the Impressum text. A person has to check it.
- Real legal data that the ticket does not give. It stays as placeholders.
- Changing `slug`, `scheme` or the package `name`.
- New logo or icon files, or a text wordmark.
- German translation of the app.
- Editing files in `docs/specs/`. The workflow writes them.
- The title line in `CLAUDE.md`, which says "Taxi Beifahrer". Agents can't edit that file, so a person has to change it.
- Changing the production host or deployment setup for https://nextfare.de.

### Open questions
None
