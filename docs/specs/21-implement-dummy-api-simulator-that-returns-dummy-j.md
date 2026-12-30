# Implement dummy api simulator that returns dummy json

From issue #21. Unticked todos were not built.

## Spec

### Goal
Frontend developers get a dummy API simulator inside the app. It returns fixed dummy JSON through async calls that behave like a real API. The UI can then be built and tested before a backend exists. The focus of this ticket is to get a working base in place. Features that use it will extend it later.

### Behaviour
- The simulator is a plain TypeScript module, not an HTTP server. The project is frontend only, with no API routes and no server code.
- The module is `services/dummyApi.ts` at the project root. It must not be inside `app/`, because Expo Router would turn it into a route.
- It exports an `Area` type and an async function `getAreas(query?)`.
- `Area` has the fields `id` (string), `name` (string), `city` (string), `profitScore` (number from 0 to 100) and `demand` ("low", "medium" or "high").
- `getAreas` resolves after a short fake delay of about 300 ms. The delay is a named constant.
- With no query, or an empty or whitespace-only query, it returns the whole list.
- With a query, it returns only the areas whose name or city contains the trimmed query text, ignoring case.
- The dummy data is a fixed list of at least 5 areas in several cities. It is easy to extend.
- Each call returns a fresh copy, so callers cannot change the stored data.
- No screen uses the simulator in this ticket. The home page Search button still does nothing, as in the spec for #14.

### Error cases
- A query that matches nothing: the function resolves with an empty list. It does not throw.
- Failure, loading and empty-state simulation is not part of this ticket. The simulator always succeeds. Later features can extend it.

### Acceptance criteria
1. `services/dummyApi.ts` exports an async `getAreas` function and a TypeScript `Area` type with the fields `id`, `name`, `city`, `profitScore` and `demand`.
2. `getAreas()` resolves with a list of at least 5 `Area` objects. Each object has all five fields with the right types, and each `id` is unique.
3. `getAreas("<text>")` resolves with only the areas whose name or city contains the text, ignoring case. A query in upper case returns the same result as the same query in lower case.
4. `getAreas` with an empty or whitespace-only query resolves with the full list.
5. `getAreas` with a query that matches no area resolves with an empty list and does not reject.
6. The resolved value is JSON-serialisable. `JSON.parse(JSON.stringify(result))` equals the result.
7. The returned promise does not resolve synchronously. It stays pending until the fake delay has passed, and tests can skip the delay with Jest fake timers.
8. Changing a returned list or its objects does not change what the next `getAreas()` call returns.
9. The change adds no new dependency and no server code, and the home page behaviour is unchanged.
10. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.

### Todo
- [x] Add `services/dummyApi.ts` with the `Area` type, the fixed dummy data and `getAreas(query?)`. It has the fake delay, the case-insensitive filter on name or city, and returns copies. (AC1, AC2, AC3, AC4, AC5, AC6, AC7, AC8)
- [x] Add `__tests__/dummyApi-test.tsx`, using fake timers, to cover the behaviour above. Confirm that no dependency was added and the home page is unchanged. (AC9, AC10)

### Out of scope
- A real backend, API routes, an HTTP server or any server code (CLAUDE.md: frontend only).
- Network calls to external services.
- Wiring the simulator to the home page or any other screen. The Search button still does nothing.
- Simulating loading, empty and error states on demand. Features that need them will extend the simulator.
- Other endpoints or data types besides areas.

### Open questions
None
