import { fireEvent, render, screen } from '@testing-library/react-native';

import { HourPicker } from '../components/HourPicker';

test('offers the current hour as "Now" and marks the chosen one', async () => {
  await render(
    <HourPicker hours={[23, 0, 1]} selected={1} onSelect={jest.fn()} />,
  );
  expect(screen.getByRole('button', { name: 'Now' })).not.toBeSelected();
  expect(screen.getByRole('button', { name: '00:00' })).toBeSelected();
  expect(screen.queryByText('23:00')).toBeNull();
});

test('reports which hour was pressed', async () => {
  const onSelect = jest.fn();
  await render(
    <HourPicker hours={[23, 0, 1]} selected={0} onSelect={onSelect} />,
  );
  await fireEvent.press(screen.getByRole('button', { name: '01:00' }));
  expect(onSelect).toHaveBeenCalledWith(2);
});
