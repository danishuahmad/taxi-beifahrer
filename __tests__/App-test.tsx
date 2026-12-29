import { render } from '@testing-library/react-native';
import { useFonts } from 'expo-font';

import App from '../App';

jest.mock('expo-font', () => ({ useFonts: jest.fn() }));
const mockUseFonts = jest.mocked(useFonts);

const HEADING = 'Find the most profitable areas for your next fare';

describe('<App />', () => {
  test('AC2: renders the home screen once fonts are loaded', async () => {
    mockUseFonts.mockReturnValue([true, null]);
    const { getByText, getByPlaceholderText, getByRole } = await render(
      <App />,
    );
    expect(getByText(HEADING)).toBeTruthy();
    expect(getByPlaceholderText('Search a city or area')).toBeTruthy();
    expect(getByRole('button', { name: 'Search' })).toBeTruthy();
  });

  test('AC2: the home screen sits inside FontGate (no home screen while loading)', async () => {
    mockUseFonts.mockReturnValue([false, null]);
    const { getByLabelText, queryByText } = await render(<App />);
    expect(getByLabelText('Loading')).toBeTruthy();
    expect(queryByText(HEADING)).toBeNull();
  });

  test('AC2: "Taxi Beifahrer" alone is no longer a placeholder card', async () => {
    mockUseFonts.mockReturnValue([true, null]);
    const { queryByText } = await render(<App />);
    expect(queryByText('Taxi Beifahrer')).toBeNull();
  });
});
