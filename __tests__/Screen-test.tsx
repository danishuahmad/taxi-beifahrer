import { render } from '@testing-library/react-native';

import { Screen } from '../components/Screen';
import { Text } from '../components/Text';

describe('<Screen />', () => {
  test('AC6: renders its children', async () => {
    const { getByText } = await render(
      <Screen>
        <Text>Page</Text>
      </Screen>,
    );
    expect(getByText('Page')).toBeTruthy();
  });

  test('AC9: renders without children', async () => {
    await expect(render(<Screen />)).resolves.toBeDefined();
  });
});
