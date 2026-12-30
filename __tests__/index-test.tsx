import { screen } from '@testing-library/react-native';
import { useFonts } from 'expo-font';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '../app/_layout';
import Index from '../app/index';

jest.mock('../global.css', () => ({}));
jest.mock('expo-font', () => ({ useFonts: jest.fn() }));
const mockUseFonts = jest.mocked(useFonts);

describe('app/index.tsx', () => {
  test('AC3: route / shows the home page', async () => {
    mockUseFonts.mockReturnValue([true, null]);
    await renderRouter(
      { _layout: RootLayout, index: Index },
      { initialUrl: '/' },
    );
    expect(
      screen.getByText('Find the most profitable areas for your next fare'),
    ).toBeTruthy();
    expect(screen.getByPlaceholderText('Search a city or area')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Search' })).toBeTruthy();
  });
});
