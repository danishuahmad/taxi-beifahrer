import { render, screen } from '@testing-library/react-native';

import { MapCard } from '../components/MapCard';

test.each([true, false])(
  'shows the title, the advice and the map (wide: %s)',
  async (wide) => {
    await render(
      <MapCard
        title="18:00 to 19:00"
        pick={{ label: 'Best pick', name: 'Neukölln', events: 1 }}
        pins={[]}
        wide={wide}
      />,
    );
    expect(screen.getByRole('header', { name: '18:00 to 19:00' })).toBeTruthy();
    expect(screen.getByText('Best pick')).toBeTruthy();
    expect(screen.getByText('1 event')).toBeTruthy();
    expect(screen.getByLabelText('Map of Berlin')).toBeTruthy();
  },
);

test('advice can be a name alone', async () => {
  const pick = { name: 'Not enough information' };
  await render(<MapCard title="Map" pick={pick} pins={[]} wide />);
  expect(screen.getByText('Not enough information')).toBeTruthy();
  expect(screen.queryByText(/event/)).toBeNull();
});

test('without advice, only the title and the map are shown', async () => {
  await render(<MapCard title="18:00 to 19:00" pins={[]} wide={false} />);
  expect(screen.queryByText(/event/)).toBeNull();
  expect(screen.getByLabelText('Map of Berlin')).toBeTruthy();
});
