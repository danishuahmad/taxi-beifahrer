import { render, screen, within } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ListCard } from '../components/ListCard';

const LIST = 'results-list';
const END = 'End of the list';

const card = (wide: boolean) => (
  <ListCard title="Heading" note="Note" wide={wide}>
    <Text>Row</Text>
  </ListCard>
);

test('only the rows scroll, the heading stays in place', async () => {
  await render(card(true));
  const list = within(screen.getByTestId(LIST));
  expect(list.getByText('Row')).toBeTruthy();
  expect(list.getByText(END)).toBeTruthy();
  expect(list.queryByText('Heading')).toBeNull();
  expect(screen.getByRole('header', { name: 'Heading' })).toBeTruthy();
  expect(screen.getByText('Note')).toBeTruthy();
});

test('a narrow card shows the heading and all rows', async () => {
  await render(card(false));
  expect(screen.queryByTestId(LIST)).toBeNull();
  expect(screen.getByRole('header', { name: 'Heading' })).toBeTruthy();
  expect(screen.getByText('Note')).toBeTruthy();
  expect(screen.getByText('Row')).toBeTruthy();
  expect(screen.getByText(END)).toBeTruthy();
});
