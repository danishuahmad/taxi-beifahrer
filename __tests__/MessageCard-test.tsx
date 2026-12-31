import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { MessageCard } from '../components/MessageCard';

const TITLE = 'Nothing here';

test.each([
  [false, 'header'],
  [true, 'alert'],
] as const)('shows the message (alert: %s)', async (alert, role) => {
  const onPress = jest.fn();
  await render(
    <MessageCard
      graphic={<Text>Picture</Text>}
      title={TITLE}
      text="Try something else."
      action={{ label: 'Go on', onPress }}
      alert={alert}
    />,
  );
  expect(screen.getByText('Picture')).toBeTruthy();
  expect(screen.getByRole(role, { name: TITLE })).toBeTruthy();
  expect(screen.getByText('Try something else.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Go on' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
