import { render } from '@testing-library/react-native';

import { Text } from '../components/Text';

describe('<Text />', () => {
  test('AC1: renders with a theme class without error', async () => {
    const { getByText } = await render(
      <Text className="bg-secondary text-primary">Hello</Text>,
    );
    expect(getByText('Hello')).toBeTruthy();
  });

  test('AC6: renders every variant', async () => {
    const { getByText } = await render(
      <>
        <Text variant="heading">H</Text>
        <Text variant="title">T</Text>
        <Text variant="body">B</Text>
        <Text variant="caption">C</Text>
      </>,
    );
    for (const t of ['H', 'T', 'B', 'C']) expect(getByText(t)).toBeTruthy();
  });

  test('AC9: renders without children', async () => {
    await expect(render(<Text />)).resolves.toBeDefined();
  });
});
