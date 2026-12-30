import { render, screen } from '@testing-library/react-native';

import { HourList } from '../components/HourList';

test('shows each hour with its events and level', async () => {
  const area = { area: 'Mitte', city: 'Berlin', zip: '10117' };
  await render(
    <HourList
      rows={[
        { ...area, slot: 22, events: 0, busyness: 'quiet' },
        { ...area, slot: 23, events: 6, busyness: 'veryBusy' },
      ]}
    />,
  );
  expect(screen.getByText('22:00 to 23:00')).toBeTruthy();
  expect(screen.getByText('No events')).toBeTruthy();
  expect(screen.getByText('Quiet')).toBeTruthy();
  expect(screen.getByText('23:00 to 00:00')).toBeTruthy();
  expect(screen.getByText('6 events')).toBeTruthy();
  expect(screen.getByText('Very busy')).toBeTruthy();
});
