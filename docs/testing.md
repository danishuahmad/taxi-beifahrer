# Testing

Tests run with `npm test`: Jest with Expo's preset and React Native Testing Library. Only component tests for now.

## Every component needs a test file

A component is a `.tsx` file outside `__tests__/`, such as `App.tsx` or a file in `components/` or `src/`. Each one needs `__tests__/<Name>-test.tsx`. `npm test` enforces this: it fails and names the component and the missing file. A test file for a removed component is not an error.

## What a sensible test is

- It checks what a person sees or can do, not how the code works inside. Look up elements by text, role or label.
- It covers the main use, and the error, empty and loading states where the component has them.
- It fails when the behaviour breaks.
- It doesn't test the styling, the library itself, or the same thing twice.
- No snapshot tests.
- Few tests, each proving something useful.

## Examples

Good: checks what the person sees.

```tsx
test('shows the app name', async () => {
  const { getByText } = await render(<App />);

  expect(getByText('Taxi Beifahrer')).toBeTruthy();
});
```

Bad: a snapshot and a style check. It breaks on harmless changes and proves nothing about the behaviour.

```tsx
test('renders', async () => {
  const { toJSON, getByTestId } = await render(<App />);

  expect(toJSON()).toMatchSnapshot();
  expect(getByTestId('container').props.style.backgroundColor).toBe('#fff');
});
```
