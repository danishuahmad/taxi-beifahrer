import { render } from '@testing-library/react-native';

import { Card } from '../components/Card';
import { Text } from '../components/Text';

describe('<Card />', () => {
  test('AC6: renders its children', async () => {
    const { getByText } = await render(
      <Card>
        <Text>Inside</Text>
      </Card>,
    );
    expect(getByText('Inside')).toBeTruthy();
  });

  test('AC9: renders without children', async () => {
    await expect(render(<Card />)).resolves.toBeDefined();
  });
});
