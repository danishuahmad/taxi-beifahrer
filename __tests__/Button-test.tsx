import { fireEvent, render } from '@testing-library/react-native';

import { Button } from '../components/Button';

describe('<Button />', () => {
  test('AC7: shows its label and has the button role', async () => {
    const { getByRole, getByText } = await render(<Button label="Go" />);
    expect(getByText('Go')).toBeTruthy();
    expect(getByRole('button', { name: 'Go' })).toBeTruthy();
  });

  test('AC7: calls onPress when pressed', async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(<Button label="Go" onPress={onPress} />);
    await fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('AC8: a disabled Button does not call onPress', async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(
      <Button label="Go" onPress={onPress} disabled />,
    );
    await fireEvent.press(getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  test('AC9: renders without a label', async () => {
    const { getByRole } = await render(<Button />);
    expect(getByRole('button')).toBeTruthy();
  });
});
