import { render } from '@testing-library/react-native';
import { useFonts } from 'expo-font';

import { FontGate } from '../components/FontGate';
import { Text } from '../components/Text';

jest.mock('expo-font', () => ({ useFonts: jest.fn() }));
const mockUseFonts = jest.mocked(useFonts);

const app = (
  <FontGate>
    <Text>Content</Text>
  </FontGate>
);

describe('<FontGate />', () => {
  test('AC4: shows a loading state and no content while fonts load', async () => {
    mockUseFonts.mockReturnValue([false, null]);
    const { getByLabelText, queryByText } = await render(app);
    expect(getByLabelText('Loading')).toBeTruthy();
    expect(queryByText('Content')).toBeNull();
  });

  test('AC4: shows the content once fonts are loaded', async () => {
    mockUseFonts.mockReturnValue([true, null]);
    const { getByText, queryByLabelText } = await render(app);
    expect(getByText('Content')).toBeTruthy();
    expect(queryByLabelText('Loading')).toBeNull();
  });

  test('AC5: still renders the content when font loading fails', async () => {
    mockUseFonts.mockReturnValue([false, new Error('fail')]);
    const { getByText, queryByLabelText } = await render(app);
    expect(getByText('Content')).toBeTruthy();
    expect(queryByLabelText('Loading')).toBeNull();
  });

  test('AC9: renders without children', async () => {
    mockUseFonts.mockReturnValue([true, null]);
    await expect(render(<FontGate />)).resolves.toBeDefined();
  });
});
