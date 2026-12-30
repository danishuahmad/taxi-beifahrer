import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { CheckerStrip } from '../components/CheckerStrip';

test('is decoration that adds nothing for screen readers', async () => {
  await render(
    <>
      <Text>Next to it</Text>
      <CheckerStrip />
    </>,
  );
  expect(screen.getByText('Next to it')).toBeTruthy();
  expect(screen.queryAllByText(/./)).toHaveLength(1);
});
