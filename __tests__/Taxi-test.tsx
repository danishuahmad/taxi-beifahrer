import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Taxi } from '../components/Taxi';

test('is decoration that adds nothing for screen readers', async () => {
  await render(
    <>
      <Text>Next to it</Text>
      <Taxi />
    </>,
  );
  expect(screen.getByText('Next to it')).toBeTruthy();
  expect(screen.queryAllByText(/./)).toHaveLength(1);
});
