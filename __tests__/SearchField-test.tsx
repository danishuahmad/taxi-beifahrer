import { fireEvent, render, screen } from '@testing-library/react-native';

import { SearchField } from '../components/SearchField';

const LABEL = 'Search a city';

test('is found by its label, which is also the placeholder', async () => {
  await render(<SearchField label={LABEL} />);
  expect(screen.getByLabelText(LABEL)).toBe(screen.getByPlaceholderText(LABEL));
});

test('passes on typing, focus and blur', async () => {
  const onChangeText = jest.fn();
  const onFocus = jest.fn();
  const onBlur = jest.fn();
  await render(
    <SearchField
      label={LABEL}
      onChangeText={onChangeText}
      onFocus={onFocus}
      onBlur={onBlur}
    />,
  );
  const field = screen.getByLabelText(LABEL);
  await fireEvent(field, 'focus');
  await fireEvent.changeText(field, 'Berlin');
  await fireEvent(field, 'blur');
  expect(onFocus).toHaveBeenCalledTimes(1);
  expect(onChangeText).toHaveBeenCalledWith('Berlin');
  expect(onBlur).toHaveBeenCalledTimes(1);
});
